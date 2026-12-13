"""Read-only Windows VST3 / CLAP / VST2 plugin scanner and auto-categorizer."""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any

from .db import Database

# Ordered keyword rules for automatic category inference
CATEGORY_RULES: list[tuple[str, list[str]]] = [
    (
        "Reverb",
        [
            "reverb", "verb", "valhalla", "supermassive", "shimmer", "blackhole",
            "raum", "pro-r", "neoverb", "crystals", "plate", "hall", "room",
            "spring", "convolv", "convolution", "space", "ambience", "phoenix",
            "nimbus", "seventh heaven", "r4", "tai chi", "solar", "sp2016",
            "altiverb", "fog convolver", "orilriver", "dragonfly",
        ],
    ),
    (
        "Delay",
        [
            "delay", "echo", "echoboy", "timeless", "replika", "repeater",
            "valhalladelay", "h-delay", "deja vu", "spaced out", "crystalizer",
            "other desert", "sandman", "bionic", "tape delay", "dub",
        ],
    ),
    (
        "Sampler/Granular",
        [
            "granular", "grain", "portal", "fragments", "efx fragments", "paulxstretch",
            "paulstretch", "kontakt", "sampler", "decent sampler", "decent", "spitfire",
            "labs", "bbc", "sine player", "sforzando", "quanta", "silophone",
            "emergence", "rib", "stutter", "infiltrator", "arcade", "serato sample",
            "tal-sampler", "grace", "morph", "palimpsest", "clouds",
        ],
    ),
    (
        "Synth",
        [
            "synth", "vital", "pigments", "serum", "diva", "repro", "hive", "zebra",
            "omnisphere", "keyscape", "trilian", "massive", "fm8", "absynth",
            "surge", "dexed", "odin", "helm", "tyrell", "podolski", "bazille",
            "phase plant", "phaseplant", "current", "dune", "spire", "sylenth",
            "analog lab", "juno", "jupiter", "prophet", "oberheim", "minimoog",
            "moog", "buchla", "cs-80", "dx7", "mellotron", "piano", "pianoteq",
            "rhodes", "wurlitzer", "organ", "b-3", "strings", "pad", "drone",
            "wavetable", "modular", "vcv", "cardinal", "cherry", "korg", "roland",
            "tal-u-no", "ob-xd", "pg-8x", "pendulate", "generate", "monark",
            "razor", "form", "kontour", "prism", "spark", "acid", "303", "sh-101",
        ],
    ),
    (
        "Modulation/FX",
        [
            "chorus", "flanger", "phaser", "tremolo", "vibrato", "rotary", "leslie",
            "filter", "shaper", "shaperbox", "rc-20", "retro color", "sketchcassette",
            "chowtape", "tape", "vinyl", "lo-fi", "lofi", "microshift", "panman",
            "pancake", "pan", "widener", "wider", "dimension", "ring", "freq",
            "pitch", "harmonizer", "thermal", "saturat", "decimort", "bitcrush",
            "distort", "overdrive", "fuzz", "tube", "guitar", "amp", "pedal",
            "effectrix", "looperator", "turnado", "wow", "flutter", "cassette",
            "super vhs", "magic switch", "coda", "finisher", "multi-fx",
        ],
    ),
    (
        "Utility/Dynamics",
        [
            "eq", "pro-q", "pro-c", "pro-l", "pro-mb", "pro-ds", "pro-g", "compressor",
            "comp", "limiter", "maximizer", "ozone", "neutron", "tdr", "nova",
            "kotelnikov", "molot", "slickeq", "span", "meter", "loudness", "youlean",
            "insight", "utility", "gain", "trim", "clip", "clipper", "gate",
            "expander", "transient", "de-esser", "deesser", "soothe", "gulfoss",
            "gullfoss", "trackspacer", "ssl", "1176", "la-2a", "la2a", "api",
            "neve", "pultec", "channel", "console", "bus", "master", "dither",
        ],
    ),
]

IGNORED_DLL_PREFIXES = (
    "vcruntime",
    "msvcp",
    "msvcr",
    "api-ms-",
    "concrt",
    "ucrtbase",
    "d3d",
    "qt5",
    "qt6",
    "lib",
    "unins",
    "uninstall",
    "updater",
    "crashpad",
    "sqlite",
    "zlib",
)


def infer_category(plugin_name: str, rel_path: str = "") -> str:
    """Infer an ambient-production category from a plugin's name and folder path."""
    # Remove vendor prefixes that contain generic words like "filter" (e.g. FabFilter)
    cleaned = re.sub(r"\bfabfilter\b", "", f"{plugin_name} {rel_path}", flags=re.IGNORECASE)
    haystack = cleaned.lower()
    for category, keywords in CATEGORY_RULES:
        for kw in keywords:
            if kw in haystack:
                return category
    return "Uncategorized"


def _clean_display_name(raw_stem: str) -> str:
    name = raw_stem.strip()
    # Remove common architecture suffixes like _x64, (64bit), -64
    name = re.sub(r"[\s_\-\(]+(x64|64bit|64-bit|win64|vst3|vst2|clap)\)?$", "", name, flags=re.IGNORECASE)
    return name.strip(" -_") or raw_stem.strip()


def scan_folder(folder_path: Path, format_hint: str = "AUTO") -> list[dict[str, str]]:
    """Scan a single folder for VST3, CLAP, and VST2 plugins."""
    discovered: list[dict[str, str]] = []
    if not folder_path.exists() or not folder_path.is_dir():
        return discovered

    hint = (format_hint or "AUTO").upper()

    for root, dirs, files in os.walk(folder_path):
        root_path = Path(root)

        # Handle .vst3 directory bundles (standard on Windows) without descending into them
        vst3_dirs = [d for d in dirs if d.lower().endswith(".vst3")]
        for d in vst3_dirs:
            bundle_path = root_path / d
            if hint in {"AUTO", "VST3"}:
                name = _clean_display_name(bundle_path.stem)
                rel = str(bundle_path.relative_to(folder_path))
                discovered.append(
                    {
                        "name": name,
                        "format": "VST3",
                        "category": infer_category(name, rel),
                        "path": str(bundle_path),
                    }
                )
            dirs.remove(d)

        for fname in files:
            fpath = root_path / fname
            lower = fname.lower()
            rel = str(fpath.relative_to(folder_path))

            if lower.endswith(".vst3") and hint in {"AUTO", "VST3"}:
                name = _clean_display_name(fpath.stem)
                discovered.append(
                    {
                        "name": name,
                        "format": "VST3",
                        "category": infer_category(name, rel),
                        "path": str(fpath),
                    }
                )
            elif lower.endswith(".clap") and hint in {"AUTO", "CLAP"}:
                name = _clean_display_name(fpath.stem)
                discovered.append(
                    {
                        "name": name,
                        "format": "CLAP",
                        "category": infer_category(name, rel),
                        "path": str(fpath),
                    }
                )
            elif lower.endswith(".dll") and hint in {"AUTO", "VST2"}:
                if any(lower.startswith(prefix) for prefix in IGNORED_DLL_PREFIXES):
                    continue
                name = _clean_display_name(fpath.stem)
                discovered.append(
                    {
                        "name": name,
                        "format": "VST2",
                        "category": infer_category(name, rel),
                        "path": str(fpath),
                    }
                )

    return discovered


def scan_all_configured_folders(db: Database) -> dict[str, Any]:
    """Scan all enabled plugin folders in the database and upsert discovered plugins."""
    folders = db.list_plugin_folders()
    scanned_folders = 0
    missing_folders: list[str] = []
    inserted = 0
    existing = 0
    seen_keys: set[tuple[str, str]] = set()

    for folder in folders:
        if not folder["enabled"]:
            continue
        fpath = Path(folder["path"])
        if not fpath.exists():
            missing_folders.append(folder["path"])
            continue

        scanned_folders += 1
        items = scan_folder(fpath, folder.get("format_hint", "AUTO"))
        for item in items:
            key = (item["name"].lower(), item["format"])
            if key in seen_keys:
                continue
            seen_keys.add(key)
            status = db.upsert_scanned_plugin(
                name=item["name"],
                plugin_format=item["format"],
                inferred_category=item["category"],
                path=item["path"],
            )
            if status == "inserted":
                inserted += 1
            else:
                existing += 1

    return {
        "scanned_folders": scanned_folders,
        "missing_folders": missing_folders,
        "total_found": len(seen_keys),
        "newly_added": inserted,
        "already_known": existing,
    }
