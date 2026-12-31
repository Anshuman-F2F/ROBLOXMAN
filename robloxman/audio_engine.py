"""Procedural royalty-free stereo music & viral Shorts SFX generator.

Synthesizes warm, musical WAV beds matching the exact mood of all 9 channels:
  - quirky_town     (HussHero / InThisTown / DroxRobloxs playful bounce)
  - eerie_musicbox  (ItsBaseplate / JustStudsStudios haunted celesta + sub drone)
  - sad_piano       (RoStoriez / HenreeeBlox / Wuiby soft felt piano)
  - tension_rise    (Pre-twist clockwork pulse + sub swell)

Plus 22 crisp stereo foley & viral Shorts SFX WAVs with zero copyright risk.
"""

from __future__ import annotations

import wave
from pathlib import Path

import numpy as np
from scipy import signal

SAMPLE_RATE = 44100


def _write_wav(path: Path, stereo: np.ndarray, sr: int = SAMPLE_RATE) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    if stereo.ndim == 1:
        stereo = np.stack([stereo, stereo], axis=1)
    peak = float(np.max(np.abs(stereo))) if stereo.size else 0.0
    if peak > 0.96:
        stereo = stereo * (0.94 / peak)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    return path


def _midi_to_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def _lowpass(x: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    nyq = SAMPLE_RATE * 0.5
    b, a = signal.butter(order, min(cutoff / nyq, 0.98), btype="low")
    return signal.lfilter(b, a, x)


def _highpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    nyq = SAMPLE_RATE * 0.5
    b, a = signal.butter(order, max(cutoff / nyq, 0.001), btype="high")
    return signal.lfilter(b, a, x)


def _bandpass(x: np.ndarray, low: float, high: float, order: int = 2) -> np.ndarray:
    nyq = SAMPLE_RATE * 0.5
    b, a = signal.butter(order, [max(low / nyq, 0.001), min(high / nyq, 0.98)], btype="band")
    return signal.lfilter(b, a, x)


def _simple_reverb(stereo: np.ndarray, mix: float = 0.28, decay: float = 0.42) -> np.ndarray:
    out = stereo.copy()
    delays_ms = [37, 53, 79, 113, 167, 233]
    for i, ms in enumerate(delays_ms):
        d = int(SAMPLE_RATE * ms / 1000.0)
        if d >= stereo.shape[0]:
            continue
        gain = (decay ** (i + 1)) * 0.65
        ch_swap = stereo[:, ::-1] if i % 2 else stereo
        delayed = np.zeros_like(stereo)
        delayed[d:] = ch_swap[:-d]
        out += delayed * gain
    return stereo * (1.0 - mix) + out * mix


def _place(buf: np.ndarray, sample: np.ndarray, start_s: float, gain: float = 1.0, pan: float = 0.0) -> None:
    start = int(start_s * SAMPLE_RATE)
    if start < 0:
        sample = sample[-start:]
        start = 0
    if start >= buf.shape[0] or sample.size == 0:
        return
    end = min(buf.shape[0], start + sample.shape[0])
    seg = sample[: end - start]
    l_gain = gain * np.cos((pan + 1.0) * np.pi / 4.0)
    r_gain = gain * np.sin((pan + 1.0) * np.pi / 4.0)
    buf[start:end, 0] += seg * l_gain
    buf[start:end, 1] += seg * r_gain


def _plucked_marimba(freq: float, dur: float, rng: np.random.Generator) -> np.ndarray:
    t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
    env = np.exp(-t * 9.5) * (1.0 - np.exp(-t * 420.0))
    tone = (
        np.sin(2 * np.pi * freq * t)
        + 0.28 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 22.0)
        + 0.12 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t * 32.0)
    )
    click = rng.normal(0, 0.05, size=t.shape) * np.exp(-t * 180.0)
    return _lowpass(tone * env + click, min(freq * 6.0, 7500.0))


def _felt_piano(freq: float, dur: float) -> np.ndarray:
    t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
    env = np.exp(-t * 1.9) * (1.0 - np.exp(-t * 90.0))
    detune = freq * 1.0022
    tone = (
        0.72 * np.sin(2 * np.pi * freq * t)
        + 0.24 * np.sin(2 * np.pi * detune * t)
        + 0.20 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 3.8)
        + 0.08 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 6.2)
    )
    return _lowpass(tone * env, 2400.0)


def _musicbox_note(freq: float, dur: float) -> np.ndarray:
    t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
    env = np.exp(-t * 2.6) * (1.0 - np.exp(-t * 500.0))
    det = freq * 1.0055  # eerie subtle detune
    tone = (
        0.65 * np.sin(2 * np.pi * freq * t)
        + 0.22 * np.sin(2 * np.pi * det * t)
        + 0.18 * np.sin(2 * np.pi * freq * 2.756 * t) * np.exp(-t * 12.0)
        + 0.09 * np.sin(2 * np.pi * freq * 5.404 * t) * np.exp(-t * 18.0)
    )
    return tone * env


def _pad_chord(freqs: list[float], dur: float) -> np.ndarray:
    t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
    fade_in = np.clip(t / 0.35, 0.0, 1.0)
    fade_out = np.clip((dur - t) / 0.45, 0.0, 1.0)
    env = fade_in * fade_out
    sig = np.zeros_like(t)
    for f in freqs:
        sig += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * (f * 1.003) * t)
    return _lowpass(sig / max(len(freqs), 1) * env, 1100.0)


def _generate_music_bed(style: str, duration: float, seed: int = 42) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(max(duration, 2.0) * SAMPLE_RATE)
    buf = np.zeros((n, 2), dtype=np.float64)

    if style == "quirky_town":
        bpm = 116.0
        beat = 60.0 / bpm
        # Cheerful, quirky I-V-vi-IV town loop in C major / G mixolydian feel
        chords = [
            [60, 64, 67],  # C
            [55, 59, 62],  # G
            [57, 60, 64],  # Am
            [53, 57, 60],  # F
        ]
        bass_notes = [48, 43, 45, 41]
        bar_dur = beat * 4
        bars = int(np.ceil(duration / bar_dur)) + 1
        for b in range(bars):
            idx = b % len(chords)
            ch = chords[idx]
            t0 = b * bar_dur
            # Soft warm pad
            _place(buf, _pad_chord([_midi_to_hz(m) for m in ch], bar_dur * 1.05), t0, gain=0.14, pan=0.0)
            # Bouncy upright bass on 1 and 3
            for k in (0, 2):
                bf = _midi_to_hz(bass_notes[idx])
                bt = np.arange(int(beat * 0.9 * SAMPLE_RATE)) / SAMPLE_RATE
                bs = np.sin(2 * np.pi * bf * bt) * np.exp(-bt * 5.2) * (1 - np.exp(-bt * 200))
                _place(buf, _lowpass(bs, 360), t0 + k * beat, gain=0.34, pan=0.0)
            # Playful marimba arpeggio (classic InThisTown / HussHero bounce!)
            pattern = [0, 1, 2, 1, 0, 2, 1, 2]
            for step, ci in enumerate(pattern):
                note_m = ch[ci] + (12 if step in (2, 6) else 0)
                pan = -0.35 if step % 2 == 0 else 0.35
                _place(buf, _plucked_marimba(_midi_to_hz(note_m), beat * 0.65, rng), t0 + step * (beat * 0.5), gain=0.22, pan=pan)
            # Subtle hi-hat brush tick on off-beats
            for off in (0.5, 1.5, 2.5, 3.5):
                ht = np.arange(int(0.045 * SAMPLE_RATE)) / SAMPLE_RATE
                hn = _highpass(rng.normal(0, 1, ht.shape), 6500) * np.exp(-ht * 95)
                _place(buf, hn, t0 + off * beat, gain=0.04, pan=0.25)
        buf = _simple_reverb(buf, mix=0.22, decay=0.35)

    elif style == "eerie_musicbox":
        bpm = 84.0
        beat = 60.0 / bpm
        # Haunting A minor / diminished motif (ItsBaseplate / JustStudsStudios vibe)
        melody = [
            (0.0, 76), (1.0, 72), (2.0, 75), (3.0, 71),
            (4.0, 76), (5.0, 72), (6.0, 74), (7.5, 69),
            (8.0, 72), (9.0, 68), (10.0, 71), (11.0, 64),
            (12.0, 72), (13.0, 71), (14.0, 69), (15.0, 68),
        ]
        loop_dur = 16.0 * beat
        t_all = np.arange(n) / SAMPLE_RATE
        # Deep cold drone
        drone = (
            0.55 * np.sin(2 * np.pi * _midi_to_hz(33) * t_all)
            + 0.30 * np.sin(2 * np.pi * (_midi_to_hz(33) * 1.011) * t_all)
            + 0.18 * np.sin(2 * np.pi * _midi_to_hz(40) * t_all)
        )
        swell = 0.72 + 0.28 * np.sin(2 * np.pi * 0.14 * t_all)
        drone_l = _lowpass(drone * swell, 220)
        buf[:, 0] += drone_l * 0.24
        buf[:, 1] += drone_l * 0.24

        # Subtle eerie wind hiss
        wind = _bandpass(rng.normal(0, 1, n), 240, 850) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.09 * t_all))
        buf[:, 0] += wind * 0.045
        buf[:, 1] += np.roll(wind, 800) * 0.045

        loops = int(np.ceil(duration / loop_dur)) + 1
        for lp in range(loops):
            base = lp * loop_dur
            for b_off, note_m in melody:
                pan = np.sin(b_off * 0.7) * 0.45
                _place(buf, _musicbox_note(_midi_to_hz(note_m), beat * 2.4), base + b_off * beat, gain=0.26, pan=pan)
        buf = _simple_reverb(buf, mix=0.46, decay=0.52)

    elif style == "sad_piano":
        bpm = 72.0
        beat = 60.0 / bpm
        bar_dur = beat * 4
        # Emotional vi-IV-I-V chord progression in C (A minor -> F -> C -> G)
        chords = [
            ([57, 60, 64], 45, 76),
            ([53, 57, 60], 41, 72),
            ([48, 52, 55], 36, 71),
            ([55, 59, 62], 43, 69),
        ]
        bars = int(np.ceil(duration / bar_dur)) + 1
        for b in range(bars):
            ch, bass, top = chords[b % len(chords)]
            t0 = b * bar_dur
            _place(buf, _pad_chord([_midi_to_hz(m) for m in ch], bar_dur * 1.15), t0, gain=0.14, pan=0.0)
            _place(buf, _felt_piano(_midi_to_hz(bass), bar_dur * 1.1), t0, gain=0.26, pan=-0.12)
            for k, m in enumerate(ch):
                _place(buf, _felt_piano(_midi_to_hz(m), bar_dur * 0.9), t0 + k * (beat * 0.5), gain=0.18, pan=-0.2 + 0.2 * k)
            _place(buf, _felt_piano(_midi_to_hz(top), beat * 2.6), t0 + beat * 1.5, gain=0.20, pan=0.22)
            _place(buf, _felt_piano(_midi_to_hz(top - 2), beat * 2.2), t0 + beat * 3.0, gain=0.17, pan=0.12)
        buf = _simple_reverb(buf, mix=0.42, decay=0.48)

    elif style == "tension_rise":
        bpm = 128.0
        beat = 60.0 / bpm
        t_all = np.arange(n) / SAMPLE_RATE
        # Rising low bass pulse + clockwork tick
        prog = np.clip(t_all / max(duration, 1.0), 0.0, 1.0)
        freq_sweep = 48.0 + prog * 36.0
        drone = np.sin(2 * np.pi * np.cumsum(freq_sweep) / SAMPLE_RATE) * (0.20 + 0.25 * prog)
        buf[:, 0] += _lowpass(drone, 280)
        buf[:, 1] += _lowpass(drone, 280)
        steps = int(np.ceil(duration / (beat * 0.5))) + 1
        for s in range(steps):
            t0 = s * beat * 0.5
            env_t = np.arange(int(0.055 * SAMPLE_RATE)) / SAMPLE_RATE
            tick = _bandpass(rng.normal(0, 1, env_t.shape), 2200, 5400) * np.exp(-env_t * 110)
            g = 0.08 + 0.07 * (s % 2 == 0)
            _place(buf, tick, t0, gain=g, pan=-0.3 if s % 2 else 0.3)
            if s % 2 == 0:
                pt = np.arange(int(0.18 * SAMPLE_RATE)) / SAMPLE_RATE
                kick = np.sin(2 * np.pi * (95 * np.exp(-pt * 18) + 42) * pt) * np.exp(-pt * 16)
                _place(buf, kick, t0, gain=0.22 + 0.12 * min(t0 / max(duration, 1.0), 1.0), pan=0.0)
        buf = _simple_reverb(buf, mix=0.25, decay=0.35)

    elif style == "tekk_boss_slowed":
        # Slowed-reverb aggressive Brazilian phonk / tekk funk (~110 BPM)
        # Heavy distorted 808 glide kicks + hypnotic metallic cowbell/tekk riff + dark atmosphere
        bpm = 110.0
        beat = 60.0 / bpm
        bar_dur = beat * 4.0
        t_all = np.arange(n) / SAMPLE_RATE

        # Dark crunchy low-pass atmospheric bed (D minor / Phrygian drone)
        d_f = _midi_to_hz(38)  # D2
        eb_f = _midi_to_hz(39)  # Eb2
        atm = (
            0.55 * np.sin(2 * np.pi * d_f * t_all)
            + 0.25 * np.sin(2 * np.pi * (d_f * 1.498) * t_all)
            + 0.14 * np.sin(2 * np.pi * eb_f * t_all) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t_all))
        )
        atm_l = _lowpass(np.tanh(atm * 1.8), 260.0)
        buf[:, 0] += atm_l * 0.18
        buf[:, 1] += np.roll(atm_l, 220) * 0.18

        def cowbell_hit(midi_note: float, dur_s: float) -> np.ndarray:
            f0 = _midi_to_hz(midi_note)
            ct = np.arange(int(dur_s * SAMPLE_RATE)) / SAMPLE_RATE
            # Classic dual-square metallic phonk cowbell (approx 1:1.48 ratio)
            s1 = signal.square(2 * np.pi * f0 * ct)
            s2 = signal.square(2 * np.pi * (f0 * 1.483) * ct)
            env = np.exp(-ct * 11.5) * (1.0 - np.exp(-ct * 700.0))
            cb = _bandpass((s1 * 0.62 + s2 * 0.52) * env, 480.0, 4200.0, order=3)
            return np.tanh(cb * 2.1)

        def kick_808(dur_s: float, base_hz: float, glide_hz: float | None = None) -> np.ndarray:
            kt = np.arange(int(dur_s * SAMPLE_RATE)) / SAMPLE_RATE
            if glide_hz is None:
                freq = 158.0 * np.exp(-kt * 21.0) + base_hz
            else:
                g_prog = np.clip(kt / max(dur_s * 0.65, 0.08), 0.0, 1.0)
                freq = 158.0 * np.exp(-kt * 22.0) + base_hz + (glide_hz - base_hz) * (g_prog ** 1.6)
            sub = np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE)
            env = np.exp(-kt * 4.2) * (1.0 - np.exp(-kt * 650.0))
            click = _bandpass(rng.normal(0, 0.35, kt.shape), 180.0, 1600.0) * np.exp(-kt * 75.0)
            return np.tanh((sub * env + click * 0.45) * 3.1)

        # Hypnotic dark Phrygian cowbell motif (D5-based steps in half-beats)
        riff_steps = [
            (0.0, 74), (0.5, 74), (1.0, 75), (1.5, 74),
            (2.0, 70), (2.5, 74), (3.0, 73), (3.5, 70),
            (4.0, 74), (4.5, 77), (5.0, 75), (5.5, 74),
            (6.0, 73), (6.5, 74), (7.0, 69), (7.5, 70),
        ]
        # Distorted 808 pattern per 2-bar phrase
        kicks = [
            (0.0, 41.2, None), (1.5, 41.2, 46.2), (2.5, 38.9, None),
            (4.0, 41.2, None), (5.5, 43.65, 38.9), (6.5, 38.9, 36.7), (7.25, 41.2, None),
        ]
        phrase_dur = bar_dur * 2.0
        phrases = int(np.ceil(duration / phrase_dur)) + 1
        for ph in range(phrases):
            t0 = ph * phrase_dur
            # 808 kicks
            for off_b, b_hz, g_hz in kicks:
                _place(buf, kick_808(beat * 1.15, b_hz, g_hz), t0 + off_b * beat, gain=0.62, pan=0.0)
            # Cowbell riff (alternating stereo edge for hypnotic width)
            for idx_r, (off_b, m_note) in enumerate(riff_steps):
                pan = -0.28 if idx_r % 2 == 0 else 0.28
                _place(buf, cowbell_hit(m_note, beat * 0.46), t0 + off_b * beat, gain=0.29, pan=pan)
            # Crisp tekk clap/snare on beats 2, 4, 6, 8
            for sn_b in (1.0, 3.0, 5.0, 7.0):
                st = np.arange(int(0.16 * SAMPLE_RATE)) / SAMPLE_RATE
                clap = _bandpass(rng.normal(0, 1, st.shape), 1100.0, 4800.0) * np.exp(-st * 28.0)
                body = np.sin(2 * np.pi * 195.0 * st) * np.exp(-st * 34.0) * 0.5
                _place(buf, np.tanh((clap + body) * 1.6), t0 + sn_b * beat, gain=0.26, pan=0.04)
            # Rolling 16th phonk hi-hat groove
            for step in range(32):
                ht = np.arange(int(0.038 * SAMPLE_RATE)) / SAMPLE_RATE
                hh = _highpass(rng.normal(0, 1, ht.shape), 7200.0) * np.exp(-ht * 110.0)
                hg = 0.085 if step % 2 == 0 else 0.042
                if step in (14, 15, 30, 31):
                    hg *= 1.35  # subtle roll accent
                _place(buf, hh, t0 + step * (beat * 0.25), gain=hg, pan=-0.22 if step % 2 else 0.22)

        # Dark slowed reverb tail + subtle warmth
        buf = _simple_reverb(buf, mix=0.38, decay=0.46)
        buf = np.tanh(buf * 1.25)

    elif style == "paradise_fun":
        # Bright, joyful, sunny fantasy paradise groove (124 BPM, F major / Lydian sparkle!)
        bpm = 124.0
        beat = 60.0 / bpm
        chords = [
            [65, 69, 72],  # F
            [60, 64, 67],  # C
            [62, 65, 69],  # Dm
            [58, 62, 65],  # Bb
        ]
        bass_notes = [41, 48, 50, 46]
        bar_dur = beat * 4.0
        bars = int(np.ceil(duration / bar_dur)) + 1
        for b in range(bars):
            idx = b % len(chords)
            ch = chords[idx]
            t0 = b * bar_dur
            _place(buf, _pad_chord([_midi_to_hz(m) for m in ch], bar_dur * 1.08), t0, gain=0.18, pan=0.0)
            for k in (0, 2):
                bf = _midi_to_hz(bass_notes[idx])
                bt = np.arange(int(beat * 0.85 * SAMPLE_RATE)) / SAMPLE_RATE
                bs = np.sin(2 * np.pi * bf * bt) * np.exp(-bt * 4.5) * (1 - np.exp(-bt * 240))
                _place(buf, _lowpass(bs, 420), t0 + k * beat, gain=0.34, pan=0.0)
            # Sparkling upbeat marimba + chime arpeggio
            arp = [0, 1, 2, 1, 2, 0, 2, 1]
            for step, ci in enumerate(arp):
                m_note = ch[ci] + (12 if step in (2, 4, 6) else 0)
                pan = -0.35 if step % 2 == 0 else 0.35
                _place(buf, _plucked_marimba(_midi_to_hz(m_note), beat * 0.58, rng), t0 + step * (beat * 0.5), gain=0.26, pan=pan)
            # Crisp shaker/clap feel
            for k in (1, 3):
                ct = np.arange(int(0.08 * SAMPLE_RATE)) / SAMPLE_RATE
                clap = _bandpass(rng.normal(0, 1, ct.shape), 1500, 6200) * np.exp(-ct * 55)
                _place(buf, clap, t0 + k * beat, gain=0.10, pan=0.0)
            for off in (0.5, 1.5, 2.5, 3.5):
                ht = np.arange(int(0.04 * SAMPLE_RATE)) / SAMPLE_RATE
                hn = _highpass(rng.normal(0, 1, ht.shape), 7000) * np.exp(-ht * 105)
                _place(buf, hn, t0 + off * beat, gain=0.055, pan=0.3)
        buf = _simple_reverb(buf, mix=0.26, decay=0.38)

    elif style == "storybook_mystery":
        # Cozy yet eerie storybook waltz/mystery bed (@Kipstoriess tone: ~96 BPM)
        # Soft plucked pizzicato bass + gentle celesta/music-box motif + warm low pad
        bpm = 96.0
        beat = 60.0 / bpm
        bar_dur = beat * 4.0
        # D minor -> Bb -> Gm -> A7 storybook mystery loop
        chords = [
            ([50, 53, 57], 38, [74, 77, 76, 72]),
            ([46, 50, 53], 34, [70, 74, 72, 69]),
            ([43, 46, 50], 31, [67, 70, 69, 65]),
            ([45, 49, 52], 33, [69, 73, 72, 70]),
        ]
        bars = int(np.ceil(duration / bar_dur)) + 1
        for b in range(bars):
            ch, bass_m, top_line = chords[b % len(chords)]
            t0 = b * bar_dur
            # Warm dark-velvet low pad
            _place(buf, _pad_chord([_midi_to_hz(m) for m in ch], bar_dur * 1.12), t0, gain=0.14, pan=0.0)
            # Soft tip-toe pizzicato bass on 1 & 3
            for k in (0, 2):
                bf = _midi_to_hz(bass_m + (7 if k == 2 else 0))
                bt = np.arange(int(beat * 0.72 * SAMPLE_RATE)) / SAMPLE_RATE
                pizz = (
                    np.sin(2 * np.pi * bf * bt) * np.exp(-bt * 6.8)
                    + 0.35 * np.sin(2 * np.pi * bf * 2.0 * bt) * np.exp(-bt * 12.0)
                ) * (1.0 - np.exp(-bt * 280.0))
                _place(buf, _lowpass(pizz, 480.0), t0 + k * beat, gain=0.28, pan=-0.06)
            # Delicate celesta/marimba storytelling motif
            for step, m_note in enumerate(top_line):
                pan = -0.32 if step % 2 == 0 else 0.32
                _place(buf, _musicbox_note(_midi_to_hz(m_note), beat * 1.45), t0 + step * beat, gain=0.19, pan=pan)
                # Subtle off-beat marimba sparkle
                if step in (1, 3):
                    _place(buf, _plucked_marimba(_midi_to_hz(ch[step % 3] + 12), beat * 0.55, rng), t0 + (step + 0.5) * beat, gain=0.12, pan=-pan)
        buf = _simple_reverb(buf, mix=0.38, decay=0.45)

    # Gentle master fade in/out to avoid clicks
    fade_in = min(int(0.2 * SAMPLE_RATE), n // 4)
    fade_out = min(int(0.5 * SAMPLE_RATE), n // 4)
    if fade_in > 0:
        buf[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    if fade_out > 0:
        buf[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]

    # Normalize music bed RMS gently to ~-18 dBFS raw (mix.py dials final ducked gain)
    rms = float(np.sqrt(np.mean(buf ** 2))) + 1e-8
    buf = buf * (0.12 / rms)
    return np.clip(buf, -0.95, 0.95)


def generate_music(style: str, duration: float, out_path: str | Path) -> Path:
    """Render a stereo WAV music bed of the requested style and duration."""
    out = Path(out_path)
    if style == "none":
        silence = np.zeros((int(max(duration, 1.0) * SAMPLE_RATE), 2), dtype=np.float64)
        return _write_wav(out, silence)
    audio = _generate_music_bed(style, duration)
    return _write_wav(out, audio)


def _synth_sfx(name: str, seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)

    if name == "whoosh":
        dur = 0.34
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        noise = rng.normal(0, 1, t.shape)
        env = np.sin(np.pi * t / dur) ** 1.6
        lo = _bandpass(noise, 260, 1200)
        hi = _bandpass(noise, 1100, 3800)
        sweep = t / dur
        return (lo * (1 - sweep) + hi * sweep) * env * 0.85

    if name == "whoosh_deep":
        dur = 0.55
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        noise = _bandpass(rng.normal(0, 1, t.shape), 90, 620)
        env = np.sin(np.pi * t / dur) ** 1.3
        sub = np.sin(2 * np.pi * (95 - 50 * t / dur) * t) * env * 0.45
        return (noise * env * 0.7 + sub) * 0.85

    if name == "pop":
        dur = 0.14
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        freq = 320.0 + 980.0 * np.exp(-t * 36.0)
        return np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE) * np.exp(-t * 28.0) * 0.9

    if name == "vine_boom":
        dur = 1.25
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        freq = 125.0 * np.exp(-t * 6.5) + 34.0
        sig = np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE) * np.exp(-t * 2.7)
        sig = np.tanh(sig * 2.4)  # punchy warm saturation
        punch = _lowpass(rng.normal(0, 0.25, t.shape), 220) * np.exp(-t * 32.0)
        return (sig * 0.92 + punch) * (1.0 - np.exp(-t * 350.0))

    if name == "bass_hit":
        dur = 0.9
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        freq = 160.0 * np.exp(-t * 10.0) + 42.0
        sig = np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE) * 1.9) * np.exp(-t * 3.8)
        return sig * 0.9

    if name == "ding":
        dur = 0.75
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        sig = (
            np.sin(2 * np.pi * 1318.5 * t)
            + 0.45 * np.sin(2 * np.pi * 2637.0 * t) * np.exp(-t * 8)
            + 0.18 * np.sin(2 * np.pi * 3955.5 * t) * np.exp(-t * 14)
        )
        return sig * np.exp(-t * 4.5) * 0.75

    if name == "coin":
        dur = 0.42
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        s1 = np.sin(2 * np.pi * 987.77 * t) * (t < 0.08) * np.exp(-t * 12)
        t2 = np.maximum(t - 0.08, 0.0)
        s2 = np.sin(2 * np.pi * 1318.5 * t2) * (t >= 0.08) * np.exp(-t2 * 7.5)
        return (s1 + s2) * 0.75

    if name == "bounce":
        dur = 0.24
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        freq = 195.0 * np.exp(-t * 14.0) + 68.0
        thud = np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE) * np.exp(-t * 16.0)
        slap = _bandpass(rng.normal(0, 0.3, t.shape), 300, 1400) * np.exp(-t * 55.0)
        return (thud * 0.85 + slap) * 0.9

    if name == "rim_clank":
        dur = 0.36
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        sig = (
            np.sin(2 * np.pi * 412 * t)
            + 0.65 * np.sin(2 * np.pi * 689 * t)
            + 0.45 * np.sin(2 * np.pi * 1124 * t)
            + 0.35 * np.sin(2 * np.pi * 1840 * t)
        ) * np.exp(-t * 14.0)
        hit = _bandpass(rng.normal(0, 0.4, t.shape), 600, 4200) * np.exp(-t * 65.0)
        return (sig * 0.55 + hit) * 0.85

    if name == "swish":
        dur = 0.32
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        noise = _bandpass(rng.normal(0, 1, t.shape), 1800, 7200)
        env = np.sin(np.pi * t / dur) ** 2.2
        return noise * env * 0.8

    if name == "footstep":
        dur = 0.13
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        thud = np.sin(2 * np.pi * 105 * t) * np.exp(-t * 36.0)
        scuff = _bandpass(rng.normal(0, 0.35, t.shape), 400, 2200) * np.exp(-t * 48.0)
        return (thud * 0.7 + scuff) * 0.75

    if name == "door_creak":
        dur = 0.95
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        mod = 145.0 + 48.0 * np.sin(2 * np.pi * 2.1 * t) + 12.0 * np.sin(2 * np.pi * 19.0 * t)
        raw = signal.sawtooth(2 * np.pi * np.cumsum(mod) / SAMPLE_RATE)
        creak = _bandpass(raw, 280, 1650)
        env = np.sin(np.pi * t / dur) ** 0.7
        return creak * env * 0.65

    if name == "door_slam":
        dur = 0.65
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        boom = np.sin(2 * np.pi * (110 * np.exp(-t * 14) + 38) * t) * np.exp(-t * 6.5)
        crash = _lowpass(rng.normal(0, 0.8, t.shape), 1200) * np.exp(-t * 22.0)
        return np.tanh((boom * 0.9 + crash * 0.8) * 1.4) * 0.88

    if name == "knock":
        dur = 0.65
        buf = np.zeros(int(dur * SAMPLE_RATE))
        for off in (0.0, 0.19, 0.38):
            s = int(off * SAMPLE_RATE)
            t = np.arange(int(0.11 * SAMPLE_RATE)) / SAMPLE_RATE
            k = (
                np.sin(2 * np.pi * (180 * np.exp(-t * 24) + 88) * t) * np.exp(-t * 28.0)
                + _bandpass(rng.normal(0, 0.3, t.shape), 400, 1800) * np.exp(-t * 70.0)
            )
            buf[s : s + k.size] += k
        return buf * 0.9

    if name == "heartbeat":
        dur = 0.85
        buf = np.zeros(int(dur * SAMPLE_RATE))
        for off, pitch, g in ((0.0, 58.0, 0.95), (0.24, 50.0, 0.72)):
            s = int(off * SAMPLE_RATE)
            t = np.arange(int(0.24 * SAMPLE_RATE)) / SAMPLE_RATE
            b = np.sin(2 * np.pi * (pitch * np.exp(-t * 8) + 32) * t) * np.exp(-t * 12.0)
            buf[s : s + b.size] += b * g
        return _lowpass(buf, 160) * 1.1

    if name == "riser":
        dur = 1.6
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        prog = (t / dur) ** 2.2
        freq = 120.0 + prog * 880.0
        tone = np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE) * prog
        noise = _bandpass(rng.normal(0, 0.5, t.shape), 400, 5200) * prog
        return (tone * 0.55 + noise * 0.55) * 0.8

    if name == "glitch":
        dur = 0.38
        n = int(dur * SAMPLE_RATE)
        out = np.zeros(n)
        pos = 0
        while pos < n:
            seg = min(int(rng.integers(350, 2400)), n - pos)
            if rng.random() < 0.55:
                f = float(rng.choice([220, 440, 880, 1320, 2110, 620]))
                t = np.arange(seg) / SAMPLE_RATE
                out[pos : pos + seg] = np.sign(np.sin(2 * np.pi * f * t)) * 0.45
            else:
                out[pos : pos + seg] = rng.normal(0, 0.5, seg)
            pos += seg
        return out * 0.7

    if name == "sparkle":
        dur = 0.8
        buf = np.zeros(int(dur * SAMPLE_RATE))
        for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0, 2637.0]):
            s = int(i * 0.065 * SAMPLE_RATE)
            t = np.arange(int(0.42 * SAMPLE_RATE)) / SAMPLE_RATE
            seg = np.sin(2 * np.pi * f * t) * np.exp(-t * 6.5) * 0.42
            end = min(buf.size, s + seg.size)
            buf[s:end] += seg[: end - s]
        return buf * 0.85

    if name == "crowd_cheer":
        dur = 1.4
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
        noise = rng.normal(0, 1, t.shape)
        cheer = (
            _bandpass(noise, 320, 1100) * 0.65
            + _bandpass(noise, 1100, 3200) * 0.45
        )
        mod = 0.78 + 0.22 * np.sin(2 * np.pi * 6.5 * t)
        return cheer * env * mod * 0.8

    if name == "gasp":
        dur = 0.36
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        noise = _bandpass(rng.normal(0, 1, t.shape), 600, 2800)
        env = (np.clip(t / 0.08, 0, 1) * np.exp(-np.maximum(t - 0.08, 0) * 9.0))
        return noise * env * 0.8

    if name == "phone_buzz":
        dur = 0.58
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        pulse = ((t < 0.22) | ((t >= 0.30) & (t < 0.52))).astype(np.float64)
        tone = np.sin(2 * np.pi * 165.0 * t) + 0.5 * np.sin(2 * np.pi * 330.0 * t)
        chime = np.sin(2 * np.pi * 1175.0 * t) * np.exp(-t * 14.0) * 0.55
        return (tone * pulse * 0.55 + chime) * 0.85

    if name == "tick":
        dur = 0.08
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        return _bandpass(rng.normal(0, 1, t.shape), 1800, 5600) * np.exp(-t * 95.0) * 0.85

    if name == "chain_drag":
        # Heavy metallic rattling chains scraping rapidly across school tiles
        dur = 1.35
        n = int(dur * SAMPLE_RATE)
        buf = np.zeros(n)
        t = np.arange(n) / SAMPLE_RATE
        # Continuous gritty scrape bed
        scrape = _bandpass(rng.normal(0, 1, n), 1200, 4800) * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 11.5 * t)))
        env = np.clip(t / 0.08, 0, 1) * np.exp(-np.maximum(t - 0.18, 0) * 1.45)
        buf += scrape * env * 0.42
        # Irregular metallic link clinks
        t_pos = 0.02
        while t_pos < dur - 0.1:
            s = int(t_pos * SAMPLE_RATE)
            ct = np.arange(int(0.085 * SAMPLE_RATE)) / SAMPLE_RATE
            f1 = float(rng.uniform(1650, 2950))
            f2 = f1 * float(rng.uniform(1.42, 1.88))
            clink = (
                np.sin(2 * np.pi * f1 * ct)
                + 0.65 * np.sin(2 * np.pi * f2 * ct)
                + 0.35 * np.sin(2 * np.pi * (f1 * 2.71) * ct)
            ) * np.exp(-ct * 44.0)
            end = min(n, s + clink.size)
            buf[s:end] += clink[: end - s] * float(rng.uniform(0.28, 0.58)) * (1.0 - 0.55 * (t_pos / dur))
            t_pos += float(rng.uniform(0.045, 0.115))
        return np.tanh(buf * 1.35) * 0.88

    if name == "tray_clatter":
        # Sharp aluminum lunch tray drop & rattling bounce on hard tile floor
        dur = 0.82
        n = int(dur * SAMPLE_RATE)
        buf = np.zeros(n)
        impacts = [(0.0, 1.0, 0.28), (0.14, 0.58, 0.20), (0.25, 0.34, 0.15), (0.34, 0.20, 0.12), (0.43, 0.12, 0.10)]
        for off, g, d_s in impacts:
            s = int(off * SAMPLE_RATE)
            it = np.arange(int(d_s * SAMPLE_RATE)) / SAMPLE_RATE
            # Bright metallic aluminum ring modes
            clang = (
                0.55 * np.sin(2 * np.pi * 880 * it)
                + 0.48 * np.sin(2 * np.pi * 1640 * it)
                + 0.40 * np.sin(2 * np.pi * 2490 * it)
                + 0.28 * np.sin(2 * np.pi * 3820 * it)
            ) * np.exp(-it * 19.0)
            slap = _bandpass(rng.normal(0, 0.85, it.shape), 1400, 7600) * np.exp(-it * 58.0)
            seg = (clang * 0.72 + slap * 0.65) * g
            end = min(n, s + seg.size)
            buf[s:end] += seg[: end - s]
        return np.tanh(buf * 1.3) * 0.90

    if name == "bell_freeze":
        # Classic electric school bell ring that warps/pitch-bends down into eerie silence!
        dur = 1.45
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        # Bright steady speed for first 0.28s, then dramatic slow-motion tape-stop pitch drop
        dt = np.maximum(t - 0.28, 0.0)
        speed = np.where(t < 0.28, 1.0, np.maximum(0.0, 1.0 - (dt / 1.05) ** 1.35))
        phase = np.cumsum(speed) / SAMPLE_RATE
        # Rapid clapper modulation slowing down too
        clapper = 0.55 + 0.45 * np.sin(2 * np.pi * 22.0 * phase)
        ring = (
            0.52 * np.sin(2 * np.pi * 1960.0 * phase)
            + 0.36 * np.sin(2 * np.pi * 2945.0 * phase)
            + 0.24 * np.sin(2 * np.pi * 4120.0 * phase)
            + 0.16 * np.sin(2 * np.pi * 5380.0 * phase)
        ) * clapper
        env = np.clip(t / 0.015, 0, 1) * np.where(t < 0.28, 1.0, np.exp(-(t - 0.28) * 2.8))
        return np.tanh(ring * env * 1.3) * 0.85

    if name == "whistle":
        # Crisp metallic gym-coach pea whistle blast (~2850 Hz trill)
        dur = 0.72
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        trill = 1.0 + 0.045 * np.sin(2 * np.pi * 36.0 * t)
        amp_trill = 0.72 + 0.28 * np.sin(2 * np.pi * 34.0 * t)
        freq = 2860.0 * trill
        tone = (
            0.78 * np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE)
            + 0.22 * np.sin(2 * np.pi * np.cumsum(freq * 1.995) / SAMPLE_RATE)
        )
        breath = _bandpass(rng.normal(0, 0.35, t.shape), 2200, 6200) * 0.45
        env = np.clip(t / 0.025, 0, 1) * np.clip((dur - t) / 0.075, 0, 1)
        return np.tanh((tone * amp_trill + breath) * env * 1.35) * 0.82

    if name == "gulp":
        dur = 0.42
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        f1 = 220.0 + 360.0 * np.exp(-((t - 0.12) ** 2) / 0.008)
        f2 = 160.0 + 280.0 * np.exp(-((t - 0.28) ** 2) / 0.006)
        g1 = np.sin(2 * np.pi * np.cumsum(f1) / SAMPLE_RATE) * np.exp(-((t - 0.11) ** 2) / 0.006)
        g2 = np.sin(2 * np.pi * np.cumsum(f2) / SAMPLE_RATE) * np.exp(-((t - 0.27) ** 2) / 0.005)
        return np.tanh((g1 * 0.9 + g2 * 0.7) * 1.2) * 0.88

    if name == "splash":
        dur = 0.56
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        noise = rng.normal(0, 1, t.shape)
        sp = _bandpass(noise, 700, 4800) * (np.clip(t / 0.02, 0, 1) * np.exp(-t * 6.5))
        clink = (np.sin(2 * np.pi * 1950 * t) + 0.5 * np.sin(2 * np.pi * 2880 * t)) * np.exp(-t * 24.0) * 0.35
        return np.tanh((sp * 0.95 + clink) * 1.15) * 0.86

    if name == "boing":
        dur = 0.46
        t = np.arange(int(dur * SAMPLE_RATE)) / SAMPLE_RATE
        freq = 210.0 + 240.0 * np.sin(2 * np.pi * 8.5 * t) * np.exp(-t * 3.8) + 90.0 * (t / dur)
        return np.sin(2 * np.pi * np.cumsum(freq) / SAMPLE_RATE) * np.exp(-t * 4.5) * 0.85

    if name == "books_drop":
        dur = 0.60
        n = int(dur * SAMPLE_RATE)
        buf = np.zeros(n)
        for off, g, pitch in ((0.0, 1.0, 118.0), (0.10, 0.72, 145.0), (0.19, 0.55, 162.0), (0.29, 0.38, 185.0)):
            s = int(off * SAMPLE_RATE)
            it = np.arange(int(0.18 * SAMPLE_RATE)) / SAMPLE_RATE
            thud = np.sin(2 * np.pi * (pitch * np.exp(-it * 18) + 52) * it) * np.exp(-it * 22.0)
            slap = _bandpass(rng.normal(0, 0.6, it.shape), 600, 3200) * np.exp(-it * 48.0)
            seg = (thud * 0.85 + slap * 0.55) * g
            end = min(n, s + seg.size)
            buf[s:end] += seg[: end - s]
        return np.tanh(buf * 1.2) * 0.88

    if name == "pot_break":
        dur = 0.55
        n = int(dur * SAMPLE_RATE)
        t = np.arange(n) / SAMPLE_RATE
        crash = _bandpass(rng.normal(0, 1, n), 1400, 7200) * np.exp(-t * 14.0)
        buf = crash * 0.75
        for off, f in ((0.0, 2120), (0.04, 2890), (0.09, 1740), (0.16, 3310), (0.22, 2410)):
            s = int(off * SAMPLE_RATE)
            st = np.arange(int(0.12 * SAMPLE_RATE)) / SAMPLE_RATE
            shard = np.sin(2 * np.pi * f * st) * np.exp(-st * 42.0) * 0.42
            end = min(n, s + shard.size)
            buf[s:end] += shard[: end - s]
        return np.tanh(buf * 1.25) * 0.88

    raise ValueError(f"Unknown SFX: {name}")


def ensure_sfx_library(sfx_dir: str | Path) -> dict[str, Path]:
    """Generate the full procedural SFX library if not already present."""
    from .presets import AVAILABLE_SFX

    out_dir = Path(sfx_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    paths: dict[str, Path] = {}
    for idx, name in enumerate(AVAILABLE_SFX):
        wav_path = out_dir / f"{name}.wav"
        if not wav_path.exists():
            mono = _synth_sfx(name, seed=100 + idx)
            # Subtle stereo width on tonal/noise SFX
            if name in ("whoosh", "whoosh_deep", "crowd_cheer", "sparkle", "chain_drag", "bell_freeze", "whistle"):
                shifted = np.roll(mono, 18)
                stereo = np.stack([mono, shifted], axis=1)
            else:
                stereo = np.stack([mono, mono], axis=1)
            _write_wav(wav_path, stereo)
        paths[name] = wav_path
    return paths
