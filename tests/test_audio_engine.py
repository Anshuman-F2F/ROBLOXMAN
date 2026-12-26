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
