import wave
from pathlib import Path

import numpy as np

from robloxman.audio_engine import ensure_sfx_library, generate_music
from robloxman.presets import AVAILABLE_MUSIC, AVAILABLE_SFX


def _wav_stats(path: Path) -> tuple[float, float, int]:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        frames = wf.readframes(wf.getnframes())
        arr = np.frombuffer(frames, dtype=np.int16).astype(np.float64) / 32768.0
    return float(np.sqrt(np.mean(arr ** 2))), float(np.max(np.abs(arr))), ch


def test_generate_all_music_styles(tmp_path: Path):
    for style in AVAILABLE_MUSIC:
        if style == "none":
            continue
        p = generate_music(style, 2.5, tmp_path / f"{style}.wav")
        assert p.exists()
        rms, peak, ch = _wav_stats(p)
        assert ch == 2
        assert rms > 0.01
        assert peak <= 0.98


def test_ensure_sfx_library(tmp_path: Path):
    paths = ensure_sfx_library(tmp_path / "sfx")
    assert set(paths.keys()) == set(AVAILABLE_SFX)
    for name, wav_p in paths.items():
        assert wav_p.exists(), name
        rms, peak, ch = _wav_stats(wav_p)
        assert ch == 2
        assert peak > 0.05, f"SFX {name} unexpectedly silent"
        assert peak <= 0.98, f"SFX {name} clipping"


def test_tekk_boss_slowed_and_new_sfx(tmp_path: Path):
    assert "tekk_boss_slowed" in AVAILABLE_MUSIC
    p = generate_music("tekk_boss_slowed", 3.0, tmp_path / "tekk.wav")
    rms, peak, ch = _wav_stats(p)
    assert ch == 2 and rms > 0.05 and peak <= 0.98

    paths = ensure_sfx_library(tmp_path / "sfx_new")
    for sfx in ("chain_drag", "tray_clatter", "bell_freeze", "whistle"):
        assert sfx in paths and paths[sfx].exists()
        _, peak, _ = _wav_stats(paths[sfx])
        assert peak > 0.25


def test_music_mute_range_and_shadow_dark_fx(tmp_path: Path):
    from robloxman.audio_engine import SAMPLE_RATE
    from robloxman.mix import _apply_scene_music_shaping, _apply_shadow_dark_fx

    n = SAMPLE_RATE * 2
    bed = np.ones((n, 2), dtype=np.float64) * 0.2
    ep = {
        "scenes": [
            {"id": "s1", "voice": "demon_guard", "music_mute_range": [0.4, 0.7]},
        ]
    }
    tl = {
        "scene_timings": [
            {"index": 0, "id": "s1", "start": 0.0, "end": 2.0, "speech_end": 1.9, "duration": 2.0, "fx_profile": "shadow_dark"},
        ]
    }
    shaped = _apply_scene_music_shaping(bed, ep, tl)
    # Inside mute window (1.0s - 1.2s) must be silent
    assert float(np.max(np.abs(shaped[int(1.0 * SAMPLE_RATE) : int(1.2 * SAMPLE_RATE)]))) < 1e-6
    # Outside mute window (0.2s - 0.3s) stays audible
    assert float(np.mean(np.abs(shaped[int(0.2 * SAMPLE_RATE) : int(0.3 * SAMPLE_RATE)]))) > 0.1

    t = np.arange(n) / SAMPLE_RATE
    sig = 0.2 * np.sin(2 * np.pi * 110.0 * t)
    voice = np.stack([sig, sig], axis=1)
    processed = _apply_shadow_dark_fx(voice, ep, tl, tmp_path)
    assert processed.shape == voice.shape
    assert float(np.max(np.abs(processed))) > 0.1


def test_storybook_mystery_music(tmp_path: Path):
    assert "storybook_mystery" in AVAILABLE_MUSIC
    p = generate_music("storybook_mystery", 3.0, tmp_path / "storybook_mystery.wav")
    rms, peak, ch = _wav_stats(p)
    assert ch == 2 and rms > 0.05 and peak <= 0.98

