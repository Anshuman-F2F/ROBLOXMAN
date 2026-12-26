from robloxman.presets import (
    AVAILABLE_MUSIC,
    AVAILABLE_SETS,
    AVAILABLE_SFX,
    CAPTION_PRESETS,
    CHANNEL_STYLES,
    CHARACTER_ARCHETYPES,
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
