"""Episode scaffold templates for `robloxman new`."""

from __future__ import annotations

from typing import Any


def create_episode_template(episode_id: str, title: str, style: str = "town_day") -> dict[str, Any]:
    """Generate a ready-to-customize episode JSON matching the chosen channel style."""
    if style == "eerie_night":
        default_set = "bedroom_night"
        lighting = "eerie_night"
        music = "eerie_musicbox"
        hook = "In this town, nobody looks out their bedroom window after midnight."
        sticker = {"text": "12:01 AM", "style": "timecard", "at": 0.0, "pos": "top"}
        sfx_end = "bass_hit"
    elif style == "golden_drama":
        default_set = "town_street"
        lighting = "golden_hour"
        music = "sad_piano"
        hook = "In this town, every goodbye takes one color out of the sky."
        sticker = {"text": "GOODBYE", "style": "comic", "at": 0.1, "pos": "top"}
        sfx_end = "ding"
    elif style == "huss_court":
        default_set = "basketball_court"
        lighting = "town_day"
        music = "quirky_town"
        hook = "In this town, every shot misses unless you whisper the secret word."
        sticker = {"text": "HUSS!", "style": "comic", "at": 0.15, "pos": "upper_right"}
        sfx_end = "vine_boom"
    else:
        default_set = "town_street"
        lighting = "town_day"
        music = "quirky_town"
        hook = "In this town, every time you lie, a red balloon pops above your head."
        sticker = {"text": "LIE #1", "style": "alert", "at": 0.25, "pos": "upper_right"}
        sfx_end = "vine_boom"

    return {
        "id": episode_id,
        "title": title,
        "style": style,
        "music": music,
        "cast": {
            "hero": {"archetype": "hero_red", "name": "Leo"},
            "friend": {"archetype": "rival_blue", "name": "Max"},
        },
        "scenes": [
            {
                "id": "hook",
                "set": default_set,
                "lighting": lighting,
                "camera": "player_medium",
                "text": hook,
                "actors": [
                    {"id": "hero", "pos": [-1.2, 0, 0.8], "rot_y": 0.25, "pose": "talk", "face": "smug", "talking": True},
                    {"id": "friend", "pos": [1.4, 0, 0.4], "rot_y": -0.35, "pose": "shrug", "face": "shock"},
                ],
                "sticker": sticker,
                "sfx": [{"name": "whoosh", "at": 0.0, "gain_db": -6.0}, {"name": "pop", "at": 0.45, "gain_db": -5.0}],
            },
            {
                "id": "twist",
                "set": default_set,
                "lighting": lighting,
                "camera": "closeup_face",
                "text": "I thought I was safe. Until everyone looked straight up and saw mine.",
                "actors": [
                    {"id": "hero", "pos": [0, 0, 0.5], "rot_y": 0.0, "pose": "panic_hands", "face": "panic", "talking": True},
                ],
                "fx": ["shake", "zoom_punch"],
                "sfx": [{"name": sfx_end, "at": 0.65, "gain_db": -2.0}],
            },
        ],
    }
