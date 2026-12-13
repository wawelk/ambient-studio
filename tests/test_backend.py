"""Automated tests for Ambient Studio backend, scanner, prompt engine, and HTTP API."""

from __future__ import annotations

import json
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen

from backend.db import Database
from backend.plugin_scanner import infer_category, scan_all_configured_folders, scan_folder
from backend.prompt_engine import (
    create_curriculum_session,
    create_free_prompt_session,
    ensure_today_session,
    reroll_session_plugins,
)
from server import AmbientStudioServer


class TestAmbientStudio(unittest.TestCase):
    def setUp(self) -> None:
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmpdir.name) / "test.db"
        self.db = Database(self.db_path)

    def tearDown(self) -> None:
        self.tmpdir.cleanup()

    def test_seeding_is_idempotent(self) -> None:
        lessons = self.db.list_curriculum()
        self.assertEqual(len(lessons), 28)
        self.assertEqual(lessons[0]["day_number"], 1)
        self.assertEqual(lessons[-1]["day_number"], 28)

        native_plugins = self.db.list_plugins(format_filter="Bitwig")
        self.assertGreaterEqual(len(native_plugins), 20)

        # Re-initializing DB on the same file should not duplicate rows
        db2 = Database(self.db_path)
        self.assertEqual(len(db2.list_curriculum()), 28)
        self.assertEqual(len(db2.list_plugins(format_filter="Bitwig")), len(native_plugins))

    def test_plugin_scanner_and_edit_preservation(self) -> None:
        mock_root = Path(self.tmpdir.name) / "mock_plugins"
        vst3_dir = mock_root / "VST3"
        clap_dir = mock_root / "CLAP"
        vst2_dir = mock_root / "VST2"

        # Create .vst3 directory bundle with inner helper DLL that should NOT be scanned as VST2
        bundle = vst3_dir / "ValhallaSupermassive.vst3" / "Contents" / "x86_64-win"
        bundle.mkdir(parents=True)
        (bundle / "ValhallaSupermassive.vst3").write_text("stub")
        (bundle / "helper.dll").write_text("stub")

        # Create .clap plugin
        clap_dir.mkdir(parents=True)
        (clap_dir / "Vital_x64.clap").write_text("stub")

        # Create VST2 .dll + ignored runtime DLL
        vst2_dir.mkdir(parents=True)
        (vst2_dir / "PaulXStretch.dll").write_text("stub")
        (vst2_dir / "vcruntime140.dll").write_text("stub")

        found_vst3 = scan_folder(vst3_dir, "VST3")
        self.assertEqual(len(found_vst3), 1)
        self.assertEqual(found_vst3[0]["name"], "ValhallaSupermassive")
        self.assertEqual(found_vst3[0]["category"], "Reverb")

        found_clap = scan_folder(clap_dir, "CLAP")
        self.assertEqual(len(found_clap), 1)
        self.assertEqual(found_clap[0]["name"], "Vital")
        self.assertEqual(found_clap[0]["category"], "Synth")

        found_vst2 = scan_folder(vst2_dir, "VST2")
        self.assertEqual(len(found_vst2), 1)
        self.assertEqual(found_vst2[0]["name"], "PaulXStretch")
        self.assertEqual(found_vst2[0]["category"], "Sampler/Granular")

        # Clear default folders and add mock folders to DB
        for f in self.db.list_plugin_folders():
            self.db.delete_plugin_folder(f["id"])
        self.db.add_plugin_folder(str(vst3_dir), "VST3")
        self.db.add_plugin_folder(str(clap_dir), "CLAP")
        self.db.add_plugin_folder(str(vst2_dir), "VST2")

        summary = scan_all_configured_folders(self.db)
        self.assertEqual(summary["newly_added"], 3)
        self.assertEqual(summary["total_found"], 3)

        # User edits category & favorite on Vital, then rescans -> edits must be preserved
        vital = [p for p in self.db.list_plugins() if p["name"] == "Vital"][0]
        self.db.update_plugin(vital["id"], {"category": "Modulation/FX", "favorite": True, "enabled": False})

        summary2 = scan_all_configured_folders(self.db)
        self.assertEqual(summary2["newly_added"], 0)
        self.assertEqual(summary2["already_known"], 3)

        vital_after = [p for p in self.db.list_plugins() if p["name"] == "Vital"][0]
        self.assertEqual(vital_after["category"], "Modulation/FX")
        self.assertTrue(vital_after["favorite"])
        self.assertFalse(vital_after["enabled"])

    def test_prompt_engine_and_reroll(self) -> None:
        self.db.add_plugin("Pigments", "VST3", "Synth", favorite=True)
        self.db.add_plugin("ValhallaShimmer", "VST3", "Reverb", favorite=True)

        session = ensure_today_session(self.db)
        self.assertEqual(session["mode"], "curriculum")
        self.assertEqual(session["lesson_day"], 1)
        self.assertGreaterEqual(len(session["assigned_plugins"]), 1)
        self.assertGreaterEqual(len(session["steps"]), 3)

        rerolled = reroll_session_plugins(self.db, session["id"])
        self.assertIsNotNone(rerolled)
        self.assertEqual(len(rerolled["assigned_plugins"]), len(session["assigned_plugins"]))

        free_session = create_free_prompt_session(self.db, duration_minutes=20)
        self.assertEqual(free_session["mode"], "free_prompt")
        self.assertEqual(free_session["duration_minutes"], 20)
        self.assertIsNone(free_session["lesson_day"])

    def test_http_api_lifecycle(self) -> None:
        server = AmbientStudioServer(("127.0.0.1", 0), db_path=self.db_path)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()

        def req(method: str, path: str, body: dict | None = None) -> tuple[int, dict]:
            data = json.dumps(body).encode("utf-8") if body is not None else None
            r = Request(
                f"http://127.0.0.1:{port}{path}",
                data=data,
                method=method,
                headers={"Content-Type": "application/json"},
            )
            with urlopen(r, timeout=5) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))

        try:
            # 1. Static index.html
            with urlopen(f"http://127.0.0.1:{port}/", timeout=5) as resp:
                html = resp.read().decode("utf-8")
                self.assertEqual(resp.status, 200)
                self.assertIn("Ambient Studio", html)

            # 2. GET /api/today auto-creates Day 1
            status, today = req("GET", "/api/today")
            self.assertEqual(status, 200)
            self.assertEqual(today["session"]["lesson_day"], 1)

            # 3. Create track and link to session
            status, created = req(
                "POST",
                "/api/tracks",
                {"title": "Midnight Drift", "mood_key": "D Dorian · 66 BPM", "stage": "sketch"},
            )
            self.assertEqual(status, 201)
            track_id = created["track"]["id"]

            # 4. Update session: link track, complete session
            sid = today["session"]["id"]
            status, updated = req(
                "PATCH",
                f"/api/sessions/{sid}",
                {"track_id": track_id, "elapsed_seconds": 900, "status": "completed", "reflection_notes": "Lush drone"},
            )
            self.assertEqual(status, 200)
            self.assertEqual(updated["session"]["status"], "completed")
            self.assertEqual(updated["progress"]["completed_days"], 1)
            self.assertEqual(updated["progress"]["next_day"], 2)

            # 5. Advance track stage & verify linked session shows up
            status, moved = req("PATCH", f"/api/tracks/{track_id}", {"stage": "layering"})
            self.assertEqual(status, 200)
            self.assertEqual(moved["track"]["stage"], "layering")
            self.assertEqual(len(moved["track"]["sessions"]), 1)

            # 6. Reroll plugins endpoint
            status, rerolled = req("POST", f"/api/sessions/{sid}/reroll-plugins", {})
            self.assertEqual(status, 200)
            self.assertIn("assigned_plugins", rerolled["session"])
        finally:
            server.shutdown()
            server.server_close()

    def test_category_inference(self) -> None:
        self.assertEqual(infer_category("ValhallaVintageVerb"), "Reverb")
        self.assertEqual(infer_category("FabFilter Pro-Q 3"), "Utility/Dynamics")
        self.assertEqual(infer_category("Efx FRAGMENTS"), "Sampler/Granular")
        self.assertEqual(infer_category("EchoBoy"), "Delay")
        self.assertEqual(infer_category("Pigments"), "Synth")


if __name__ == "__main__":
    unittest.main()
