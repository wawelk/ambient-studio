"""SQLite database layer for Ambient Studio."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import date, datetime
from pathlib import Path
from typing import Any, Iterator

from .curriculum_data import (
    BITWIG_NATIVE_DEVICES,
    CURRICULUM_LESSONS,
    DEFAULT_WINDOWS_PLUGIN_FOLDERS,
)

TRACK_STAGES = ["sketch", "layering", "arrangement", "mix", "finished"]


def _now_iso() -> str:
    return datetime.now().isoformat(timespec="seconds")


class Database:
    """Thread-safe-per-call SQLite wrapper for Ambient Studio."""

    def __init__(self, db_path: Path | str):
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()
        self._seed_defaults()

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self.connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS plugin_folders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    path TEXT NOT NULL UNIQUE,
                    format_hint TEXT NOT NULL DEFAULT 'AUTO',
                    enabled INTEGER NOT NULL DEFAULT 1,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS plugins (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    format TEXT NOT NULL,
                    category TEXT NOT NULL DEFAULT 'Uncategorized',
                    path TEXT NOT NULL DEFAULT '',
                    enabled INTEGER NOT NULL DEFAULT 1,
                    favorite INTEGER NOT NULL DEFAULT 0,
                    notes TEXT NOT NULL DEFAULT '',
                    source TEXT NOT NULL DEFAULT 'manual',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    UNIQUE(name, format)
                );

                CREATE TABLE IF NOT EXISTS curriculum_lessons (
                    day_number INTEGER PRIMARY KEY,
                    week_number INTEGER NOT NULL,
                    phase_name TEXT NOT NULL,
                    title TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    duration_minutes INTEGER NOT NULL DEFAULT 30,
                    plugin_slots_json TEXT NOT NULL,
                    steps_json TEXT NOT NULL,
                    bitwig_tips TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS tracks (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    mood_key TEXT NOT NULL DEFAULT '',
                    stage TEXT NOT NULL DEFAULT 'sketch',
                    bitwig_project_path TEXT NOT NULL DEFAULT '',
                    next_action TEXT NOT NULL DEFAULT '',
                    notes TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS daily_sessions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_date TEXT NOT NULL,
                    mode TEXT NOT NULL DEFAULT 'curriculum',
                    lesson_day INTEGER,
                    track_id INTEGER,
                    title TEXT NOT NULL,
                    focus_area TEXT NOT NULL DEFAULT '',
                    duration_minutes INTEGER NOT NULL DEFAULT 30,
                    plugin_slots_json TEXT NOT NULL DEFAULT '[]',
                    assigned_plugins_json TEXT NOT NULL DEFAULT '[]',
                    steps_json TEXT NOT NULL DEFAULT '[]',
                    bitwig_tips TEXT NOT NULL DEFAULT '',
                    reflection_notes TEXT NOT NULL DEFAULT '',
                    status TEXT NOT NULL DEFAULT 'in_progress',
                    elapsed_seconds INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT NOT NULL,
                    completed_at TEXT,
                    FOREIGN KEY (lesson_day) REFERENCES curriculum_lessons(day_number) ON DELETE SET NULL,
                    FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE SET NULL
                );
                """
            )

    def _seed_defaults(self) -> None:
        now = _now_iso()
        with self.connect() as conn:
            # Seed default plugin folders only if table is empty
            folder_count = conn.execute("SELECT COUNT(*) FROM plugin_folders").fetchone()[0]
            if folder_count == 0:
                for folder in DEFAULT_WINDOWS_PLUGIN_FOLDERS:
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO plugin_folders (path, format_hint, enabled, created_at)
                        VALUES (?, ?, 1, ?)
                        """,
                        (folder["path"], folder["format_hint"], now),
                    )

            # Seed Bitwig native devices idempotently
            for dev in BITWIG_NATIVE_DEVICES:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO plugins
                        (name, format, category, path, enabled, favorite, notes, source, created_at, updated_at)
                    VALUES (?, 'Bitwig', ?, 'Bitwig Studio Native', 1, ?, ?, 'native', ?, ?)
                    """,
                    (dev["name"], dev["category"], dev["favorite"], dev["notes"], now, now),
                )

            # Seed 28-day curriculum idempotently
            for lesson in CURRICULUM_LESSONS:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO curriculum_lessons
                        (day_number, week_number, phase_name, title, summary, duration_minutes,
                         plugin_slots_json, steps_json, bitwig_tips)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        lesson["day_number"],
                        lesson["week_number"],
                        lesson["phase_name"],
                        lesson["title"],
                        lesson["summary"],
                        lesson["duration_minutes"],
                        json.dumps(lesson["plugin_slots"]),
                        json.dumps(lesson["steps"]),
                        lesson["bitwig_tips"],
                    ),
                )

    # -------------------------------------------------------------------------
    # Plugin Folders
    # -------------------------------------------------------------------------
    def list_plugin_folders(self) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                "SELECT * FROM plugin_folders ORDER BY id ASC"
            ).fetchall()
            result = []
            for row in rows:
                d = dict(row)
                d["enabled"] = bool(d["enabled"])
                d["exists"] = Path(d["path"]).exists()
                result.append(d)
            return result

    def add_plugin_folder(self, path: str, format_hint: str = "AUTO") -> dict[str, Any]:
        clean_path = path.strip()
        if not clean_path:
            raise ValueError("Folder path is required")
        now = _now_iso()
        with self.connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO plugin_folders (path, format_hint, enabled, created_at)
                VALUES (?, ?, 1, ?)
                """,
                (clean_path, format_hint.upper() or "AUTO", now),
            )
            row = conn.execute(
                "SELECT * FROM plugin_folders WHERE id = ?", (cur.lastrowid,)
            ).fetchone()
            d = dict(row)
            d["enabled"] = bool(d["enabled"])
            d["exists"] = Path(d["path"]).exists()
            return d

    def delete_plugin_folder(self, folder_id: int) -> bool:
        with self.connect() as conn:
            cur = conn.execute("DELETE FROM plugin_folders WHERE id = ?", (folder_id,))
            return cur.rowcount > 0

    # -------------------------------------------------------------------------
    # Plugins
    # -------------------------------------------------------------------------
    def list_plugins(
        self,
        *,
        format_filter: str | None = None,
        category_filter: str | None = None,
        enabled_only: bool = False,
    ) -> list[dict[str, Any]]:
        clauses = []
        params: list[Any] = []
        if format_filter and format_filter != "ALL":
            clauses.append("format = ?")
            params.append(format_filter)
        if category_filter and category_filter != "ALL":
            clauses.append("category = ?")
            params.append(category_filter)
        if enabled_only:
            clauses.append("enabled = 1")

        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        with self.connect() as conn:
            rows = conn.execute(
                f"SELECT * FROM plugins {where} ORDER BY favorite DESC, format ASC, name ASC",
                params,
            ).fetchall()
            return [self._serialize_plugin(r) for r in rows]

    def _serialize_plugin(self, row: sqlite3.Row) -> dict[str, Any]:
        d = dict(row)
        d["enabled"] = bool(d["enabled"])
        d["favorite"] = bool(d["favorite"])
        return d

    def add_plugin(
        self,
        name: str,
        plugin_format: str = "VST3",
        category: str = "Uncategorized",
        path: str = "",
        notes: str = "",
        favorite: bool = False,
        source: str = "manual",
    ) -> dict[str, Any]:
        clean_name = name.strip()
        if not clean_name:
            raise ValueError("Plugin name is required")
        now = _now_iso()
        with self.connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO plugins
                    (name, format, category, path, enabled, favorite, notes, source, created_at, updated_at)
                VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)
                """,
                (
                    clean_name,
                    plugin_format.strip() or "VST3",
                    category.strip() or "Uncategorized",
                    path.strip(),
                    1 if favorite else 0,
                    notes.strip(),
                    source,
                    now,
                    now,
                ),
            )
            row = conn.execute("SELECT * FROM plugins WHERE id = ?", (cur.lastrowid,)).fetchone()
            return self._serialize_plugin(row)

    def upsert_scanned_plugin(
        self,
        name: str,
        plugin_format: str,
        inferred_category: str,
        path: str,
    ) -> str:
        """Insert a discovered plugin or update its path without overwriting user edits.

        Returns 'inserted' or 'existing'.
        """
        now = _now_iso()
        with self.connect() as conn:
            existing = conn.execute(
                "SELECT id, path, category FROM plugins WHERE name = ? AND format = ?",
                (name, plugin_format),
            ).fetchone()
            if existing:
                if existing["path"] != path:
                    conn.execute(
                        "UPDATE plugins SET path = ?, updated_at = ? WHERE id = ?",
                        (path, now, existing["id"]),
                    )
                return "existing"

            conn.execute(
                """
                INSERT INTO plugins
                    (name, format, category, path, enabled, favorite, notes, source, created_at, updated_at)
                VALUES (?, ?, ?, ?, 1, 0, '', 'scanned', ?, ?)
                """,
                (name, plugin_format, inferred_category, path, now, now),
            )
            return "inserted"

    def update_plugin(self, plugin_id: int, updates: dict[str, Any]) -> dict[str, Any] | None:
        allowed = {"name", "format", "category", "path", "enabled", "favorite", "notes"}
        sets = []
        params: list[Any] = []
        for key, value in updates.items():
            if key not in allowed:
                continue
            if key in {"enabled", "favorite"}:
                value = 1 if value else 0
            sets.append(f"{key} = ?")
            params.append(value)

        if not sets:
            with self.connect() as conn:
                row = conn.execute("SELECT * FROM plugins WHERE id = ?", (plugin_id,)).fetchone()
                return self._serialize_plugin(row) if row else None

        sets.append("updated_at = ?")
        params.append(_now_iso())
        params.append(plugin_id)

        with self.connect() as conn:
            conn.execute(f"UPDATE plugins SET {', '.join(sets)} WHERE id = ?", params)
            row = conn.execute("SELECT * FROM plugins WHERE id = ?", (plugin_id,)).fetchone()
            return self._serialize_plugin(row) if row else None

    def delete_plugin(self, plugin_id: int) -> bool:
        with self.connect() as conn:
            cur = conn.execute("DELETE FROM plugins WHERE id = ?", (plugin_id,))
            return cur.rowcount > 0

    # -------------------------------------------------------------------------
    # Curriculum
    # -------------------------------------------------------------------------
    def list_curriculum(self) -> list[dict[str, Any]]:
        with self.connect() as conn:
            lessons = conn.execute(
                "SELECT * FROM curriculum_lessons ORDER BY day_number ASC"
            ).fetchall()
            completed_rows = conn.execute(
                """
                SELECT lesson_day, MAX(completed_at) AS last_completed_at, COUNT(*) AS completions
                FROM daily_sessions
                WHERE status = 'completed' AND lesson_day IS NOT NULL
                GROUP BY lesson_day
                """
            ).fetchall()
            completed_map = {r["lesson_day"]: dict(r) for r in completed_rows}

            result = []
            for row in lessons:
                d = self._serialize_lesson(row)
                comp = completed_map.get(d["day_number"])
                d["completed"] = comp is not None
                d["completions"] = comp["completions"] if comp else 0
                d["last_completed_at"] = comp["last_completed_at"] if comp else None
                result.append(d)
            return result

    def get_lesson(self, day_number: int) -> dict[str, Any] | None:
        with self.connect() as conn:
            row = conn.execute(
                "SELECT * FROM curriculum_lessons WHERE day_number = ?", (day_number,)
            ).fetchone()
            return self._serialize_lesson(row) if row else None

    def get_next_uncompleted_day(self) -> int | None:
        with self.connect() as conn:
            row = conn.execute(
                """
                SELECT cl.day_number
                FROM curriculum_lessons cl
                LEFT JOIN daily_sessions ds
                    ON ds.lesson_day = cl.day_number AND ds.status = 'completed'
                WHERE ds.id IS NULL
                ORDER BY cl.day_number ASC
                LIMIT 1
                """
            ).fetchone()
            return int(row["day_number"]) if row else None

    def _serialize_lesson(self, row: sqlite3.Row) -> dict[str, Any]:
        d = dict(row)
        d["plugin_slots"] = json.loads(d.pop("plugin_slots_json"))
        d["steps"] = json.loads(d.pop("steps_json"))
        return d

    # -------------------------------------------------------------------------
    # Tracks
    # -------------------------------------------------------------------------
    def list_tracks(self) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT t.*,
                    (SELECT COUNT(*) FROM daily_sessions ds WHERE ds.track_id = t.id) AS session_count,
                    (SELECT COUNT(*) FROM daily_sessions ds WHERE ds.track_id = t.id AND ds.status = 'completed') AS completed_sessions
                FROM tracks t
                ORDER BY t.updated_at DESC, t.id DESC
                """
            ).fetchall()
            return [dict(r) for r in rows]

    def get_track(self, track_id: int) -> dict[str, Any] | None:
        with self.connect() as conn:
            row = conn.execute("SELECT * FROM tracks WHERE id = ?", (track_id,)).fetchone()
            if not row:
                return None
            track = dict(row)
            sessions = conn.execute(
                """
                SELECT id, session_date, mode, lesson_day, title, status,
                       elapsed_seconds, reflection_notes, completed_at
                FROM daily_sessions
                WHERE track_id = ?
                ORDER BY created_at DESC
                """,
                (track_id,),
            ).fetchall()
            track["sessions"] = [dict(s) for s in sessions]
            return track

    def create_track(
        self,
        title: str,
        mood_key: str = "",
        stage: str = "sketch",
        bitwig_project_path: str = "",
        next_action: str = "",
        notes: str = "",
    ) -> dict[str, Any]:
        clean_title = title.strip()
        if not clean_title:
            raise ValueError("Track title is required")
        if stage not in TRACK_STAGES:
            stage = "sketch"
        now = _now_iso()
        with self.connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO tracks
                    (title, mood_key, stage, bitwig_project_path, next_action, notes, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    clean_title,
                    mood_key.strip(),
                    stage,
                    bitwig_project_path.strip(),
                    next_action.strip(),
                    notes.strip(),
                    now,
                    now,
                ),
            )
            row = conn.execute("SELECT * FROM tracks WHERE id = ?", (cur.lastrowid,)).fetchone()
            d = dict(row)
            d["session_count"] = 0
            d["completed_sessions"] = 0
            return d

    def update_track(self, track_id: int, updates: dict[str, Any]) -> dict[str, Any] | None:
        allowed = {"title", "mood_key", "stage", "bitwig_project_path", "next_action", "notes"}
        sets = []
        params: list[Any] = []
        for key, value in updates.items():
            if key not in allowed:
                continue
            if key == "stage" and value not in TRACK_STAGES:
                raise ValueError(f"Invalid stage: {value}")
            sets.append(f"{key} = ?")
            params.append(value.strip() if isinstance(value, str) else value)

        if not sets:
            return self.get_track(track_id)

        sets.append("updated_at = ?")
        params.append(_now_iso())
        params.append(track_id)

        with self.connect() as conn:
            conn.execute(f"UPDATE tracks SET {', '.join(sets)} WHERE id = ?", params)
        return self.get_track(track_id)

    def delete_track(self, track_id: int) -> bool:
        with self.connect() as conn:
            cur = conn.execute("DELETE FROM tracks WHERE id = ?", (track_id,))
            return cur.rowcount > 0

    # -------------------------------------------------------------------------
    # Daily Sessions
    # -------------------------------------------------------------------------
    def get_session(self, session_id: int) -> dict[str, Any] | None:
        with self.connect() as conn:
            row = conn.execute(
                "SELECT * FROM daily_sessions WHERE id = ?", (session_id,)
            ).fetchone()
            return self._serialize_session(row) if row else None

    def get_latest_session_for_date(self, session_date: str | None = None) -> dict[str, Any] | None:
        target_date = session_date or date.today().isoformat()
        with self.connect() as conn:
            row = conn.execute(
                """
                SELECT * FROM daily_sessions
                WHERE session_date = ?
                ORDER BY id DESC
                LIMIT 1
                """,
                (target_date,),
            ).fetchone()
            return self._serialize_session(row) if row else None

    def get_recent_assigned_plugin_names(self, limit_sessions: int = 2) -> set[str]:
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT assigned_plugins_json FROM daily_sessions
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit_sessions,),
            ).fetchall()
            names: set[str] = set()
            for r in rows:
                try:
                    items = json.loads(r["assigned_plugins_json"])
                    for item in items:
                        if isinstance(item, dict) and item.get("name"):
                            names.add(item["name"])
                except json.JSONDecodeError:
                    continue
            return names

    def create_session(
        self,
        *,
        mode: str,
        title: str,
        focus_area: str,
        duration_minutes: int,
        plugin_slots: list[str],
        assigned_plugins: list[dict[str, Any]],
        steps: list[dict[str, Any]],
        bitwig_tips: str,
        lesson_day: int | None = None,
        track_id: int | None = None,
        session_date: str | None = None,
    ) -> dict[str, Any]:
        now = _now_iso()
        target_date = session_date or date.today().isoformat()
        with self.connect() as conn:
            cur = conn.execute(
                """
                INSERT INTO daily_sessions
                    (session_date, mode, lesson_day, track_id, title, focus_area,
                     duration_minutes, plugin_slots_json, assigned_plugins_json,
                     steps_json, bitwig_tips, reflection_notes, status,
                     elapsed_seconds, created_at, completed_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 'in_progress', 0, ?, NULL)
                """,
                (
                    target_date,
                    mode,
                    lesson_day,
                    track_id,
                    title,
                    focus_area,
                    duration_minutes,
                    json.dumps(plugin_slots),
                    json.dumps(assigned_plugins),
                    json.dumps(steps),
                    bitwig_tips,
                    now,
                ),
            )
            row = conn.execute(
                "SELECT * FROM daily_sessions WHERE id = ?", (cur.lastrowid,)
            ).fetchone()
            return self._serialize_session(row)

    def update_session(self, session_id: int, updates: dict[str, Any]) -> dict[str, Any] | None:
        sets = []
        params: list[Any] = []

        if "steps" in updates:
            sets.append("steps_json = ?")
            params.append(json.dumps(updates["steps"]))
        if "assigned_plugins" in updates:
            sets.append("assigned_plugins_json = ?")
            params.append(json.dumps(updates["assigned_plugins"]))
        if "track_id" in updates:
            sets.append("track_id = ?")
            params.append(updates["track_id"])
        if "reflection_notes" in updates:
            sets.append("reflection_notes = ?")
            params.append(updates["reflection_notes"])
        if "duration_minutes" in updates:
            sets.append("duration_minutes = ?")
            params.append(int(updates["duration_minutes"]))
        if "elapsed_seconds" in updates:
            sets.append("elapsed_seconds = ?")
            params.append(max(0, int(updates["elapsed_seconds"])))
        if "status" in updates:
            status = updates["status"]
            sets.append("status = ?")
            params.append(status)
            if status == "completed":
                sets.append("completed_at = ?")
                params.append(_now_iso())
            else:
                sets.append("completed_at = NULL")

        if not sets:
            return self.get_session(session_id)

        params.append(session_id)
        with self.connect() as conn:
            conn.execute(f"UPDATE daily_sessions SET {', '.join(sets)} WHERE id = ?", params)
            row = conn.execute(
                "SELECT * FROM daily_sessions WHERE id = ?", (session_id,)
            ).fetchone()
            return self._serialize_session(row) if row else None

    def get_progress_summary(self) -> dict[str, Any]:
        with self.connect() as conn:
            total_lessons = conn.execute("SELECT COUNT(*) FROM curriculum_lessons").fetchone()[0]
            completed_days = conn.execute(
                "SELECT COUNT(DISTINCT lesson_day) FROM daily_sessions WHERE status = 'completed' AND lesson_day IS NOT NULL"
            ).fetchone()[0]
            total_completed_sessions = conn.execute(
                "SELECT COUNT(*) FROM daily_sessions WHERE status = 'completed'"
            ).fetchone()[0]
            finished_tracks = conn.execute(
                "SELECT COUNT(*) FROM tracks WHERE stage = 'finished'"
            ).fetchone()[0]
            active_tracks = conn.execute(
                "SELECT COUNT(*) FROM tracks WHERE stage != 'finished'"
            ).fetchone()[0]
            third_party_plugins = conn.execute(
                "SELECT COUNT(*) FROM plugins WHERE format != 'Bitwig'"
            ).fetchone()[0]
            return {
                "total_lessons": total_lessons,
                "completed_days": completed_days,
                "total_completed_sessions": total_completed_sessions,
                "finished_tracks": finished_tracks,
                "active_tracks": active_tracks,
                "third_party_plugins": third_party_plugins,
                "next_day": self.get_next_uncompleted_day(),
            }

    def _serialize_session(self, row: sqlite3.Row) -> dict[str, Any]:
        d = dict(row)
        d["plugin_slots"] = json.loads(d.pop("plugin_slots_json"))
        d["assigned_plugins"] = json.loads(d.pop("assigned_plugins_json"))
        d["steps"] = json.loads(d.pop("steps_json"))
        return d
