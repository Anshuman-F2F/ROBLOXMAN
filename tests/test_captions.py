from robloxman.captions import CaptionRenderer, build_chunks, write_srt


def _sample_ep_and_timeline():
    ep = {
        "id": "cap_test",
        "caption_style": "classic_shorts",
        "scenes": [
            {
                "id": "s1",
                "text": "In this town, never say Huss.",
                "alert_words": ["never"],
                "highlight_words": ["huss"],
                "sticker": {"text": "RULE #1", "style": "timecard", "at": 0.0, "pos": "top"},
            }
        ],
    }
    tl = {
        "duration": 2.4,
        "scene_timings": [{"index": 0, "id": "s1", "start": 0.0, "end": 2.4, "speech_end": 2.2, "duration": 2.4}],
        "words": [
            {"word": "In", "start": 0.0, "end": 0.25, "scene_index": 0},
            {"word": "this", "start": 0.25, "end": 0.5, "scene_index": 0},
            {"word": "town,", "start": 0.5, "end": 0.85, "scene_index": 0},
            {"word": "never", "start": 0.9, "end": 1.3, "scene_index": 0},
            {"word": "say", "start": 1.3, "end": 1.6, "scene_index": 0},
            {"word": "Huss.", "start": 1.6, "end": 2.1, "scene_index": 0},
        ],
    }
    return ep, tl


def test_chunks_and_overlay():
    ep, tl = _sample_ep_and_timeline()
    chunks = build_chunks(tl, "classic_shorts")
    assert len(chunks) >= 2
    cr = CaptionRenderer(ep, tl)
    img = cr.render_overlay(1.0)
    assert img is not None
    assert img.size == (1080, 1920)
    assert img.mode == "RGBA"


def test_srt_export(tmp_path):
    _, tl = _sample_ep_and_timeline()
    p = write_srt(tl, tmp_path / "test.srt", "classic_shorts")
    txt = p.read_text(encoding="utf-8")
    assert "-->" in txt
    assert "Huss" in txt


def test_per_scene_caption_style_switch():
    ep = {
        "id": "switch_test",
        "caption_style": "classic_shorts",
        "scenes": [
            {"id": "s1", "text": "Locker #0 cracked.", "highlight_words": ["#0"], "sticker": {"text": "LOCKER #0", "style": "alert", "at": 0.0, "pos": "top"}},
            {"id": "s2", "caption_style": "punch_center", "text": "Who touched him?", "alert_words": ["touched"], "sticker": {"text": "WHO TOUCHED HIM?", "style": "timecard", "at": 0.0, "pos": "top"}},
        ],
    }
    tl = {
        "duration": 2.4,
        "scene_timings": [
            {"index": 0, "id": "s1", "start": 0.0, "end": 1.2, "speech_end": 1.1, "duration": 1.2},
            {"index": 1, "id": "s2", "start": 1.2, "end": 2.4, "speech_end": 2.3, "duration": 1.2},
        ],
        "words": [
            {"word": "Locker", "start": 0.0, "end": 0.35, "scene_index": 0},
            {"word": "#0", "start": 0.35, "end": 0.65, "scene_index": 0},
            {"word": "cracked.", "start": 0.65, "end": 1.05, "scene_index": 0},
            {"word": "Who", "start": 1.2, "end": 1.5, "scene_index": 1},
            {"word": "touched", "start": 1.5, "end": 1.9, "scene_index": 1},
            {"word": "him?", "start": 1.9, "end": 2.25, "scene_index": 1},
        ],
    }
    cr = CaptionRenderer(ep, tl)
    # Scene 1 grouped (classic_shorts), scene 2 single words (punch_center)
    s2_chunks = [c for c in cr.chunks if c.scene_index == 1]
    assert len(s2_chunks) == 3
    img = cr.render_overlay(1.6)
    assert img is not None and img.size == (1080, 1920)


def test_kipstoriess_word_caption_style():
    from robloxman.captions import _pick_word_color
    from robloxman.presets import CAPTION_PRESETS

    ep = {
        "id": "kip_cap_test",
        "caption_style": "kipstoriess_word",
        "scenes": [
            {"id": "s1", "text": "Only warm pies stay hungry.", "highlight_words": ["warm"], "alert_words": ["hungry"]},
        ],
    }
    tl = {
        "duration": 2.0,
        "scene_timings": [{"index": 0, "id": "s1", "start": 0.0, "end": 2.0, "speech_end": 1.9, "duration": 2.0}],
        "words": [
            {"word": "Only", "start": 0.0, "end": 0.4, "scene_index": 0},
            {"word": "warm", "start": 0.4, "end": 0.8, "scene_index": 0},
            {"word": "pies", "start": 0.8, "end": 1.2, "scene_index": 0},
            {"word": "stay", "start": 1.2, "end": 1.5, "scene_index": 0},
            {"word": "hungry.", "start": 1.5, "end": 1.9, "scene_index": 0},
        ],
    }
    cr = CaptionRenderer(ep, tl)
    assert len(cr.chunks) == 5
    preset = CAPTION_PRESETS["kipstoriess_word"]
    assert _pick_word_color("Only", True, preset, set(), set()) == "#FFFFFF"
    assert _pick_word_color("warm", True, preset, set(), {"warm"}) == "#FFE66D"
    assert _pick_word_color("hungry.", True, preset, {"hungry"}, set()) == "#FF4D4D"
    img = cr.render_overlay(0.2)
    assert img is not None and img.size == (1080, 1920)

