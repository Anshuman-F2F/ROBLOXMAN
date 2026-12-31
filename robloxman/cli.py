"""Command-line interface for ROBLOXMAN."""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import re
import socketserver
import sys
from pathlib import Path

from .audio_engine import ensure_sfx_library
from .mix import mix_episode_audio
from .presets import (
    AVAILABLE_MUSIC,
    AVAILABLE_SETS,
    AVAILABLE_SFX,
    CAPTION_PRESETS,
    CHANNEL_STYLES,
    CHARACTER_ARCHETYPES,
    VOICE_PRESETS,
)
from .qa import run_qa
from .renderer import REPO_ROOT, render_episode_video
from .schema import load_episode
from .templates import create_episode_template
from .tts import synthesize_episode_voice


def _slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    return slug or "new_episode"


def cmd_build(args: argparse.Namespace) -> int:
    ep = load_episode(args.episode)
    out_dir = Path(args.out) if args.out else REPO_ROOT / "out" / ep["id"]
    work_dir = out_dir / "work"
    work_dir.mkdir(parents=True, exist_ok=True)

    print(f"[ROBLOXMAN] Building '{ep['title']}' ({ep['style']} | voice={ep['voice']} | music={ep['music']})")
    print("  [1/4] Synthesizing narration + word-level timestamps...")
    timeline = synthesize_episode_voice(ep, work_dir, engine=args.tts)
    print(f"        Done ({timeline['engine_used']}): {timeline['duration']:.2f}s, {len(timeline['words'])} words")

    tlufs = float(episode.get("target_lufs", -14.5))
    print(f"  [2/4] Composing music, layering SFX & mastering to {tlufs:.1f} LUFS...")
    voice_sfx_wav = out_dir / f"{ep['id']}_voice_sfx.wav"
    mix_res = mix_episode_audio(
        ep,
        timeline,
        work_dir,
        sfx_library_dir=REPO_ROOT / "assets" / "sfx" / "generated",
        voice_sfx_path=voice_sfx_wav,
    )
    print(f"        Done: {mix_res['audio_master_wav']} ({len(mix_res['sfx_events'])} SFX cues)")
    print(f"        Stem: {mix_res['voice_sfx_wav']} (voice + SFX only)")

    if args.audio_only:
        print("[ROBLOXMAN] --audio-only finished.")
        return 0

    print("  [3/4] Rendering 3D R6 scenes + burning viral captions...")
    render_res = render_episode_video(
        episode=ep,
        timeline=timeline,
        audio_master_wav=mix_res["audio_master_wav"],
        out_dir=out_dir,
        width=args.width,
        height=args.height,
        fps=args.fps,
        max_duration=args.max_duration,
        export_clean=not args.no_clean,
        voice_sfx_wav=mix_res["voice_sfx_wav"],
    )
    print(f"        Done: {render_res['video_mp4']} ({render_res['frames_rendered']} frames)")

    print("  [4/4] Running automated viral-baseline QA check...")
    qa_res = run_qa(
        ep,
        timeline,
        video_path=render_res["video_mp4"],
        report_path=out_dir / "qa_report.json",
        console_errors=render_res.get("console_errors"),
        nomusic_video_path=render_res.get("video_nomusic_mp4"),
    )
    for chk in qa_res["checks"]:
        print(f"        [{chk['status']:4s}] {chk['check']}: {chk['value']} (target: {chk['target']})")

    print(f"\n[ROBLOXMAN] Ready!")
    print(f"  Video:         {render_res['video_mp4']}")
    if render_res.get("video_nomusic_mp4"):
        print(f"  No-Music MP4:  {render_res['video_nomusic_mp4']}")
    if render_res["video_clean_mp4"]:
        print(f"  Clean Video:   {render_res['video_clean_mp4']}")
    print(f"  Voice+SFX:     {mix_res['voice_sfx_wav']}")
    print(f"  Subtitles:     {render_res['srt']}")
    print(f"  Contact Sheet: {render_res['contact_sheet']}")
    print(f"  QA Report:     {out_dir / 'qa_report.json'}")
    return 0 if qa_res["passed"] else 1


def cmd_new(args: argparse.Namespace) -> int:
    ep_id = _slugify(args.name)
    title = args.title or args.name.replace("_", " ").replace("-", " ").title()
    out_path = Path(args.out) if args.out else REPO_ROOT / "episodes" / f"{ep_id}.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    data = create_episode_template(ep_id, title, style=args.style)
    out_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"[ROBLOXMAN] Created episode scaffold: {out_path}")
    return 0


def cmd_assets(args: argparse.Namespace) -> int:
    sfx_dir = REPO_ROOT / "assets" / "sfx" / "generated"
    paths = ensure_sfx_library(sfx_dir)
    print(f"[ROBLOXMAN] Generated {len(paths)} procedural SFX WAVs in {sfx_dir}")
    return 0


def cmd_presets(args: argparse.Namespace) -> int:
    print("=== CHANNEL STYLES ===")
    for k, v in CHANNEL_STYLES.items():
        print(f"  {k:14s} - {v['label']}")
    print("\n=== VOICE PRESETS ===")
    for k, v in VOICE_PRESETS.items():
        print(f"  {k:16s} - {v['label']} ({v['edge_voice']} @ {v['edge_rate']})")
    print("\n=== CAPTION PRESETS ===")
    for k, v in CAPTION_PRESETS.items():
        print(f"  {k:16s} - {v['label']}")
    print("\n=== CHARACTER ARCHETYPES ===")
    for k, v in CHARACTER_ARCHETYPES.items():
        print(f"  {k:16s} - {v['label']}")
    print(f"\n=== SETS ({len(AVAILABLE_SETS)}) ===\n  " + ", ".join(AVAILABLE_SETS))
    print(f"\n=== MUSIC ({len(AVAILABLE_MUSIC)}) ===\n  " + ", ".join(AVAILABLE_MUSIC))
    print(f"\n=== SFX ({len(AVAILABLE_SFX)}) ===\n  " + ", ".join(AVAILABLE_SFX))
    return 0


def cmd_validate(args: argparse.Namespace) -> int:
    for p in args.episodes:
        ep = load_episode(p)
        print(f"[OK] {p} -> '{ep['title']}' ({len(ep['scenes'])} scenes, style={ep['style']})")
    return 0


def cmd_preview(args: argparse.Namespace) -> int:
    ep = load_episode(args.episode)
    port = args.port
    preview_data = REPO_ROOT / "out" / "_preview_payload.json"
    preview_data.parent.mkdir(parents=True, exist_ok=True)
    # Build rough timeline so scrubber works immediately
    t = 0.0
    scene_timings = []
    for i, sc in enumerate(ep["scenes"]):
        dur = max(len(sc["text"].split()) / 3.9, 1.8)
        scene_timings.append({
            "index": i, "id": sc["id"], "start": t, "end": t + dur, "speech_end": t + dur - 0.1,
            "duration": dur, "text": sc["text"],
        })
        t += dur
    preview_data.write_text(json.dumps({"episode": ep, "timeline": {"duration": t, "scene_timings": scene_timings}}), encoding="utf-8")

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(REPO_ROOT))
    print(f"[ROBLOXMAN] Live preview running at http://127.0.0.1:{port}/engine/studio.html?payload=/out/_preview_payload.json")
    with socketserver.TCPServer(("127.0.0.1", port), handler) as httpd:
        httpd.serve_forever()
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="robloxman", description="Viral 9:16 R6 Roblox story Shorts generator.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_build = sub.add_parser("build", help="Generate voice, music, SFX, 3D video, captions, and QA report.")
    p_build.add_argument("episode", help="Path to episode JSON file.")
    p_build.add_argument("--out", help="Custom output directory.")
    p_build.add_argument("--tts", choices=["auto", "edge-tts", "elevenlabs", "offline"], default="auto")
    p_build.add_argument("--width", type=int, default=1080)
    p_build.add_argument("--height", type=int, default=1920)
    p_build.add_argument("--fps", type=int, default=None)
    p_build.add_argument("--max-duration", type=float, default=None, help="Render only first N seconds (quick preview).")
    p_build.add_argument("--audio-only", action="store_true")
    p_build.add_argument("--no-clean", action="store_true")
    p_build.set_defaults(func=cmd_build)

    p_new = sub.add_parser("new", help="Create a new episode JSON template.")
    p_new.add_argument("name", help="Episode name or slug.")
    p_new.add_argument("--title", help="Display title.")
    p_new.add_argument("--style", choices=list(CHANNEL_STYLES.keys()), default="town_day")
    p_new.add_argument("--out", help="Output JSON path.")
    p_new.set_defaults(func=cmd_new)

    p_val = sub.add_parser("validate", help="Validate episode JSON file(s).")
    p_val.add_argument("episodes", nargs="+")
    p_val.set_defaults(func=cmd_validate)

    p_assets = sub.add_parser("assets", help="Pre-generate the 22 procedural SFX WAVs.")
    p_assets.set_defaults(func=cmd_assets)

    p_presets = sub.add_parser("presets", help="List all locked style, voice, caption, character, music, and SFX presets.")
    p_presets.set_defaults(func=cmd_presets)

    p_prev = sub.add_parser("preview", help="Start a live interactive 3D studio preview server.")
    p_prev.add_argument("episode")
    p_prev.add_argument("--port", type=int, default=8080)
    p_prev.set_defaults(func=cmd_preview)

    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
