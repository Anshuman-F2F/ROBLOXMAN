---
name: robloxman
description: Create viral 9:16 R6 Roblox storytelling Shorts ("In this town...", eerie horror twists, basketball comedy, emotional stories) using the ROBLOXMAN pipeline with locked voice, music, SFX, captions, and classic R6 characters.
---

# ROBLOXMAN Agent Skill

When the user asks for a new Roblox storytelling Short in the style of `@ItsBaseplate`, `@husshero`, `@inthistown991`, `@HenreeeBlox`, `@RoStoriezYT`, `@Wuiby`, `@DroxRobloxs`, `@MoStoriezz`, or `@JustStudsStudios`:

1. Pick the matching `style` preset:
   - Comedy / court rule → `huss_court`
   - Everyday "In this town…" twist → `town_day`
   - Eerie horror / text-from-myself → `eerie_night`
   - Heartfelt emotional story → `golden_drama`
2. Write an original episode JSON under `episodes/<slug>.json` following `docs/STYLE_BIBLE.md` and `docs/EPISODE_SCHEMA.md`:
   - Frame 0 MUST have the hero visible and acting out the rule.
   - Keep 2–4 reusable sets so cuts feel grounded in one cohesive town.
   - Switch `music` on the twist beat and place SFX (`whoosh`, `pop`, `bounce`, `swish`, `knock`, `phone_buzz`, `riser`, `vine_boom`, `bass_hit`) on visible moments.
   - Use `face_end` for mid-scene reaction flips.
3. Validate: `python -m robloxman validate episodes/<slug>.json`
4. Render & QA: `python -m robloxman build episodes/<slug>.json`
5. Inspect `out/<slug>/<slug>_contact_sheet.png` and `out/<slug>/qa_report.json` to verify hook framing, captions, pacing, and `-14.5 LUFS` audio loudness.
