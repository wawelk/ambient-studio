"""Offline prompt generator and dynamic Bitwig + plugin constraint resolver."""

from __future__ import annotations

import random
from typing import Any

from .curriculum_data import FREE_PROMPT_CONSTRAINTS, FREE_PROMPT_MOODS
from .db import Database


def resolve_plugins_for_slots(
    db: Database,
    slots: list[str],
    *,
    exclude_names: set[str] | None = None,
    prefer_third_party: bool = True,
) -> list[dict[str, Any]]:
    """Choose concrete enabled plugins for each requested category slot.

    Balances user's installed third-party plugins (VST3/CLAP/VST2) with Bitwig native
    devices, favoring starred favorites and avoiding immediate repeats when possible.
    """
    all_enabled = db.list_plugins(enabled_only=True)
    recent_names = db.get_recent_assigned_plugin_names(limit_sessions=2)
    avoid = set(exclude_names or set())
    picked_names: set[str] = set()
    assigned: list[dict[str, Any]] = []

    for idx, slot in enumerate(slots):
        candidates = [p for p in all_enabled if p["category"] == slot and p["name"] not in picked_names]
        if not candidates:
            # Fallback to any enabled plugin not already picked
            candidates = [p for p in all_enabled if p["name"] not in picked_names]
        if not candidates:
            continue

        # Prefer plugins not excluded (e.g. during a reroll)
        fresh = [p for p in candidates if p["name"] not in avoid]
        pool = fresh if fresh else candidates

        # Prefer third-party installed plugins on at least the first slots when available
        third_party = [p for p in pool if p["format"] != "Bitwig"]
        bitwig_native = [p for p in pool if p["format"] == "Bitwig"]

        if prefer_third_party and third_party and (idx % 2 == 0 or not bitwig_native):
            selection_pool = third_party
        elif bitwig_native and idx % 2 == 1 and random.random() < 0.45:
            selection_pool = bitwig_native
        else:
            selection_pool = pool

        # Weighted random choice: boost favorites, slightly reduce recently used
        weights = []
        for p in selection_pool:
            w = 3.0 if p["favorite"] else 1.5
            if p["name"] in recent_names:
                w *= 0.45
            if p["format"] != "Bitwig":
                w *= 1.35
            weights.append(w)

        chosen = random.choices(selection_pool, weights=weights, k=1)[0]
        picked_names.add(chosen["name"])
        assigned.append(
            {
                "id": chosen["id"],
                "slot": slot,
                "name": chosen["name"],
                "format": chosen["format"],
                "category": chosen["category"],
                "notes": chosen["notes"],
            }
        )

    return assigned


def create_curriculum_session(
    db: Database,
    day_number: int,
    *,
    track_id: int | None = None,
) -> dict[str, Any]:
    """Create a daily guided session from a curriculum day."""
    lesson = db.get_lesson(day_number)
    if not lesson:
        raise ValueError(f"Curriculum day {day_number} not found")

    assigned = resolve_plugins_for_slots(db, lesson["plugin_slots"])
    steps = [{"text": step, "done": False} for step in lesson["steps"]]

    return db.create_session(
        mode="curriculum",
        lesson_day=lesson["day_number"],
        track_id=track_id,
        title=lesson["title"],
        focus_area=f"{lesson['phase_name']} — {lesson['summary']}",
        duration_minutes=lesson["duration_minutes"],
        plugin_slots=lesson["plugin_slots"],
        assigned_plugins=assigned,
        steps=steps,
        bitwig_tips=lesson["bitwig_tips"],
    )


def create_free_prompt_session(
    db: Database,
    *,
    track_id: int | None = None,
    duration_minutes: int = 30,
) -> dict[str, Any]:
    """Generate a fresh offline procedural ambient practice session."""
    mood = random.choice(FREE_PROMPT_MOODS)
    constraint = random.choice(FREE_PROMPT_CONSTRAINTS)
    assigned = resolve_plugins_for_slots(db, constraint["slots"])

    title = f"{constraint['title']} · {mood['mood']}"
    focus_area = f"Mood: {mood['mood']} ({mood['key']} · ~{mood['bpm']} BPM) — {mood['focus']}."
    steps = [{"text": s, "done": False} for s in constraint["steps"]]

    return db.create_session(
        mode="free_prompt",
        lesson_day=None,
        track_id=track_id,
        title=title,
        focus_area=focus_area,
        duration_minutes=duration_minutes,
        plugin_slots=constraint["slots"],
        assigned_plugins=assigned,
        steps=steps,
        bitwig_tips=constraint["tip"],
    )


def reroll_session_plugins(db: Database, session_id: int) -> dict[str, Any] | None:
    """Reroll the assigned plugins for an existing session while keeping steps intact."""
    session = db.get_session(session_id)
    if not session:
        return None
    current_names = {p["name"] for p in session["assigned_plugins"] if "name" in p}
    slots = session["plugin_slots"] or ["Synth", "Reverb", "Modulation/FX"]
    new_plugins = resolve_plugins_for_slots(db, slots, exclude_names=current_names)
    return db.update_session(session_id, {"assigned_plugins": new_plugins})


def ensure_today_session(db: Database) -> dict[str, Any]:
    """Return today's latest session, or auto-create the next curriculum day (or free prompt)."""
    existing = db.get_latest_session_for_date()
    if existing:
        return existing

    next_day = db.get_next_uncompleted_day()
    if next_day is not None:
        return create_curriculum_session(db, next_day)
    return create_free_prompt_session(db)
