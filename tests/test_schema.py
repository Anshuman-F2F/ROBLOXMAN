from pathlib import Path

import pytest

from robloxman.schema import load_episode, validate_episode

ROOT = Path(__file__).resolve().parent.parent


@pytest.mark.parametrize("path", sorted((ROOT / "episodes").glob("*.json")))
def test_bundled_episodes_valid(path: Path):
    ep = load_episode(path)
    assert ep["scenes"]
    assert ep["cast"]
    assert ep["fps"] in (24, 30, 60)


def test_unknown_actor_rejected():
    bad = {
        "id": "bad_ep",
        "title": "Bad",
        "style": "town_day",
        "cast": {"hero": {"archetype": "hero_red"}},
        "scenes": [
            {
                "id": "s1",
                "set": "town_street",
                "text": "In this town, nobody runs.",
                "actors": [{"id": "ghost", "pos": [0, 0, 0]}],
            }
        ],
    }
    with pytest.raises(ValueError, match="unknown actor"):
        validate_episode(bad)


def test_new_props_and_voice_override_valid():
    ep = {
        "id": "locker_test",
        "title": "Locker Test",
        "style": "eerie_night",
        "music": "tekk_boss_slowed",
        "cast": {
            "hero": {"archetype": "hero_orange"},
            "demon": {"archetype": "demon_guard", "scale": 1.55},
        },
        "scenes": [
            {
                "id": "s1",
                "set": "school_hallway",
                "caption_style": "punch_center",
                "music_lowpass_hz": 1200,
                "music_mute_tail": 0.3,
                "voice_override": {"voice": "en-US-ChristopherNeural", "rate": "-18%", "pitch": "-16Hz", "fx_profile": "demon"},
                "text": "Who touched the quiet kid?",
                "actors": [
                    {"id": "demon", "pos": [0, 0, -2], "face": "demon_eyes"},
                    {"id": "hero", "pos": [-2, 0, 0], "face": "villain_grin"},
                ],
                "props": [
                    {"type": "lunch_tray"},
                    {"type": "chains"},
                    {"type": "school_bell"},
                    {"type": "locker_open", "scale": 0.5, "grow_to": 1.0},
                ],
                "sfx": [{"name": "chain_drag", "at": 0.3}, {"name": "bell_freeze", "at": 0.1}],
            }
        ],
    }
    validate_episode(ep)


def test_unknown_prop_rejected():
    bad = {
        "id": "bad_prop",
        "title": "Bad Prop",
        "style": "town_day",
        "cast": {"hero": {"archetype": "hero_red"}},
        "scenes": [
            {
                "id": "s1",
                "set": "school_hallway",
                "text": "In this town, lockers float.",
                "props": [{"type": "laser_unicorn"}],
            }
        ],
    }
    with pytest.raises(ValueError, match="Invalid episode JSON"):
        validate_episode(bad)


def test_per_scene_voice_preset_and_shadow_extensions_valid():
    ep = {
        "id": "shadow_ext_test",
        "title": "Shadow Test",
        "style": "eerie_night",
        "voice": "baseplate_eerie",
        "music": "tekk_boss_slowed",
        "cast": {
            "mc": {"archetype": "hero_red"},
            "shadow": {"archetype": "shadow_entity", "scale": 1.55},
        },
        "scenes": [
            {
                "id": "s1",
                "set": "school_hallway",
                "voice": "demon_guard",
                "camera": "dramatic_low",
                "camera_end": "orbit_hero",
                "music_mute_range": [0.35, 0.65],
                "extras_count": 3,
                "extras_pose": "kneel",
                "extras_face": "panic",
                "text": "Your turn to sit on the throne, boss.",
                "actors": [
                    {"id": "shadow", "pos": [0, 0, -2], "pose": "parry_catch", "face": "demon_glare"},
                    {"id": "mc", "pos": [-2, 0, 0], "pose": "kneel", "face": "anime_smirk"},
                ],
            },
            {
                "id": "s2",
                "set": "school_hallway",
                "voice": "captain_mock",
                "text": "Hey, trash!",
                "actors": [{"id": "mc", "pos": [0, 0, 0], "pose": "idle", "face": "deadpan"}],
            },
        ],
    }
    validate_episode(ep)


def test_invalid_per_scene_voice_preset_rejected():
    bad = {
        "id": "bad_voice",
        "title": "Bad Voice",
        "style": "eerie_night",
        "cast": {"mc": {"archetype": "hero_red"}},
        "scenes": [
            {
                "id": "s1",
                "set": "school_hallway",
                "voice": "nonexistent_voice",
                "text": "Test.",
            }
        ],
    }
    with pytest.raises(ValueError, match="Invalid episode JSON"):
        validate_episode(bad)


def test_kipstoriess_defaults_propagation():
    ep = load_episode(ROOT / "episodes" / "hungry_hill_storybook.json")
    assert ep["style"] == "kipstoriess"
    assert ep["character_style"] == "sharp"
    assert ep["target_lufs"] == -17.0
    assert ep["caption_style"] == "kipstoriess_word"
    assert ep["music"] == "storybook_mystery"
    assert ep["cast"]["leo"]["r6_style"] == "sharp"
    assert ep["cast"]["ogre"]["archetype"] == "storybook_ogre"

