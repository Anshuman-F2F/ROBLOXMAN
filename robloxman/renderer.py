"""Headless Three.js WebGL renderer via Playwright + FFmpeg H.264/AAC muxer.

Produces:
  - <id>.mp4               (final 1080x1920 30fps Short with viral captions + stickers + mastered audio)
  - <id>_clean.mp4         (clean 3D render + audio without burned-in captions)
  - <id>_contact_sheet.png (grid of keyframes across every scene for instant QA)
  - <id>.srt               (matching SRT subtitles)
"""

from __future__ import annotations

import functools
import http.server
import io
import json
import math
import shutil
import socketserver
import subprocess
import threading
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

from .captions import CaptionRenderer, write_srt
from .presets import VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH

REPO_ROOT = Path(__file__).resolve().parent.parent


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        pass


def start_static_server(directory: Path) -> tuple[socketserver.TCPServer, int]:
    """Serve repo root on localhost ephemeral port for offline Three.js + studio.html."""
    handler = functools.partial(_QuietHandler, directory=str(directory))
    server = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def _build_contact_sheet(frames: list[tuple[str, Image.Image]], out_path: Path) -> Path:
    if not frames:
        return out_path
    first_w, first_h = frames[0][1].size
    is_wide = first_w > first_h
    cols = min(4, len(frames))
    rows = math.ceil(len(frames) / cols)
    tw, th = (480, 270) if is_wide else (270, 480)
    sheet = Image.new("RGB", (cols * tw, rows * th), (18, 20, 26))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, img) in enumerate(frames):
        r, c = divmod(idx, cols)
        thumb = img.convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (c * tw, r * th))
        draw.rectangle([c * tw + 6, r * th + 6, c * tw + tw - 6, r * th + 32], fill=(0, 0, 0))
        draw.text((c * tw + 14, r * th + 12), label[:44], fill=(255, 224, 27))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, quality=92)
    return out_path


def _find_chromium_executable() -> str | None:
    for name in ("chromium", "chromium-browser", "google-chrome"):
        path = shutil.which(name)
        if path:
            return path
    return None


def render_episode_video(
    episode: dict[str, Any],
    timeline: dict[str, Any],
    audio_master_wav: str | Path,
    out_dir: str | Path,
    width: int = VIDEO_WIDTH,
    height: int = VIDEO_HEIGHT,
    fps: int | None = None,
    max_duration: float | None = None,
    export_clean: bool = True,
    voice_sfx_wav: str | Path | None = None,
) -> dict[str, Any]:
    """Render deterministic 3D frames in headless Chrome, overlay captions, and mux MP4."""
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    ep_id = episode["id"]
    use_fps = int(fps or episode.get("fps", VIDEO_FPS))
    total_dur = float(timeline["duration"])
    if max_duration is not None:
        total_dur = min(total_dur, float(max_duration))
    total_frames = max(int(round(total_dur * use_fps)), 1)

    caption_renderer = CaptionRenderer(episode, timeline, width=width, height=height)
    srt_path = write_srt(
        timeline,
        out / f"{ep_id}.srt",
        episode.get("caption_style", "classic_shorts"),
        scene_styles=caption_renderer.scene_styles,
    )

    # Start local static server exposing engine/ and vendor/
    server, port = start_static_server(REPO_ROOT)
    captioned_mp4 = out / f"{ep_id}.mp4"
    clean_mp4 = out / f"{ep_id}_clean.mp4" if export_clean else None
    nomusic_mp4 = out / f"{ep_id}_nomusic.mp4" if voice_sfx_wav else None
    sheet_path = out / f"{ep_id}_contact_sheet.png"

    # Spawn FFmpeg encoders streaming raw RGB24 directly from memory (fast & zero temp PNG bloat)
    ff_cap_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{width}x{height}", "-r", str(use_fps),
        "-i", "-",
        "-i", str(audio_master_wav),
        "-shortest",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
        str(captioned_mp4),
    ]
    ff_cap = subprocess.Popen(ff_cap_cmd, stdin=subprocess.PIPE)
    ff_clean = None
    if clean_mp4:
        ff_clean_cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24",
            "-s", f"{width}x{height}", "-r", str(use_fps),
            "-i", "-",
            "-i", str(audio_master_wav),
            "-shortest",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
            str(clean_mp4),
        ]
        ff_clean = subprocess.Popen(ff_clean_cmd, stdin=subprocess.PIPE)

    # Pick one keyframe index per scene (midpoint) for contact sheet
    sheet_targets: dict[int, str] = {}
    for st in timeline["scene_timings"]:
        mid_t = 0.5 * (st["start"] + st["speech_end"])
        if mid_t <= total_dur:
            f_idx = min(int(round(mid_t * use_fps)), total_frames - 1)
            sheet_targets[f_idx] = f"{st['index'] + 1:02d} {st['id']} ({mid_t:.1f}s)"
    sheet_frames: list[tuple[str, Image.Image]] = []

    payload = json.dumps({"episode": episode, "timeline": timeline})
    url = f"http://127.0.0.1:{port}/engine/studio.html?render=1"
    exec_path = _find_chromium_executable()

    launch_args = [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
        "--disable-dev-shm-usage",
        "--no-sandbox",
    ]

    console_errors: list[str] = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                executable_path=exec_path,
                args=launch_args,
            )
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.on("pageerror", lambda e: console_errors.append(str(e)))
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.goto(url, wait_until="load", timeout=60_000)
            page.wait_for_function("() => window.__ROBLOXMAN_READY === true", timeout=30_000)
            page.evaluate(f"window.__loadEpisode({payload})")

            for f in range(total_frames):
                t = f / use_fps
                page.evaluate(f"window.__renderAt({t:.5f})")
                frame_bytes = page.screenshot(type="jpeg", quality=92, animations="disabled", timeout=20_000)
                base_img = Image.open(io.BytesIO(frame_bytes)).convert("RGB")
                if base_img.size != (width, height):
                    base_img = base_img.resize((width, height), Image.Resampling.BILINEAR)

                if ff_clean and ff_clean.stdin:
                    ff_clean.stdin.write(base_img.tobytes())

                overlay = caption_renderer.render_overlay(t)
                if overlay is not None:
                    if overlay.size != (width, height):
                        overlay = overlay.resize((width, height), Image.Resampling.BILINEAR)
                    comp = base_img.convert("RGBA")
                    comp.alpha_composite(overlay)
                    final_img = comp.convert("RGB")
                else:
                    final_img = base_img

                if ff_cap.stdin:
                    ff_cap.stdin.write(final_img.tobytes())

                if f in sheet_targets:
                    sheet_frames.append((sheet_targets[f], final_img.copy()))

                if (f + 1) % max(use_fps, 1) == 0 or f == total_frames - 1:
                    pct = 100.0 * (f + 1) / total_frames
                    print(f"  [render] {f + 1}/{total_frames} frames ({pct:.0f}%)", flush=True)

            browser.close()
            if console_errors:
                print(f"  [warn] Browser console/page errors: {console_errors[:3]}")
    finally:
        for proc in (ff_cap, ff_clean):
            if proc and proc.stdin:
                proc.stdin.close()
        rc_cap = ff_cap.wait()
        rc_clean = ff_clean.wait() if ff_clean else 0
        server.shutdown()
        if rc_cap != 0 or rc_clean != 0:
            raise RuntimeError(f"FFmpeg encoding failed (captioned={rc_cap}, clean={rc_clean})")

    if nomusic_mp4 and voice_sfx_wav and Path(voice_sfx_wav).exists():
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(captioned_mp4),
                "-i", str(voice_sfx_wav),
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy",
                "-c:a", "aac", "-b:a", "192k",
                "-shortest", "-movflags", "+faststart",
                str(nomusic_mp4),
            ],
            check=True,
        )

    _build_contact_sheet(sheet_frames, sheet_path)

    return {
        "video_mp4": str(captioned_mp4),
        "video_clean_mp4": str(clean_mp4) if clean_mp4 else None,
        "video_nomusic_mp4": str(nomusic_mp4) if (nomusic_mp4 and nomusic_mp4.exists()) else None,
        "srt": str(srt_path),
        "contact_sheet": str(sheet_path),
        "frames_rendered": total_frames,
        "fps": use_fps,
        "resolution": f"{width}x{height}",
        "duration": round(total_frames / use_fps, 3),
        "console_errors": console_errors,
    }
