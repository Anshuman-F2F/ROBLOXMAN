"""Viral Roblox Shorts caption & comic sticker renderer (Pillow RGBA).

Matches the exact typography across @ItsBaseplate, @husshero, @inthistown991,
@HenreeeBlox, @RoStoriezYT, @Wuiby, @DroxRobloxs, @MoStoriezz, @JustStudsStudios:
  - Heavy geometric sans (Montserrat-Black)
  - 1-3 words per chunk in lower-third safe zone (classic_shorts) OR 1 punch word (punch_center)
  - Thick solid black stroke + soft drop shadow
  - Active word pops in Roblox Yellow (#FFE01B) / Alert Red (#FF3B3B) / Cyan (#38E8FF)
  - Snappy bounce scale easing (1.00 -> 1.16 -> 1.04)
  - Built-in comic stickers (timecards, phone text bubbles, alerts, cash counters)
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

from .presets import (
    ALERT_WORDS,
    CAPTION_PRESETS,
    CYAN_WORDS,
    VIDEO_HEIGHT,
    VIDEO_WIDTH,
)

REPO_ROOT = Path(__file__).resolve().parent.parent


@dataclass
class CaptionChunk:
    words: list[dict[str, Any]]
    start: float
    end: float
    scene_index: int


def _load_font(size: int, font_name: str, fallback_name: str | None = None) -> ImageFont.FreeTypeFont:
    candidates = [
        REPO_ROOT / "fonts" / font_name,
        REPO_ROOT / "fonts" / (fallback_name or "Montserrat-ExtraBold.ttf"),
        Path("/usr/share/fonts/truetype/montserrat/Montserrat-Black.ttf"),
        Path("/usr/share/fonts/truetype/montserrat/Montserrat-ExtraBold.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    ]
    for path in candidates:
        if path.exists():
            return ImageFont.truetype(str(path), size=size)
    return ImageFont.load_default()


def _clean_token(word: str) -> str:
    return re.sub(r"[^a-z0-9'%]+", "", word.lower())


def _pick_word_color(
    word: str,
    is_active: bool,
    preset: dict[str, Any],
    scene_alerts: set[str],
    scene_cyans: set[str],
) -> str:
    raw_tok = re.sub(r"[^a-z0-9'#%]+", "", word.lower())
    tok = _clean_token(word)
    if tok in scene_alerts or raw_tok in scene_alerts or (is_active and (tok in ALERT_WORDS or raw_tok in ALERT_WORDS)):
        return preset["alert_color"]
    if tok in scene_cyans or raw_tok in scene_cyans or (is_active and (tok in CYAN_WORDS or raw_tok in CYAN_WORDS)):
        return preset["cyan_color"]
    if is_active:
        return preset["active_color"]
    return preset["primary_color"]


def build_chunks(
    timeline: dict[str, Any],
    caption_style: str = "classic_shorts",
    scene_styles: list[str] | None = None,
) -> list[CaptionChunk]:
    """Group word timings into snappy 1-3 word chunks that break cleanly on sentences/scenes."""
    words = timeline.get("words", [])
    chunks: list[CaptionChunk] = []

    buf: list[dict[str, Any]] = []
    cur_len = 0

    def _style_for(idx: int) -> dict[str, Any]:
        if scene_styles and 0 <= idx < len(scene_styles):
            return CAPTION_PRESETS[scene_styles[idx]]
        return CAPTION_PRESETS[caption_style]

    def flush() -> None:
        nonlocal buf, cur_len
        if buf:
            chunks.append(CaptionChunk(
                words=list(buf),
                start=float(buf[0]["start"]),
                end=float(buf[-1]["end"]),
                scene_index=int(buf[0].get("scene_index", 0)),
            ))
            buf = []
            cur_len = 0

    for w in words:
        text = str(w["word"]).strip()
        if not text:
            continue
        s_idx = int(w.get("scene_index", 0))
        sc_preset = _style_for(s_idx)
        max_words = int(sc_preset["max_words_per_chunk"])
        max_chars = int(sc_preset["max_chars_per_line"])
        if buf and s_idx != int(buf[0].get("scene_index", 0)):
            flush()
        if buf and (len(buf) >= max_words or cur_len + len(text) + 1 > max_chars):
            flush()
        buf.append(w)
        cur_len += len(text) + 1
        if text.endswith((".", "!", "?", "—", ":")):
            flush()
    flush()

    # Smooth micro-gaps between chunks inside same scene so text never flickers off
    for i in range(len(chunks) - 1):
        if chunks[i].scene_index == chunks[i + 1].scene_index:
            gap = chunks[i + 1].start - chunks[i].end
            if 0 < gap < 0.25:
                chunks[i].end = chunks[i + 1].start
    return chunks


def _pop_ease(age: float, peak_scale: float) -> float:
    """Snappy elastic pop: 0.90 -> peak -> 1.00 over 0.16s."""
    if age < 0:
        return 1.0
    if age < 0.06:
        t = age / 0.06
        return 0.92 + (peak_scale - 0.92) * (1 - (1 - t) ** 2)
    if age < 0.16:
        t = (age - 0.06) / 0.10
        return peak_scale + (1.0 - peak_scale) * (1 - (1 - t) ** 3)
    return 1.0


def _draw_sticker(
    overlay: Image.Image,
    sticker: dict[str, Any],
    t_local: float,
    duration: float,
) -> None:
    if t_local < 0 or t_local > duration:
        return
    draw = ImageDraw.Draw(overlay)
    style = sticker.get("style", "comic")
    text = str(sticker.get("text", "")).strip()
    if not text:
        return

    pos_name = sticker.get("pos", "top")
    if pos_name == "top":
        cx, cy = VIDEO_WIDTH // 2, 235
    elif pos_name == "upper_right":
        cx, cy = int(VIDEO_WIDTH * 0.72), 340
    elif pos_name == "upper_left":
        cx, cy = int(VIDEO_WIDTH * 0.28), 340
    else:
        cx, cy = VIDEO_WIDTH // 2, int(VIDEO_HEIGHT * 0.34)

    scale = _pop_ease(t_local, 1.18)
    alpha = 255
    if duration - t_local < 0.18:
        alpha = int(255 * max((duration - t_local) / 0.18, 0.0))

    if style == "phone":
        # Viral text-message notification card (JustStudsStudios / Baseplate hook!)
        w, h = 840, 175
        card = Image.new("RGBA", (w + 20, h + 20), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle([10, 14, w + 10, h + 14], radius=34, fill=(0, 0, 0, int(110 * alpha / 255)))
        cd.rounded_rectangle([10, 8, w + 10, h + 8], radius=34, fill=(28, 30, 38, int(238 * alpha / 255)), outline=(255, 255, 255, int(65 * alpha / 255)), width=3)
        cd.rounded_rectangle([36, 42, 118, 124], radius=22, fill=(52, 199, 89, alpha))
        title_font = _load_font(28, "Montserrat-ExtraBold.ttf")
        body_font = _load_font(38, "Montserrat-Black.ttf")
        parts = text.split(":", 1)
        header = parts[0].strip() if len(parts) == 2 else "MESSAGES • NOW"
        body = parts[1].strip() if len(parts) == 2 else text
        cd.text((146, 38), header.upper(), font=title_font, fill=(160, 170, 185, alpha))
        cd.text((146, 78), body, font=body_font, fill=(255, 255, 255, alpha))
        # Crisp vector chat bubble inside green app icon (no emoji font needed)
        cd.rounded_rectangle([54, 62, 100, 96], radius=10, fill=(255, 255, 255, alpha))
        cd.polygon([(62, 95), (72, 95), (58, 108)], fill=(255, 255, 255, alpha))
        resized = card.resize((int(card.width * scale), int(card.height * scale)), Image.Resampling.BILINEAR)
        overlay.alpha_composite(resized, (cx - resized.width // 2, cy - resized.height // 2))
        return

    if style == "timecard":
        fs = int(58 * scale)
        font = _load_font(fs, "Montserrat-Black.ttf")
        bbox = draw.textbbox((0, 0), text.upper(), font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        if tw + 84 > VIDEO_WIDTH - 90:
            fs = max(24, int(fs * (VIDEO_WIDTH - 174) / max(tw, 1)))
            font = _load_font(fs, "Montserrat-Black.ttf")
            bbox = draw.textbbox((0, 0), text.upper(), font=font)
            tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        pad_x, pad_y = 42, 22
        draw.rounded_rectangle(
            [cx - tw // 2 - pad_x, cy - th // 2 - pad_y + 6, cx + tw // 2 + pad_x, cy + th // 2 + pad_y + 6],
            radius=20,
            fill=(0, 0, 0, int(195 * alpha / 255)),
            outline=(255, 224, 27, alpha),
            width=5,
        )
        draw.text((cx, cy), text.upper(), font=font, fill=(255, 224, 27, alpha), anchor="mm")
        return

    if style == "counter":
        fs = int(68 * scale)
        font = _load_font(fs, "Montserrat-Black.ttf")
        bbox = draw.textbbox((0, 0), text.upper(), font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        if tw + 72 > VIDEO_WIDTH - 90:
            fs = max(24, int(fs * (VIDEO_WIDTH - 162) / max(tw, 1)))
            font = _load_font(fs, "Montserrat-Black.ttf")
            bbox = draw.textbbox((0, 0), text.upper(), font=font)
            tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.rounded_rectangle(
            [cx - tw // 2 - 36, cy - th // 2 - 20, cx + tw // 2 + 36, cy + th // 2 + 20],
            radius=26,
            fill=(15, 23, 35, int(225 * alpha / 255)),
            outline=(56, 232, 255, alpha),
            width=6,
        )
        draw.text((cx, cy), text.upper(), font=font, fill=(74, 255, 136, alpha), anchor="mm")
        return

    # comic / alert sticker (???, !!!, LOCKER #0, HUSS!, etc.)
    fill = (255, 59, 59, alpha) if style == "alert" else (255, 224, 27, alpha)
    fs = int(92 * scale)
    stroke = max(int(10 * scale), 6)
    font = _load_font(fs, "Montserrat-Black.ttf")
    bbox = draw.textbbox((0, 0), text.upper(), font=font, stroke_width=stroke)
    tw = bbox[2] - bbox[0]
    if tw > VIDEO_WIDTH - 90:
        fit = (VIDEO_WIDTH - 90) / max(tw, 1)
        fs = max(28, int(fs * fit))
        stroke = max(5, int(stroke * fit))
        font = _load_font(fs, "Montserrat-Black.ttf")
    draw.text((cx + 5, cy + 7), text.upper(), font=font, fill=(0, 0, 0, int(180 * alpha / 255)), anchor="mm")
    draw.text(
        (cx, cy),
        text.upper(),
        font=font,
        fill=fill,
        stroke_width=stroke,
        stroke_fill=(0, 0, 0, alpha),
        anchor="mm",
    )


class CaptionRenderer:
    """Fast per-frame RGBA overlay renderer with font caching and per-scene style switching."""

    def __init__(self, episode: dict[str, Any], timeline: dict[str, Any]):
        self.episode = episode
        self.timeline = timeline
        self.style_name = episode.get("caption_style", "classic_shorts")
        self.preset = CAPTION_PRESETS[self.style_name]
        self.scene_styles = [sc.get("caption_style", self.style_name) for sc in episode["scenes"]]
        self.chunks = build_chunks(timeline, self.style_name, scene_styles=self.scene_styles)
        self._font_cache: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}
        self.scene_alerts: list[set[str]] = []
        self.scene_cyans: list[set[str]] = []
        self.stickers: list[dict[str, Any]] = []

        for sc, st in zip(episode["scenes"], timeline["scene_timings"]):
            self.scene_alerts.append({_clean_token(w) for w in sc.get("alert_words", [])} | {re.sub(r"[^a-z0-9'#%]+", "", w.lower()) for w in sc.get("alert_words", [])})
            self.scene_cyans.append({_clean_token(w) for w in sc.get("highlight_words", [])} | {re.sub(r"[^a-z0-9'#%]+", "", w.lower()) for w in sc.get("highlight_words", [])})
            stk = sc.get("sticker")
            if stk and stk.get("text"):
                at_t = st["start"] + float(stk.get("at", 0.05)) * max(st["speech_end"] - st["start"], 0.1)
                dur = float(stk.get("duration", min(2.2, max(st["end"] - at_t, 0.8))))
                self.stickers.append({**stk, "start_t": at_t, "dur": dur})

    def _font(self, size: int, preset: dict[str, Any]) -> ImageFont.FreeTypeFont:
        size = max(16, int(size))
        fname = preset["font_file"]
        key = (fname, size)
        if key not in self._font_cache:
            self._font_cache[key] = _load_font(size, fname, preset["fallback_font"])
        return self._font_cache[key]

    def render_overlay(self, t: float) -> Image.Image | None:
        """Return RGBA overlay Image for timestamp `t`, or None if nothing visible."""
        active_chunk = None
        for ch in self.chunks:
            if ch.start - 0.01 <= t <= ch.end + 0.06:
                active_chunk = ch
                break

        active_stickers = [s for s in self.stickers if s["start_t"] <= t <= s["start_t"] + s["dur"]]
        if active_chunk is None and not active_stickers:
            return None

        overlay = Image.new("RGBA", (VIDEO_WIDTH, VIDEO_HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)

        if active_chunk is not None:
            s_idx = min(active_chunk.scene_index, len(self.scene_alerts) - 1)
            preset = CAPTION_PRESETS[self.scene_styles[s_idx]] if s_idx < len(self.scene_styles) else self.preset
            base_font_size = int(preset["font_size"])
            alerts = self.scene_alerts[s_idx]
            cyans = self.scene_cyans[s_idx]
            upper = bool(preset["uppercase"])
            stroke_w = int(preset["stroke_width"])
            sx_off, sy_off = preset["shadow_offset"]
            y_center = int(VIDEO_HEIGHT * float(preset["y_ratio"]))
            pop_peak = float(preset["pop_scale"])

            # Measure total line width with active word pop scale
            word_specs = []
            space_w = int(base_font_size * 0.28)
            total_w = 0
            for i, w in enumerate(active_chunk.words):
                txt = str(w["word"]).strip()
                if upper:
                    txt = txt.upper()
                is_active = float(w["start"]) - 0.01 <= t <= float(w["end"]) + 0.08
                scale = _pop_ease(t - float(w["start"]), pop_peak) if is_active else 1.0
                fnt = self._font(int(base_font_size * scale), preset)
                bbox = draw.textbbox((0, 0), txt, font=fnt, stroke_width=stroke_w)
                ww = bbox[2] - bbox[0]
                color = _pick_word_color(w["word"], is_active, preset, alerts, cyans)
                word_specs.append((txt, fnt, ww, color, stroke_w))
                total_w += ww + (space_w if i > 0 else 0)

            # Shrink slightly if a super-long word overflows horizontal safe area
            safe_w = VIDEO_WIDTH - 110
            if total_w > safe_w:
                fit = safe_w / total_w
                word_specs = []
                total_w = 0
                space_w = int(base_font_size * fit * 0.26)
                for i, w in enumerate(active_chunk.words):
                    txt = str(w["word"]).strip()
                    if upper:
                        txt = txt.upper()
                    is_active = float(w["start"]) - 0.01 <= t <= float(w["end"]) + 0.08
                    scale = _pop_ease(t - float(w["start"]), pop_peak) if is_active else 1.0
                    fnt = self._font(int(base_font_size * fit * scale), preset)
                    sw = max(int(stroke_w * fit), 4)
                    bbox = draw.textbbox((0, 0), txt, font=fnt, stroke_width=sw)
                    ww = bbox[2] - bbox[0]
                    color = _pick_word_color(w["word"], is_active, preset, alerts, cyans)
                    word_specs.append((txt, fnt, ww, color, sw))
                    total_w += ww + (space_w if i > 0 else 0)

            x = (VIDEO_WIDTH - total_w) // 2
            for txt, fnt, ww, color, sw in word_specs:
                cx = x + ww // 2
                # Hard soft drop shadow
                draw.text((cx + sx_off, y_center + sy_off), txt, font=fnt, fill=(0, 0, 0, 175), anchor="mm")
                # Main bold text with crisp black stroke
                draw.text(
                    (cx, y_center),
                    txt,
                    font=fnt,
                    fill=color,
                    stroke_width=sw,
                    stroke_fill=preset["outline_color"],
                    anchor="mm",
                )
                x += ww + space_w

        for stk in active_stickers:
            _draw_sticker(overlay, stk, t - stk["start_t"], stk["dur"])

        return overlay


def write_srt(
    timeline: dict[str, Any],
    out_path: str | Path,
    caption_style: str = "classic_shorts",
    scene_styles: list[str] | None = None,
) -> Path:
    """Export standard SRT subtitle file alongside burned-in captions."""
    chunks = build_chunks(timeline, caption_style, scene_styles=scene_styles)
    lines: list[str] = []

    def fmt(sec: float) -> str:
        ms = int(round(max(sec, 0.0) * 1000))
        h, ms = divmod(ms, 3_600_000)
        m, ms = divmod(ms, 60_000)
        s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    for i, ch in enumerate(chunks, start=1):
        txt = " ".join(str(w["word"]).strip() for w in ch.words)
        lines.append(f"{i}\n{fmt(ch.start)} --> {fmt(ch.end)}\n{txt}\n")

    path = Path(out_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")
    return path
