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
