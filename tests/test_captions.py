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
