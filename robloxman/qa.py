"""Automated quality gate checking episodes against measured viral Roblox Shorts rules."""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path
from typing import Any

from .presets import CHANNEL_STYLES, VIDEO_HEIGHT, VIDEO_WIDTH, VOICE_PRESETS


def _measure_lufs(media_path: Path) -> float | None:
    cmd = [
        "ffmpeg", "-hide_banner", "-nostats",
        "-i", str(media_path),
        "-af", "ebur128=framelog=quiet",
        "-f", "null", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    m = re.search(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", res.stderr)
    return float(m.group(1)) if m else None


def _probe_video(video_path: Path) -> dict[str, Any]:
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height,codec_name,pix_fmt,r_frame_rate,duration",
        "-of", "json",
        str(video_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    info = json.loads(res.stdout)
    streams = info.get("streams", [])
    return streams[0] if streams else {}


def run_qa(
    episode: dict[str, Any],
    timeline: dict[str, Any],
    video_path: str | Path | None = None,
    report_path: str | Path | None = None,
    console_errors: list[str] | None = None,
    nomusic_video_path: str | Path | None = None,
) -> dict[str, Any]:
    """Run viral-baseline checks on pacing, hook, cast, audio loudness, and video output."""
    checks: list[dict[str, Any]] = []

    def add(name: str, passed: bool, value: Any, target: str, severity: str = "warn") -> None:
        checks.append({
            "check": name,
            "status": "PASS" if passed else severity.upper(),
            "value": value,
            "target": target,
        })

    # 1. Hook rule check
    first_scene = episode["scenes"][0]
    has_hero_in_hook = len(first_scene.get("actors", [])) >= 1
    add("hook_hero_present", has_hero_in_hook, len(first_scene.get("actors", [])), ">= 1 character on frame 0", "fail")

    first_text = first_scene["text"].strip().lower()
    hook_style_ok = any(k in first_text for k in ("in this town", "in this city", "in this world", "nobody", "every ", "my "))
    add("hook_rule_framing", hook_style_ok, first_scene["text"][:48], "Opens with town/city rule or immediate hook")

    # 2. Shot pacing & cuts
    durs = [float(st["duration"]) for st in timeline.get("scene_timings", [])]
    if durs:
        avg_shot = round(sum(durs) / len(durs), 2)
        max_shot = round(max(durs), 2)
        add("shot_avg_length", 1.2 <= avg_shot <= 3.8, avg_shot, "1.2 - 3.8s median/avg shot length")
        add("shot_max_length", max_shot <= 6.5, max_shot, "<= 6.5s max scene length")

    # 3. Same-location continuity (viral hits revisit 2-4 sets, 45-85% continuity)
    sets = [sc["set"] for sc in episode["scenes"]]
    if len(sets) > 1:
        same_ratio = sum(1 for i in range(1, len(sets)) if sets[i] == sets[i - 1]) / (len(sets) - 1)
        unique_sets = len(set(sets))
        add("set_continuity", unique_sets <= 5, f"{unique_sets} sets ({same_ratio:.0%} contiguous)", "<= 5 reusable sets")

    # 4. Narrator WPM & silence gap check
    words = timeline.get("words", [])
    total_dur = max(float(timeline.get("duration", 0.0)), 0.1)
    wps = round(len(words) / total_dur, 2)
    vp = VOICE_PRESETS[episode["voice"]]
    lo, hi = vp["target_wps"]
    add("narrator_wps", lo - 0.5 <= wps <= hi + 0.6, wps, f"{lo} - {hi} words/sec")

    max_gap = 0.0
    for i in range(len(words) - 1):
        max_gap = max(max_gap, float(words[i + 1]["start"]) - float(words[i]["end"]))
    add("max_pause_gap", max_gap <= 0.85, round(max_gap, 2), "<= 0.85s")

    # 5. SFX density
    total_sfx = sum(len(sc.get("sfx", [])) for sc in episode["scenes"])
    add("sfx_events", total_sfx >= max(len(episode["scenes"]) // 2, 1), total_sfx, "SFX synced on key beats")

    # 6. Video & loudness check if rendered
    if video_path and Path(video_path).exists():
        vp_path = Path(video_path)
        meta = _probe_video(vp_path)
        w, h = int(meta.get("width", 0)), int(meta.get("height", 0))
        exp_w = int(episode.get("width", VIDEO_WIDTH))
        exp_h = int(episode.get("height", VIDEO_HEIGHT))
        add("video_resolution", w == exp_w and h == exp_h, f"{w}x{h}", f"{exp_w}x{exp_h}", "fail")
        add("video_codec", meta.get("codec_name") == "h264" and meta.get("pix_fmt") == "yuv420p", f"{meta.get('codec_name')}/{meta.get('pix_fmt')}", "h264/yuv420p", "fail")
        target_lufs = float(episode.get("target_lufs", -14.5))
        lufs = _measure_lufs(vp_path)
        if lufs is not None:
            add("audio_loudness_lufs", target_lufs - 1.0 <= lufs <= target_lufs + 1.0, lufs, f"{target_lufs:.1f} ±1.0 LUFS")

    if nomusic_video_path and Path(nomusic_video_path).exists():
        target_lufs = float(episode.get("target_lufs", -14.5))
        nm_lufs = _measure_lufs(Path(nomusic_video_path))
        if nm_lufs is not None:
            add("nomusic_loudness_lufs", target_lufs - 1.0 <= nm_lufs <= target_lufs + 1.0, nm_lufs, f"{target_lufs:.1f} ±1.0 LUFS")

    if console_errors is not None:
        add("browser_console_errors", len(console_errors) == 0, len(console_errors), "0 console/page errors", "fail")

    style_cfg = CHANNEL_STYLES[episode["style"]]
    report = {
        "episode_id": episode["id"],
        "style": episode["style"],
        "saturation_target": style_cfg["saturation_target"],
        "passed": all(c["status"] != "FAIL" for c in checks),
        "checks": checks,
    }
    if report_path:
        rp = Path(report_path)
        rp.parent.mkdir(parents=True, exist_ok=True)
        rp.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report
