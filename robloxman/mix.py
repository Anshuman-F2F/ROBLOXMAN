"""Broadcast audio mixer: mastered voice + mood-switched music + synced SFX.

Applies the exact viral Roblox Shorts audio profile:
  - Crisp close-mic voice: highpass 85Hz, presence boost +2.5dB @ 3.2kHz, 3:1 compression
  - Ducked background music: -10.5 to -12.5 dB under narrator (auto sidechain ducking)
  - Timestamp-accurate foley & punch SFX (vine_boom, whoosh, swish, pop, heartbeat, etc.)
  - Final EBU R128 loudnorm to -14.5 LUFS integrated, -1.0 dBTP true peak
"""

from __future__ import annotations

import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np

from .audio_engine import SAMPLE_RATE, _lowpass, ensure_sfx_library, generate_music
from .presets import TARGET_LUFS, TARGET_TRUE_PEAK


def _read_wav_stereo(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    if sw != 2:
        raise ValueError(f"Expected 16-bit PCM WAV for {path}, got {sw * 8}-bit")
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    if ch == 1:
        stereo = np.stack([data, data], axis=1)
    else:
        stereo = data.reshape(-1, ch)[:, :2]
    if sr != SAMPLE_RATE:
        idx = np.linspace(0, stereo.shape[0] - 1, int(stereo.shape[0] * SAMPLE_RATE / sr))
        left = np.interp(idx, np.arange(stereo.shape[0]), stereo[:, 0])
        right = np.interp(idx, np.arange(stereo.shape[0]), stereo[:, 1])
        stereo = np.stack([left, right], axis=1)
    return stereo


def _write_wav_stereo(path: Path, stereo: np.ndarray) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())
    return path


def _db_to_lin(db: float) -> float:
    return float(10.0 ** (db / 20.0))


def _master_voice(src_wav: Path, dst_wav: Path) -> Path:
    """Apply crisp TikTok/Shorts storyteller vocal EQ + compression."""
    af = (
        "highpass=f=85,"
        "equalizer=f=220:t=q:w=1.2:g=-1.5,"
        "equalizer=f=3200:t=q:w=1.1:g=2.6,"
        "equalizer=f=6800:t=q:w=0.9:g=1.4,"
        "acompressor=threshold=-20dB:ratio=3.2:attack=5:release=90:makeup=3.5,"
        "alimiter=limit=0.92"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(src_wav),
            "-af", af,
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
            str(dst_wav),
        ],
        check=True,
    )
    return dst_wav


def _apply_scene_music_shaping(
    bed: np.ndarray,
    episode: dict[str, Any],
    timeline: dict[str, Any],
) -> np.ndarray:
    """Apply per-scene lowpass filtering and hard-mute silence drops (works on custom MP3 & procedural beds)."""
    shaped = bed.copy()
    total = shaped.shape[0]
    fade = int(0.03 * SAMPLE_RATE)

    for scene, st in zip(episode["scenes"], timeline["scene_timings"]):
        s_idx = max(int(float(st["start"]) * SAMPLE_RATE), 0)
        e_idx = min(int(float(st["end"]) * SAMPLE_RATE), total)
        if e_idx <= s_idx:
            continue

        lp_hz = scene.get("music_lowpass_hz")
        if lp_hz:
            seg = shaped[s_idx:e_idx]
            shaped[s_idx:e_idx, 0] = _lowpass(seg[:, 0], float(lp_hz), order=3)
            shaped[s_idx:e_idx, 1] = _lowpass(seg[:, 1], float(lp_hz), order=3)

        if scene.get("music_mute_scene"):
            shaped[s_idx:e_idx] = 0.0
            continue

        mute_tail = float(scene.get("music_mute_tail", 0.0))
        if mute_tail > 0.0:
            mute_start = max(s_idx, int(e_idx - (e_idx - s_idx) * min(mute_tail, 1.0)))
            shaped[mute_start:e_idx] = 0.0
            if mute_start - fade > s_idx:
                shaped[mute_start - fade : mute_start] *= np.linspace(1.0, 0.0, fade)[:, None]

    # Gentle taper on final 0.55s for seamless Shorts loop feel
    tail = min(int(0.55 * SAMPLE_RATE), total // 5)
    if tail > 0:
        shaped[-tail:] *= np.linspace(1.0, 0.15, tail)[:, None]
    return shaped


def _build_music_track(
    episode: dict[str, Any],
    timeline: dict[str, Any],
    work_dir: Path,
    total_samples: int,
) -> np.ndarray:
    """Build dynamic mood-switched stereo music bed with smooth crossfades & silence drops."""
    music_dir = work_dir / "music"
    music_dir.mkdir(parents=True, exist_ok=True)
    default_music = episode.get("music", "quirky_town")
    custom_path = episode.get("music_custom")
    gain_lin = _db_to_lin(float(episode.get("music_gain_db", -11.5)))

    if custom_path and Path(custom_path).exists():
        wav = work_dir / "custom_music.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(custom_path), "-ar", str(SAMPLE_RATE), "-ac", "2", str(wav)],
            check=True,
        )
        m = _read_wav_stereo(wav)
        if m.shape[0] < total_samples:
            reps = int(np.ceil(total_samples / max(m.shape[0], 1)))
            m = np.tile(m, (reps, 1))
        bed = m[:total_samples] * gain_lin
        return _apply_scene_music_shaping(bed, episode, timeline)

    # Group consecutive scenes with the same music track
    segments: list[tuple[str, float, float]] = []
    for scene, st in zip(episode["scenes"], timeline["scene_timings"]):
        m_name = scene.get("music", default_music)
        if segments and segments[-1][0] == m_name:
            prev = segments[-1]
            segments[-1] = (prev[0], prev[1], st["end"])
        else:
            segments.append((m_name, st["start"], st["end"]))

    bed = np.zeros((total_samples, 2), dtype=np.float64)
    xfade = int(0.45 * SAMPLE_RATE)

    for seg_idx, (m_name, s_t, e_t) in enumerate(segments):
        if m_name == "none":
            continue
        dur = max(e_t - s_t, 0.5) + 0.9
        seg_wav = music_dir / f"seg_{seg_idx:02d}_{m_name}.wav"
        generate_music(m_name, dur, seg_wav)
        audio = _read_wav_stereo(seg_wav)
        start = max(int(s_t * SAMPLE_RATE) - (xfade // 2 if seg_idx > 0 else 0), 0)
        end = min(total_samples, start + audio.shape[0])
        seg_len = end - start
        if seg_len <= 0:
            continue
        chunk = audio[:seg_len].copy()
        if seg_idx > 0 and xfade > 0 and seg_len > xfade:
            chunk[:xfade] *= np.linspace(0.0, 1.0, xfade)[:, None]
        if seg_idx < len(segments) - 1 and xfade > 0 and seg_len > xfade:
            chunk[-xfade:] *= np.linspace(1.0, 0.0, xfade)[:, None]
        bed[start:end] += chunk

    bed = bed * gain_lin
    return _apply_scene_music_shaping(bed, episode, timeline)


def _sidechain_duck(music: np.ndarray, voice: np.ndarray, depth: float = 0.52) -> np.ndarray:
    """Smoothly duck music when narrator speaks so every word stays crystal clear."""
    mono_v = np.abs(voice).mean(axis=1)
    win = int(0.12 * SAMPLE_RATE)
    kernel = np.ones(win) / win
    env = np.convolve(mono_v, kernel, mode="same")
    thresh = 0.03
    duck = np.where(env > thresh, 1.0 - depth * np.clip((env - thresh) / 0.14, 0.0, 1.0), 1.0)
    return music * duck[:, None]


def _loudnorm(src_wav: Path, dst_wav: Path) -> Path:
    dst_wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(src_wav),
            "-af", f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TRUE_PEAK}:LRA=9:linear=true",
            "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le",
            str(dst_wav),
        ],
        check=True,
    )
    return dst_wav


def mix_episode_audio(
    episode: dict[str, Any],
    timeline: dict[str, Any],
    work_dir: str | Path,
    sfx_library_dir: str | Path | None = None,
    voice_sfx_path: str | Path | None = None,
) -> dict[str, Any]:
    """Mix mastered voice, ducked music, and synced SFX into final EBU R128 WAV (+ voice+SFX stem)."""
    out_dir = Path(work_dir)
    sfx_dir = Path(sfx_library_dir) if sfx_library_dir else out_dir.parent / "sfx_cache"
    sfx_paths = ensure_sfx_library(sfx_dir)

    raw_voice = Path(timeline["narration_wav"])
    mastered_voice_wav = _master_voice(raw_voice, out_dir / "voice_mastered.wav")
    voice = _read_wav_stereo(mastered_voice_wav)
    total_samples = voice.shape[0]

    # Build music + sidechain ducking
    music = _build_music_track(episode, timeline, out_dir, total_samples)
    music_ducked = _sidechain_duck(music, voice, depth=0.48)

    # Layer SFX events synced to scene progress
    sfx_bed = np.zeros((total_samples, 2), dtype=np.float64)
    placed_sfx: list[dict[str, Any]] = []
    for scene, st in zip(episode["scenes"], timeline["scene_timings"]):
        for ev in scene.get("sfx", []):
            name = ev["name"]
            at_frac = float(ev.get("at", 0.0))
            gain_db = float(ev.get("gain_db", -5.0))
            t_sec = st["start"] + at_frac * max(st["speech_end"] - st["start"], 0.1)
            wav_p = sfx_paths[name]
            clip = _read_wav_stereo(wav_p) * _db_to_lin(gain_db)
            s_idx = int(t_sec * SAMPLE_RATE)
            e_idx = min(total_samples, s_idx + clip.shape[0])
            if e_idx > s_idx >= 0:
                sfx_bed[s_idx:e_idx] += clip[: e_idx - s_idx]
                placed_sfx.append({"name": name, "time": round(t_sec, 3), "gain_db": gain_db})

    premix = voice + music_ducked + sfx_bed
    premix_wav = _write_wav_stereo(out_dir / "mix_pre.wav", premix)
    final_wav = _loudnorm(premix_wav, out_dir / "audio_master.wav")

    # Export voice + SFX stem (NO music) for YouTube Shorts "Add Sound" picker!
    stem_target = Path(voice_sfx_path) if voice_sfx_path else out_dir.parent / f"{episode['id']}_voice_sfx.wav"
    voice_sfx_pre = _write_wav_stereo(out_dir / "voice_sfx_pre.wav", voice + sfx_bed)
    voice_sfx_out = _loudnorm(voice_sfx_pre, stem_target)

    return {
        "audio_master_wav": str(final_wav),
        "voice_mastered_wav": str(mastered_voice_wav),
        "voice_sfx_wav": str(voice_sfx_out),
        "sfx_events": placed_sfx,
        "target_lufs": TARGET_LUFS,
    }
