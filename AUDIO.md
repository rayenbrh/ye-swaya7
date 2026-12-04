# Audio: every file the film needs

Everything is optional: a missing file falls back to the sound made in code (or silence for voices, with subtitles).
Format: **MP3, 44.1 kHz, mono for voices, stereo for the rest.** Keep each under 400 KB (ambiences under 1.2 MB, they loop).
Names are exact. Drop them in the folders below, nothing else to do.

## 1 · Voices → `public/voices/<id>.mp3` (the most important)
One deep, calm, documentary voice for the narrator AND the guide (they are the same person: that is the twist).
The full numbered script is **`docs/VOIX.md`** (58 lines, with tone notes). Record it in one go in a quiet room, 2 s of silence between lines, then:
`npm run voix -- my-recording.wav` cuts it into `public/voices/nar-1.mp3`, `cur-1.mp3`, … automatically (needs ffmpeg).
**If short on time, record only these 16** (the demo path): `nar-1 nar-2 nar-3 nar-4 cur-1 cur-2 ticket r4-past r4-door r4-done r3-past r3-door r3-done letter-ask letter-sealed office-read`.
Tips: phone 20 cm from the mouth, inside a wardrobe full of clothes (kills echo), slow, half a smile on the guide's lines, no smile on Santé.

## 2 · Music and stingers → `public/audio/<name>.mp3`
Free sources: Pixabay Music / Pixabay Sound Effects (no attribution needed), freesound.org (CC0 filter). Write each source in `docs/SOURCES-AUDIO.md`.

| File | What it is | Length | Search words |
|---|---|---|---|
| `theme` | The museum theme: slow piano or music box, melancholic, 5–6 notes that can loop | 60–90 s loop | "melancholic piano ambient", "music box lullaby slow" |
| `opening` | The first click: a deep cinematic swell, like a film studio intro | 6–8 s | "cinematic intro swell", "deep boom rise" |
| `transition` | Between two rooms: an airy whoosh with a soft low hit at the end | 2–3 s | "cinematic whoosh transition soft" |
| `title` | Under the room title card: one low piano note or bowed string, reverb | 3–4 s | "single piano note reverb", "cello drone short" |
| `glitch` | 2046 breaking: tape rewind + digital crackle + short static | 1.5–2.5 s | "tape rewind glitch", "vhs glitch static" |
| `restore` | The memory comes back: warm rising shimmer ending in a soft chime | 2–3 s | "magic shimmer rise", "warm chime reveal" |
| `year-tick` | One soft mechanical click (the year slider) | < 0.2 s | "soft mechanical click", "clock tick soft" |
| `seal` | Wax seal pressed on paper | ~1 s | "wax seal stamp" |
| `drawer` | Old wooden drawer opening | ~1.5 s | "wooden drawer open" |
| `reveal` | NOT music. Room tone only: almost silent air, very low, for the 6 s of the old letter | 8 s | "room tone quiet" |
| `ending` | The credits: the theme, fuller, piano + strings, ends on a held note | 40–60 s | "emotional piano strings ending" |

## 3 · Ambiences → `public/audio/amb-<space>.mp3` (loops, very quiet under everything)
| File | Space | Search words |
|---|---|---|
| `amb-exterior` | Night water, far bell, wind | "night lake ambience", "distant bell" |
| `amb-hall` | Big stone hall, distant footsteps, soft hum | "museum hall ambience", "cathedral room tone" |
| `amb-r1` | Distant city at night, faint notifications | "city night ambience distant" |
| `amb-r2` | Hospital monitor then silence, faint birds | "heart monitor slow", "morning birds distant" |
| `amb-r3` | Server room hum | "server room hum" |
| `amb-r4` | Waves on a shore, calm | "calm waves ambience" |
| `amb-r5` | Old wooden cabinet, clock ticking, creaks | "old house clock ticking ambience" |
| `amb-office` | Almost nothing: a clock, a lamp buzz | "quiet room clock" |

## Order if time is short
1. The 16 demo voices. 2. `transition`, `glitch`, `restore`, `title`. 3. `theme` and `opening`. 4. Ambiences.
