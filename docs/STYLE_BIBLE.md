# ROBLOXMAN Style Bible

Measured production baseline synthesized from:
- `@ItsBaseplate` & `@JustStudsStudios` (eerie night horror / doppelganger / phone-text hooks)
- `@husshero` & `@DroxRobloxs` (basketball court comedy / absurd rule loops / hype pacing)
- `@inthistown991` & `@MoStoriezz` ("In this town…" rule-world stories / twist callbacks)
- `@RoStoriezYT`, `@HenreeeBlox` & `@Wuiby` (emotional golden-hour twists / heartfelt family stories)

## 1. Story Formula
- **0–3s Hook**: State an impossible world rule matter-of-factly (*"In this town, …"* or *"At 3 AM, I got a text from my own number."*). Frame 0 MUST show a centered R6 character actively demonstrating the rule.
- **Setup**: Named characters, concrete objects/numbers (`$1,000,000`, `50 points`, `3 knocks`, `1 red balloon`), and a recurring quirk.
- **Escalation**: Stay inside 1–3 cohesive sets (re-framed from new angles) rather than jumping randomly.
- **Twist / Button**: Flip a detail planted in scene 1–2. End cleanly on a memorable punchline, eerie reveal, or loop back to the opening line.

## 2. Characters (Classic R6)
- Proportions: Legs `1×2×1`, torso `2×2×1`, arms `1×2×1`, rounded bevel head `1.22` cubed.
- Signature contrast: Hero wears **Red Hoodie (`#D92B2B`)** with backward cap; Rival/Best Friend wears **Blue Hoodie (`#1E6BD6`)**; Roles read from ONE silhouette prop (Mayor top hat, Police cap, Mom apron/bun, Grandpa glasses).
- Faces: Keep resting faces expressive (`smug`, `deadpan`, `suspicious`, `happy`). Save `shock` / `panic` / `eerie_smile` / `no_face` for key story turns.

## 3. Camera & Pacing
- Vertical **9:16** (`1080×1920`, **30 fps**).
- Player-camera framing slightly above eye level (`player_medium` / `player_wide`, FOV 44–54°) keeps the town world visible; switch to `closeup_face` (FOV 36°), `dramatic_low`, `dutch_horror`, or `pull_back_reveal` on reveals.
- Keep the camera **always gently moving**; never hold a frozen shot over 3 seconds.

## 4. Voice & Mastering
- Close-mic, crisp storyteller delivery: **3.5–4.7 words/sec** (comedy), **3.2–4.2 wps** (eerie horror), **3.3–4.3 wps** (emotional).
- No awkward pauses longer than `0.5–0.8s`.
- EQ: highpass `85Hz`, `-1.5dB @ 220Hz`, `+2.6dB @ 3.2kHz`, `+1.4dB @ 6.8kHz`, 3.2:1 compression.
- Final loudness: **-14.5 LUFS** integrated, **-1.0 dBTP** true peak.

## 5. Music & SFX
- Music sits **-10.5 to -12.0 dB** under the voice with automatic sidechain ducking.
- Switch music mood on the twist (e.g., `quirky_town` → `tension_rise`, or `eerie_musicbox` → `tension_rise` + `bass_hit`).
- Pair every visual action or cut with a crisp SFX (`whoosh`, `pop`, `bounce`, `rim_clank`, `swish`, `knock`, `door_creak`, `phone_buzz`, `heartbeat`, `riser`, `vine_boom`, `bass_hit`).

## 6. Captions
- Font: **Montserrat Black** (`fonts/Montserrat-Black.ttf`), ALL CAPS, thick black stroke (`9–11px`) + soft drop shadow.
- Safe zone: Lower-third `y = 67%` (`classic_shorts`, 1–3 words) or `y = 62%` (`punch_center`, 1 word).
- Color hierarchy: White base → **Yellow `#FFE01B`** active pop → **Red `#FF3B3B`** danger/twist keywords → **Cyan `#38E8FF`** money/numbers/magic keywords.
- Pop bounce easing: `0.92 → 1.16 → 1.00` over `160ms`.
