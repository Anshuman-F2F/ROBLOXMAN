"""Episode JSON schema and validation."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator

from .presets import (
    AVAILABLE_CAMERAS,
    AVAILABLE_EXPRESSIONS,
    AVAILABLE_LIGHTING,
    AVAILABLE_MUSIC,
    AVAILABLE_POSES,
    AVAILABLE_PROPS,
    AVAILABLE_SETS,
    AVAILABLE_SFX,
    CAPTION_PRESETS,
    CHANNEL_STYLES,
    CHARACTER_ARCHETYPES,
    VOICE_PRESETS,
)

EPISODE_SCHEMA: dict[str, Any] = {
    "type": "object",
    "required": ["id", "title", "style", "cast", "scenes"],
    "properties": {
        "id": {"type": "string", "pattern": "^[a-z0-9_-]+$"},
        "title": {"type": "string", "minLength": 1},
        "channel_reference": {"type": "string"},
        "channel_name": {"type": "string"},
        "width": {"type": "integer", "minimum": 320, "maximum": 3840},
        "height": {"type": "integer", "minimum": 240, "maximum": 2160},
        "style": {"type": "string", "enum": list(CHANNEL_STYLES.keys())},
        "character_style": {"type": "string", "enum": ["rounded", "sharp"]},
        "target_lufs": {"type": "number", "minimum": -24, "maximum": -8},
        "voice": {"type": "string", "enum": list(VOICE_PRESETS.keys())},
        "caption_style": {"type": "string", "enum": list(CAPTION_PRESETS.keys())},
        "music": {"type": "string", "enum": AVAILABLE_MUSIC},
        "music_gain_db": {"type": "number", "minimum": -30, "maximum": 0},
        "music_custom": {"type": "string"},
        "fps": {"type": "integer", "enum": [24, 30, 60]},
        "cast": {
            "type": "object",
            "minProperties": 1,
            "additionalProperties": {
                "type": "object",
                "required": ["archetype"],
                "properties": {
                    "archetype": {"type": "string", "enum": list(CHARACTER_ARCHETYPES.keys())},
                    "r6_style": {"type": "string", "enum": ["rounded", "sharp"]},
                    "name": {"type": "string"},
                    "shirt": {"type": "string"},
                    "shirt_accent": {"type": "string"},
                    "shirt_style": {"type": "string"},
                    "pants": {"type": "string"},
                    "shoes": {"type": "string"},
                    "skin": {"type": "string"},
                    "hair": {"type": "string"},
                    "hair_style": {"type": "string"},
                    "accessory": {"type": "string"},
                    "accessory_color": {"type": "string"},
                    "default_face": {"type": "string", "enum": AVAILABLE_EXPRESSIONS},
                    "scale": {"type": "number", "minimum": 0.6, "maximum": 2.4},
                },
            },
        },
        "scenes": {
            "type": "array",
            "minItems": 1,
            "items": {
                "type": "object",
                "required": ["id", "set", "text"],
                "properties": {
                    "id": {"type": "string", "minLength": 1},
                    "set": {"type": "string", "enum": AVAILABLE_SETS},
                    "lighting": {"type": "string", "enum": AVAILABLE_LIGHTING},
                    "music": {"type": "string", "enum": AVAILABLE_MUSIC},
                    "music_lowpass_hz": {"type": "number", "minimum": 120, "maximum": 18000},
                    "music_mute_tail": {"type": "number", "minimum": 0.0, "maximum": 1.0},
                    "music_mute_scene": {"type": "boolean"},
                    "music_mute_range": {
                        "type": "array",
                        "items": {"type": "number", "minimum": 0.0, "maximum": 1.0},
                        "minItems": 2,
                        "maxItems": 2,
                    },
                    "caption_style": {"type": "string", "enum": list(CAPTION_PRESETS.keys())},
                    "voice": {"type": "string", "enum": list(VOICE_PRESETS.keys())},
                    "voice_override": {
                        "type": "object",
                        "properties": {
                            "voice": {"type": "string"},
                            "rate": {"type": "string"},
                            "pitch": {"type": "string"},
                            "fx_profile": {"type": "string", "enum": ["none", "demon", "shadow_dark"]},
                        },
                    },
                    "text": {"type": "string", "minLength": 1},
                    "camera": {"type": "string", "enum": AVAILABLE_CAMERAS},
                    "camera_end": {"type": "string", "enum": AVAILABLE_CAMERAS},
                    "camera_target": {"type": "string"},
                    "camera_fov": {"type": "number", "minimum": 22, "maximum": 85},
                    "focus_character": {"type": "string"},
                    "actors": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "required": ["id", "pos"],
                            "properties": {
                                "id": {"type": "string"},
                                "pos": {
                                    "type": "array",
                                    "items": {"type": "number"},
                                    "minItems": 3,
                                    "maxItems": 3,
                                },
                                "move_to": {
                                    "type": "array",
                                    "items": {"type": "number"},
                                    "minItems": 3,
                                    "maxItems": 3,
                                },
                                "rot_y": {"type": "number"},
                                "rot_y_end": {"type": "number"},
                                "scale_to": {"type": "number"},
                                "pose": {"type": "string", "enum": AVAILABLE_POSES},
                                "pose_end": {"type": "string", "enum": AVAILABLE_POSES},
                                "face": {"type": "string", "enum": AVAILABLE_EXPRESSIONS},
                                "face_end": {"type": "string", "enum": AVAILABLE_EXPRESSIONS},
                                "talking": {"type": "boolean"},
                                "prop": {"type": "string"},
                            },
                        },
                    },
                    "props": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "required": ["type"],
                            "properties": {
                                "type": {"type": "string", "enum": AVAILABLE_PROPS},
                                "pos": {
                                    "type": "array",
                                    "items": {"type": "number"},
                                    "minItems": 3,
                                    "maxItems": 3,
                                },
                                "target": {
                                    "type": "array",
                                    "items": {"type": "number"},
                                    "minItems": 3,
                                    "maxItems": 3,
                                },
                                "color": {"type": "string"},
                                "scale": {"type": "number"},
                                "grow_to": {"type": "number"},
                                "attach_to": {"type": "string"},
                                "label": {"type": "string"},
                            },
                        },
                    },
                    "sfx": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "required": ["name"],
                            "properties": {
                                "name": {"type": "string", "enum": AVAILABLE_SFX},
                                "at": {"type": "number", "minimum": 0.0, "maximum": 1.0},
                                "gain_db": {"type": "number", "minimum": -30, "maximum": 12},
                            },
                        },
                    },
                    "sticker": {
                        "type": "object",
                        "properties": {
                            "text": {"type": "string"},
                            "style": {"type": "string", "enum": ["comic", "timecard", "phone", "counter", "alert"]},
                            "at": {"type": "number", "minimum": 0.0, "maximum": 1.0},
                            "duration": {"type": "number", "minimum": 0.2, "maximum": 6.0},
                            "pos": {"type": "string", "enum": ["top", "upper_right", "upper_left", "center"]},
                        },
                    },
                    "fx": {
                        "type": "array",
                        "items": {
                            "type": "string",
                            "enum": [
                                "none", "flash_white", "flash_red", "shake", "vignette_heavy",
                                "speed_lines", "rain", "fog_thick", "flicker", "zoom_punch",
                                "blackout_end",
                            ],
                        },
                    },
                    "extras_count": {"type": "integer", "minimum": 0, "maximum": 12},
                    "extras_pose": {"type": "string", "enum": AVAILABLE_POSES},
                    "extras_face": {"type": "string", "enum": AVAILABLE_EXPRESSIONS},
                    "pad_after": {"type": "number", "minimum": 0.0, "maximum": 1.5},
                    "highlight_words": {"type": "array", "items": {"type": "string"}},
                    "alert_words": {"type": "array", "items": {"type": "string"}},
                },
            },
        },
    },
}


def load_episode(path: str | Path) -> dict[str, Any]:
    """Load, validate, and apply preset defaults to an episode JSON file."""
    ep_path = Path(path)
    data = json.loads(ep_path.read_text(encoding="utf-8"))
    validate_episode(data)
    return apply_defaults(data)


def validate_episode(data: dict[str, Any]) -> None:
    """Validate episode data against EPISODE_SCHEMA and cross-references."""
    validator = Draft202012Validator(EPISODE_SCHEMA)
    errors = sorted(validator.iter_errors(data), key=lambda e: list(e.path))
    if errors:
        msgs = [f"{'.'.join(str(p) for p in err.path) or '<root>'}: {err.message}" for err in errors[:8]]
        raise ValueError("Invalid episode JSON:\n  - " + "\n  - ".join(msgs))

    cast_ids = set(data["cast"].keys())
    for scene in data["scenes"]:
        for actor in scene.get("actors", []):
            if actor["id"] not in cast_ids:
                raise ValueError(
                    f"Scene '{scene['id']}' references unknown actor '{actor['id']}' (cast: {sorted(cast_ids)})"
                )
        fc = scene.get("focus_character")
        if fc and fc not in cast_ids:
            raise ValueError(
                f"Scene '{scene['id']}' focus_character '{fc}' is not in cast ({sorted(cast_ids)})"
            )


def apply_defaults(data: dict[str, Any]) -> dict[str, Any]:
    """Resolve channel style defaults without mutating input dict."""
    ep = json.loads(json.dumps(data))
    style_cfg = CHANNEL_STYLES[ep["style"]]
    ep.setdefault("voice", style_cfg["voice"])
    ep.setdefault("caption_style", style_cfg["caption"])
    ep.setdefault("music", style_cfg["music"])
    ep.setdefault("music_gain_db", style_cfg["music_gain_db"])
    if "character_style" in style_cfg:
        ep.setdefault("character_style", style_cfg["character_style"])
    if "target_lufs" in style_cfg:
        ep.setdefault("target_lufs", style_cfg["target_lufs"])
    ep.setdefault("fps", 30)

    resolved_cast: dict[str, Any] = {}
    for cid, spec in ep["cast"].items():
        base = dict(CHARACTER_ARCHETYPES[spec["archetype"]])
        base.update(spec)
        base.setdefault("name", cid.replace("_", " ").title())
        base.setdefault("scale", 1.0)
        resolved_cast[cid] = base
    ep["cast"] = resolved_cast

    for scene in ep["scenes"]:
        scene.setdefault("lighting", style_cfg["lighting"])
        scene.setdefault("camera", "player_medium")
        scene.setdefault("actors", [])
        scene.setdefault("props", [])
        scene.setdefault("sfx", [])
        scene.setdefault("fx", [])
        scene.setdefault("extras_count", 3 if scene["set"] in ("town_street", "basketball_court", "school_hallway") else 0)
        scene.setdefault("pad_after", 0.08)
        if not scene.get("focus_character") and scene["actors"]:
            scene["focus_character"] = scene["actors"][0]["id"]
    return ep
