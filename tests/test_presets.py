from robloxman.presets import (
    ALERT_WORDS,
    AVAILABLE_EXPRESSIONS,
    AVAILABLE_MUSIC,
    AVAILABLE_POSES,
    AVAILABLE_SETS,
    AVAILABLE_SFX,
    CAPTION_PRESETS,
    CHANNEL_STYLES,
    CHARACTER_ARCHETYPES,
    CYAN_WORDS,
    VOICE_PRESETS,
)


def test_channel_styles_reference_valid_presets():
    for name, cfg in CHANNEL_STYLES.items():
        assert cfg["voice"] in VOICE_PRESETS, f"{name} invalid voice"
        assert cfg["caption"] in CAPTION_PRESETS, f"{name} invalid caption"
        assert cfg["music"] in AVAILABLE_MUSIC, f"{name} invalid music"


def test_core_assets_coverage():
    assert len(CHARACTER_ARCHETYPES) >= 8
    assert "hero_red" in CHARACTER_ARCHETYPES
    assert "rival_blue" in CHARACTER_ARCHETYPES
    assert "shadow_entity" in CHARACTER_ARCHETYPES
    assert len(AVAILABLE_SETS) >= 6
    assert len(AVAILABLE_SFX) >= 18


def test_shadow_refused_to_kneel_presets():
    assert VOICE_PRESETS["baseplate_eerie"]["edge_voice"] == "en-US-ChristopherNeural"
    assert VOICE_PRESETS["baseplate_eerie"]["edge_rate"] == "+10%"
    assert VOICE_PRESETS["baseplate_eerie"]["edge_pitch"] == "-3Hz"
    assert VOICE_PRESETS["demon_guard"]["edge_voice"] == "en-US-ChristopherNeural"
    assert VOICE_PRESETS["demon_guard"]["edge_rate"] == "-8%"
    assert VOICE_PRESETS["demon_guard"]["edge_pitch"] == "-14Hz"
    assert VOICE_PRESETS["captain_mock"]["edge_voice"] == "en-US-GuyNeural"
    assert VOICE_PRESETS["captain_mock"]["edge_rate"] == "+12%"
    assert VOICE_PRESETS["captain_mock"]["edge_pitch"] == "+1Hz"
    assert "town_story" in VOICE_PRESETS
    assert "tekk_boss_slowed" in AVAILABLE_MUSIC
    assert "anime_smirk" in AVAILABLE_EXPRESSIONS
    assert "demon_glare" in AVAILABLE_EXPRESSIONS
    assert "kneel" in AVAILABLE_POSES
    assert "parry_catch" in AVAILABLE_POSES
    for w in ("kneel", "shadow", "freak", "blade", "demon", "boss"):
        assert w in ALERT_WORDS
    for w in ("rule", "sword", "throne"):
        assert w in CYAN_WORDS


def test_kipstoriess_presets():
    assert "kipstoriess" in CHANNEL_STYLES
    cfg = CHANNEL_STYLES["kipstoriess"]
    assert cfg["voice"] == "kip_story"
    assert cfg["caption"] == "kipstoriess_word"
    assert cfg["music"] == "storybook_mystery"
    assert cfg["lighting"] == "storybook_twilight"
    assert cfg["character_style"] == "sharp"
    assert cfg["target_lufs"] == -17.0
    for arch in ("kip_hero_striped", "kip_sister_yellow", "kip_student_teal", "kip_baker", "storybook_ogre"):
        assert arch in CHARACTER_ARCHETYPES
    for s in ("storybook_village", "storybook_classroom", "storybook_kitchen"):
        assert s in AVAILABLE_SETS
    for expr in ("story_neutral", "story_happy", "story_squint", "story_worried", "story_shock", "story_sad", "story_smile_closed", "story_deadpan"):
        assert expr in AVAILABLE_EXPRESSIONS
    assert not CAPTION_PRESETS["kipstoriess_word"]["uppercase"]
    assert CAPTION_PRESETS["kipstoriess_word"]["max_words_per_chunk"] == 1

