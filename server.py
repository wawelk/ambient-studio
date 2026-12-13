"""Ambient Studio local HTTP server (Python 3.12 standard library, zero external deps)."""

from __future__ import annotations

import argparse
import json
import mimetypes
import re
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

from backend.curriculum_data import PLUGIN_CATEGORIES
from backend.db import TRACK_STAGES, Database
from backend.plugin_scanner import scan_all_configured_folders
from backend.prompt_engine import (
    create_curriculum_session,
    create_free_prompt_session,
    ensure_today_session,
    reroll_session_plugins,
)

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"
DEFAULT_DB_PATH = BASE_DIR / "data" / "ambient_studio.db"


class AmbientStudioServer(ThreadingHTTPServer):
    allow_reuse_address = True

    def __init__(self, server_address: tuple[str, int], db_path: Path | str = DEFAULT_DB_PATH):
        self.db = Database(db_path)
        self.frontend_dir = FRONTEND_DIR
        super().__init__(server_address, AmbientRequestHandler)


class AmbientRequestHandler(BaseHTTPRequestHandler):
    server: AmbientStudioServer

    def log_message(self, format: str, *args: Any) -> None:
        # Keep console output concise and clean
        print(f"[Ambient Studio] {self.address_string()} - {format % args}")

    # -------------------------------------------------------------------------
    # Response helpers
    # -------------------------------------------------------------------------
    def _send_json(self, data: Any, status: int = HTTPStatus.OK) -> None:
        payload = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def _send_error_json(self, message: str, status: int = HTTPStatus.BAD_REQUEST) -> None:
        self._send_json({"error": message}, status=status)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        if not raw.strip():
            return {}
        return json.loads(raw)

    def _serve_static(self, rel_path: str) -> None:
        clean = rel_path.lstrip("/") or "index.html"
        target = (self.server.frontend_dir / clean).resolve()
        # Prevent path traversal outside frontend/
        try:
            target.relative_to(self.server.frontend_dir.resolve())
        except ValueError:
            self._send_error_json("Forbidden", HTTPStatus.FORBIDDEN)
            return

        if not target.exists() or not target.is_file():
            target = self.server.frontend_dir / "index.html"

        mime, _ = mimetypes.guess_type(str(target))
        content = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", f"{mime or 'application/octet-stream'}; charset=utf-8" if (mime or "").startswith("text/") or mime in {"application/javascript", "application/json"} else (mime or "application/octet-stream"))
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(content)

    # -------------------------------------------------------------------------
    # HTTP Methods
    # -------------------------------------------------------------------------
    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        if not path.startswith("/api/"):
            self._serve_static(path)
            return

        try:
            db = self.server.db

            if path == "/api/today":
                session = ensure_today_session(db)
                self._send_json(
                    {
                        "session": session,
                        "progress": db.get_progress_summary(),
                        "tracks": db.list_tracks(),
                        "categories": PLUGIN_CATEGORIES,
                        "stages": TRACK_STAGES,
                    }
                )
                return

            if path == "/api/curriculum":
                self._send_json(
                    {
                        "lessons": db.list_curriculum(),
                        "progress": db.get_progress_summary(),
                    }
                )
                return

            if path == "/api/tracks":
                self._send_json({"tracks": db.list_tracks(), "stages": TRACK_STAGES})
                return

            m = re.fullmatch(r"/api/tracks/(\d+)", path)
            if m:
                track = db.get_track(int(m.group(1)))
                if not track:
                    self._send_error_json("Track not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"track": track})
                return

            if path == "/api/plugins":
                fmt = qs.get("format", [None])[0]
                cat = qs.get("category", [None])[0]
                self._send_json(
                    {
                        "plugins": db.list_plugins(format_filter=fmt, category_filter=cat),
                        "categories": PLUGIN_CATEGORIES,
                    }
                )
                return

            if path == "/api/plugin-folders":
                self._send_json({"folders": db.list_plugin_folders()})
                return

            self._send_error_json("Not found", HTTPStatus.NOT_FOUND)
        except Exception as exc:
            self._send_error_json(str(exc), HTTPStatus.INTERNAL_SERVER_ERROR)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        db = self.server.db

        try:
            body = self._read_json_body()

            if path == "/api/sessions/start":
                mode = body.get("mode", "curriculum")
                track_id = body.get("track_id")
                if mode == "free_prompt":
                    duration = int(body.get("duration_minutes", 30))
                    session = create_free_prompt_session(db, track_id=track_id, duration_minutes=duration)
                else:
                    day_number = body.get("day_number")
                    if day_number is None:
                        day_number = db.get_next_uncompleted_day() or 1
                    session = create_curriculum_session(db, int(day_number), track_id=track_id)
                self._send_json({"session": session, "progress": db.get_progress_summary()}, HTTPStatus.CREATED)
                return

            m = re.fullmatch(r"/api/sessions/(\d+)/reroll-plugins", path)
            if m:
                session = reroll_session_plugins(db, int(m.group(1)))
                if not session:
                    self._send_error_json("Session not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"session": session})
                return

            if path == "/api/tracks":
                track = db.create_track(
                    title=body.get("title", ""),
                    mood_key=body.get("mood_key", ""),
                    stage=body.get("stage", "sketch"),
                    bitwig_project_path=body.get("bitwig_project_path", ""),
                    next_action=body.get("next_action", ""),
                    notes=body.get("notes", ""),
                )
                self._send_json({"track": track}, HTTPStatus.CREATED)
                return

            if path == "/api/plugins":
                plugin = db.add_plugin(
                    name=body.get("name", ""),
                    plugin_format=body.get("format", "VST3"),
                    category=body.get("category", "Uncategorized"),
                    path=body.get("path", ""),
                    notes=body.get("notes", ""),
                    favorite=bool(body.get("favorite", False)),
                    source="manual",
                )
                self._send_json({"plugin": plugin}, HTTPStatus.CREATED)
                return

            if path == "/api/plugins/scan":
                summary = scan_all_configured_folders(db)
                self._send_json({"summary": summary, "plugins": db.list_plugins()})
                return

            if path == "/api/plugin-folders":
                folder = db.add_plugin_folder(
                    path=body.get("path", ""),
                    format_hint=body.get("format_hint", "AUTO"),
                )
                self._send_json({"folder": folder}, HTTPStatus.CREATED)
                return

            self._send_error_json("Not found", HTTPStatus.NOT_FOUND)
        except ValueError as exc:
            self._send_error_json(str(exc), HTTPStatus.BAD_REQUEST)
        except Exception as exc:
            self._send_error_json(str(exc), HTTPStatus.INTERNAL_SERVER_ERROR)

    def do_PATCH(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        db = self.server.db

        try:
            body = self._read_json_body()

            m = re.fullmatch(r"/api/sessions/(\d+)", path)
            if m:
                session = db.update_session(int(m.group(1)), body)
                if not session:
                    self._send_error_json("Session not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"session": session, "progress": db.get_progress_summary()})
                return

            m = re.fullmatch(r"/api/tracks/(\d+)", path)
            if m:
                track = db.update_track(int(m.group(1)), body)
                if not track:
                    self._send_error_json("Track not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"track": track})
                return

            m = re.fullmatch(r"/api/plugins/(\d+)", path)
            if m:
                plugin = db.update_plugin(int(m.group(1)), body)
                if not plugin:
                    self._send_error_json("Plugin not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"plugin": plugin})
                return

            self._send_error_json("Not found", HTTPStatus.NOT_FOUND)
        except ValueError as exc:
            self._send_error_json(str(exc), HTTPStatus.BAD_REQUEST)
        except Exception as exc:
            self._send_error_json(str(exc), HTTPStatus.INTERNAL_SERVER_ERROR)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        db = self.server.db

        try:
            m = re.fullmatch(r"/api/tracks/(\d+)", path)
            if m:
                deleted = db.delete_track(int(m.group(1)))
                if not deleted:
                    self._send_error_json("Track not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"deleted": True})
                return

            m = re.fullmatch(r"/api/plugins/(\d+)", path)
            if m:
                deleted = db.delete_plugin(int(m.group(1)))
                if not deleted:
                    self._send_error_json("Plugin not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"deleted": True})
                return

            m = re.fullmatch(r"/api/plugin-folders/(\d+)", path)
            if m:
                deleted = db.delete_plugin_folder(int(m.group(1)))
                if not deleted:
                    self._send_error_json("Folder not found", HTTPStatus.NOT_FOUND)
                    return
                self._send_json({"deleted": True})
                return

            self._send_error_json("Not found", HTTPStatus.NOT_FOUND)
        except Exception as exc:
            self._send_error_json(str(exc), HTTPStatus.INTERNAL_SERVER_ERROR)


def run_server(host: str = "127.0.0.1", port: int = 8765, open_browser: bool = False) -> None:
    httpd = AmbientStudioServer((host, port))
    url = f"http://{host}:{port}"
    print(f"Ambient Studio running at {url}")
    print("Press Ctrl+C to stop.")
    if open_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Ambient Studio...")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Ambient Studio local web app.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open", action="store_true", help="Open browser automatically")
    args = parser.parse_args()
    run_server(host=args.host, port=args.port, open_browser=args.open)
