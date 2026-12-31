# ROBLOXMAN

**End-to-end 9:16 R6 Roblox storytelling Shorts studio — built in pure Python, Three.js, Playwright, and FFmpeg.**

Generate viral-style vertical Roblox Shorts (`1080×1920`, `30fps`, H.264/AAC) with **zero paid APIs**, **zero Roblox Studio required**, and **zero AI video generation credits**. Everything is deterministic, code-driven, and locked to the signature visual, audio, caption, and character style shared by:

![ROBLOXMAN 12-Scene Rendered Preview](docs/preview_sheet.png)

![ROBLOXMAN Boxy-Roundy R6 Character Lineup](docs/character_lineup.png)

| Channel | Signature Flavor Mapped in `ROBLOXMAN` | Preset |
|---|---|---|
| `@ItsBaseplate` | Eerie deadpan narrator, night streetlights, doppelganger twists, music-box → bass hit | `eerie_night` |
| `@JustStudsStudios` | Suspenseful phone-text hooks, moody interiors, punch-word captions | `eerie_night` |
| `@husshero` | Kid in Red vs Kid in Blue, outdoor basketball court, brisk comedy pacing, `HUSS!` gags | `huss_court` |
| `@inthistown991` | "In this town…" rule-world premise, clean player camera, twist callbacks | `town_day` |
| `@DroxRobloxs` | High-energy comedic pacing, punchy zooms, meme-timed SFX | `huss_court` |
| `@RoStoriezYT` | Warm emotional storytelling, golden-hour light, felt-piano ending | `golden_drama` |
| `@HenreeeBlox` | Heartfelt "In this world…" premises, character close-up reactions | `golden_drama` |
| `@Wuiby` | Crisp relatable Roblox POV & sibling storytelling | `golden_drama` |
| `@MoStoriezz` | Fast-paced R6 town storytelling with bold yellow-pop captions | `town_day` |
| `@Kipstoriess` | Sharp-edged classic R6, layered hair, minimalist faces, twilight village/warm hearth interiors, sculpted ogre chef, clean 1-word sentence-case captions (`-17 LUFS`) | `kipstoriess` |

---

## What's Locked In (Exact Style Pipeline)

1. **Classic R6 Blocky Characters (`engine/characters.js`, `engine/faces.js`)**
   - True R6 proportions (rounded bevel head, 2×2×1 torso, articulated shoulders/hips/neck)
   - Procedural hoodie/drawstring/tie/apron textures + messy/fluffy/bun/neat blocky hair + backward cap, mayor top hat, police cap, glasses
   - **17 crisp 512×512 canvas-drawn decal expressions** (`neutral`, `smug`, `happy`, `laugh`, `shock`, `panic`, `sad`, `cry`, `angry`, `suspicious`, `deadpan`, `blink`, `wink`, `creep`, `eerie_smile`, `no_face`, `sleep`) with automatic blinking and talking lip-sync
   - **20 procedural poses & animations** (`idle`, `talk`, `walk`, `run`, `jump`, `shoot_ball`, `dribble`, `wave`, `point`, `shrug`, `panic_hands`, `hands_on_head`, `sad_slump`, `look_back`, `sit`, `dance`, `fall`, `creep_reach`, `hold_phone`, `hold_balloon`)

2. **7 Authentic Classic Roblox 3D Sets (`engine/sets.js`, `engine/textures.js`)**
   - Procedural studded grass baseplates, brick walls, siding, wood planks, asphalt crosswalks, painted court keys, checkerboard tile, passing blocky cars, drifting clouds, warm streetlamps, and town extras
   - Sets: `town_street`, `basketball_court`, `living_room`, `bedroom_night`, `school_hallway`, `rooftop_dusk`, `dark_alley`
   - Story props: bouncing/shooting `basketball`, growing glossy `balloon`, glowing `phone`, `cash_stack`, `stopwatch`, `box`
   - Lighting moods: `town_day`, `golden_hour`, `eerie_night`, `warm_interior`, `danger_red`, `fantasy_paradise`, `gaming_neon`, `storybook_twilight`, `storybook_warm`
   - Supports both rounded-bevel R6 (`character_style: "rounded"`) and classic sharp-edged matte R6 (`character_style: "sharp"`) plus sculpted `storybook_ogre` & `purple_monster` rigs
   - **12 camera styles** + post-FX (`flash_white`, `flash_red`, `shake`, `vignette_heavy`, `speed_lines`, `rain`, `flicker`, `zoom_punch`, `blackout_end`)

3. **Storyteller Voice + Exact Word Timestamps (`robloxman/tts.py`)**
   - Zero-API-key **Edge-TTS** (`WordBoundary` timestamps built in!) tuned to brisk viral cadence:
     - `town_story` (`en-US-AndrewNeural`, `+14%`)
     - `kip_story` (`en-US-GuyNeural`, `+16%`, `+8Hz` — `@Kipstoriess` fast youthful storyteller)
     - `huss_hype` (`en-US-GuyNeural`, `+20%`, `+3Hz`)
     - `baseplate_eerie` (`en-US-ChristopherNeural`, `+10%`, `-3Hz`)
     - `warm_drama` (`en-US-BrianMultilingualNeural`, `+10%`, `-1Hz`)
   - Auto silence-trimming + broadcast EQ/compression + optional **ElevenLabs** API key hook (`ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID`) or offline CI mode (`--tts offline`).

4. **Procedural Royalty-Free Music & 31 Punchy SFX (`robloxman/audio_engine.py`, `robloxman/mix.py`)**
   - 7 synthesized stereo music beds with automatic mood switching across scenes & voice sidechain ducking: `quirky_town`, `eerie_musicbox`, `sad_piano`, `tension_rise`, `tekk_boss_slowed`, `paradise_fun`, `storybook_mystery`
   - 31 synthesized foley & Shorts SFX (incl. `gulp`, `splash`, `boing`, `books_drop`, `pot_break`, `chain_drag`, `tray_clatter`, `bell_freeze`, `whistle`)
   - Final mix mastered with **EBU R128 `loudnorm`** to **-14.5 LUFS** / **-1.0 dBTP** (or per-episode `target_lufs`, e.g., `-17.0` LUFS for `kipstoriess`).

5. **Viral Pop Captions & Comic Stickers (`robloxman/captions.py`)**
   - Bundled **Montserrat-Black** & **Montserrat-ExtraBold** fonts (identical on Linux/macOS/Windows)
   - `classic_shorts`: Lower-third safe zone, 1–3 words per chunk, thick black stroke + drop shadow, active word bounce in **Roblox Yellow (`#FFE01B`)**, alert words in **Red (`#FF3B3B`)**, money/magic/twist keywords in **Cyan (`#38E8FF`)**
   - `kipstoriess_word`: 1-word bold **sentence-case** captions with crisp white default, thin black outline, gentle pop, sparse red/mint/gold keyword highlights, no corner badge
   - `youtube_16x9`: Widescreen 16:9 YouTube storytelling captions with optional `channel_name` corner badge
   - `punch_center`: Single bold punch word for eerie horror emphasis
   - Built-in stickers: `comic`, `timecard`, `phone` (iMessage notification hook!), `counter`, `alert`
   - Exports both **captioned `.mp4`**, **clean caption-free `_clean.mp4`**, **`.srt`**, and a **`_contact_sheet.png`**!

6. **Automated Quality Gate (`robloxman/qa.py`)**
   - Verifies frame-0 hero presence, hook style, shot cadence, reusable set continuity, narrator words/sec, max pause gap, SFX density, resolution (`1080×1920` or episode `width×height`), codec (`h264/yuv420p`), and loudness (`target_lufs ±1.0 LUFS`).

---

## Architecture

```
episode.json ─► tts.py (voice + word timestamps)
             ─► audio_engine.py + mix.py (music + 22 SFX + sidechain duck + -14.5 LUFS)
             ─► engine/ (Three.js r160 R6 characters, faces, studded sets, 12 cameras)
                └─► renderer.py (Playwright headless WebGL)
                     └─► captions.py (Pillow RGBA pop captions + stickers)
                          └─► FFmpeg H.264/AAC mux ─► .mp4 + _clean.mp4 + .srt + contact_sheet.png
                               └─► qa.py (viral-baseline QA report)
```

---

## Quickstart

### Prerequisites
- Python **3.10+**
- `ffmpeg` & `ffprobe` on `PATH`
- Google Chrome / Chromium (or `playwright install chromium`)

### Install
```bash
git clone https://github.com/Anshuman-F2F/ROBLOXMAN.git
cd ROBLOXMAN
pip install -r requirements.txt
pip install -e .
```

### Render a Built-In Sample Episode
Three complete episodes are included (covering all 3 pillars of the 9 reference channels):

```bash
# 1. HussHero / InThisTown basketball comedy
robloxman build episodes/dont_say_huss.json

# 2. ItsBaseplate / JustStudsStudios eerie night horror
robloxman build episodes/text_from_myself.json

# 3. RoStoriez / HenreeeBlox / Wuiby golden-hour emotional twist
robloxman build episodes/the_balloon_lie.json
```

Outputs land in `out/<episode_id>/`:
- `<episode_id>.mp4` — final Short ready to upload
- `<episode_id>_clean.mp4` — raw 3D render + audio (no captions)
- `<episode_id>.srt` — synced subtitles
- `<episode_id>_contact_sheet.png` — frame grid across every scene
- `qa_report.json` — automated style & technical QA report

### Create Your Own Episode
```bash
robloxman new my_story --style eerie_night --title "In This Town Never Look Up"
robloxman preview episodes/my_story.json
robloxman build episodes/my_story.json
```

### CLI Commands
| Command | Description |
|---|---|
| `robloxman build <ep.json>` | Full build: TTS → mix → 3D render → captions → QA |
| `robloxman build <ep.json> --max-duration 5 --fps 24` | Fast 5-second draft preview render |
| `robloxman build <ep.json> --audio-only` | Generate voiceover, music, SFX & master WAV only |
| `robloxman new <name> --style <style>` | Scaffold a new episode JSON |
| `robloxman preview <ep.json>` | Start live interactive 3D scrubber in your browser |
| `robloxman validate episodes/*.json` | Validate JSON schema & cast cross-references |
| `robloxman assets` | Pre-generate all 22 procedural SFX WAVs |
| `robloxman presets` | Print all locked styles, voices, sets, music, and SFX |

---

## Documentation
- [docs/STYLE_BIBLE.md](docs/STYLE_BIBLE.md) — Measured style DNA from all 9 channels
- [docs/EPISODE_SCHEMA.md](docs/EPISODE_SCHEMA.md) — Full JSON field reference
- [SKILL.md](SKILL.md) — Drop-in prompt/skill guide for AI coding agents

---

## Fair Use & Trademark Notice
This project is an original open-source 3D storytelling toolkit built with procedural geometry, textures, audio, and code you own. It is not affiliated with, endorsed by, or sponsored by Roblox Corporation or any referenced YouTube channel. Use original scripts, voices, and assets you have the rights to publish.

## License
MIT © 2026 ROBLOXMAN Contributors
