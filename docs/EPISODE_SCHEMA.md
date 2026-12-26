# Episode JSON Schema Reference

Every episode is a single JSON file validated by `robloxman/schema.py`.

## Top-Level Fields
- `id` (string, required): slug matching `^[a-z0-9_-]+$`
- `title` (string, required): display title
- `style` (required): `town_day` | `huss_court` | `eerie_night` | `golden_drama`
- `voice` (optional): `town_story` | `huss_hype` | `baseplate_eerie` | `warm_drama`
- `caption_style` (optional): `classic_shorts` | `punch_center`
- `music` (optional): `quirky_town` | `eerie_musicbox` | `sad_piano` | `tension_rise` | `none`
- `music_gain_db` (optional): float `-30..0` (default from style)
- `music_custom` (optional): path to custom `.mp3`/`.wav` file
- `fps` (optional): `24` | `30` | `60` (default `30`)
- `cast` (object, required): map of `actor_id` → `{ archetype, name?, shirt?, pants?, skin?, hair?, hair_style?, accessory?, default_face?, scale? }`
- `scenes` (array, required): ordered list of story beats

## Scene Fields
- `id` (string, required)
- `set` (required): `town_street` | `basketball_court` | `living_room` | `bedroom_night` | `school_hallway` | `rooftop_dusk` | `dark_alley`
- `lighting` (optional): `town_day` | `golden_hour` | `eerie_night` | `warm_interior` | `danger_red`
- `music` (optional): override music mood starting at this scene (smooth crossfade!)
- `text` (string, required): exact spoken narration for this scene
- `camera` (optional): `player_medium` | `player_wide` | `closeup_face` | `dramatic_low` | `high_drone` | `over_shoulder` | `whip_push` | `slow_push_in` | `pull_back_reveal` | `orbit_hero` | `dutch_horror` | `pov_walk`
- `focus_character` (optional): actor ID the camera tracks
- `actors` (array): `{ id, pos: [x,y,z], move_to?: [x,y,z], rot_y?, pose?, face?, face_end?, talking?, prop? }`
- `props` (array): `{ type: "basketball"|"balloon"|"cash_stack"|"stopwatch"|"box", pos?, target?, color?, scale?, grow_to?, attach_to? }`
- `sfx` (array): `{ name, at: 0.0..1.0, gain_db? }`
- `sticker` (object): `{ text, style: "comic"|"timecard"|"phone"|"counter"|"alert", at: 0.0..1.0, duration?, pos: "top"|"upper_right"|"upper_left"|"center" }`
- `fx` (array): `flash_white`, `flash_red`, `shake`, `vignette_heavy`, `speed_lines`, `rain`, `flicker`, `zoom_punch`, `blackout_end`
- `highlight_words` / `alert_words` (array): per-scene extra Cyan / Red caption highlight words
- `extras_count` (int): background town walkers (default 3 outdoors, 0 indoors)
- `pad_after` (float): breathing gap after scene speech in seconds (default `0.08`)
