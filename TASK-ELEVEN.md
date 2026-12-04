# Cursor task: put the ElevenLabs voices in the site

The person only generates the batches in ElevenLabs and drops the downloads in `voices-eleven/in/`.
You do everything else. Work in this repo, branch `v3-wip`. No push. Do not touch the API key: there is none
in this flow, ElevenLabs is used in its website.

## What exists
- 140 lines, 7 batches (two at most per voice): `docs/VOIX.md` (92 lines), `docs/VOIX-EXTRA.md` (22 lines the game
  says through `say(text)`: office nudge, croupière hints, inspector reasons and doubts) and the 26 object labels of
  `src/content/rooms.ts` (ids `c-<cartel id>`, read by the guide as an audioguide while a label is open, no subtitle).
  Do not change the French text. After any text change, run `npm run voices:batches` again: it also rewrites
  `src/content/voice-lines.json`, the list the site plays from, and `say(text)` finds a recording by its exact text.
- `npm run voices:batches`: writes `voices-eleven/batches/*.txt` (Eleven v3, emotion tags from the direction,
  `[long pause]` between lines), `*.v2.txt` (Multilingual v2 fallback), `voices-eleven/manifest.json` (ids in order)
  and `voices-eleven/README.md` (which voice, which batch). `--missing` only lines with no mp3 yet.
- `npm run voices:cut`: for each file in `voices-eleven/in/` named like a batch (`guide-01.mp3`), finds the
  pauses, cuts one file per line, names it by id, trims, fades, mono 44.1 kHz 96 kb/s, -18 LUFS, writes
  `public/voices/<id>.mp3`, keeps the old file once in `public/voices-backup/before-eleven/`, writes
  `voices-eleven/report.md`. A file named by an id (`r2-door.mp3`) is one line redone alone.
  `--dry` shows the cuts without writing.
- It refuses a batch (writes nothing for it, exit code 2) when the number of lines heard is wrong or a piece is
  far too short or long for its words. It names the batch to generate again.

## Each time the person says "batch(es) dropped"
1. `npm run voices:cut -- --dry`. Read the output.
2. Refused batch: tell the person, in one line, which batch to generate again and why (the output says it).
   Do not try to cut it by hand. If only one line of the batch is wrong, ask for that line alone (paste its
   line from the batch file into ElevenLabs, save as `<id>.mp3`).
3. Accepted: `npm run voices:cut`. Then check every new file:
   - duration plausible for its text (about 12 to 18 characters per second);
   - first and last word not clipped (ffmpeg `silencedetect` at the start and end, or listen);
   - no `[long pause]`, tag or breath read aloud at the edges.
   The timing check cannot catch a line replaced by another of the same length: listen to the first
   second of each file of the batch, or play them in the site (below).
4. Play them in the site (`npm run dev`, click Entrer once for sound): the prologue for `nar-*`, a room for
   `r*-*`, the inspector room for `s2-*`, the roulette for `s1-*`, the office for `letter-*`/`office-*`.
   The subtitle shown must be the line heard.
5. Every id in `src/content/voice-lines.json` is known to the site. New ids (59 to 92 in VOIX.md, `s2-q*`, `s2-re-*`, `s2-pen`, `s2-v-*`, `s1-first`, `s1-lost`, `s1-clue`,
   `s1-done-*`, `s1-won`): check `TASK-VOICES-2.md`. Each must be triggered by the game through `speak(id)`
   or the `say()` text-to-id map in `src/core/speak.ts`. If a line has a file but nothing plays it, wire it.
6. `npm run check` must pass.
7. Commit only `public/voices/*.mp3`, `public/voices-backup/before-eleven/`, and code you changed.
   Never commit `voices-eleven/in/` (ignored). Message: `Voices: ElevenLabs batch <names>`. No push.

## Rules
- Same voice and same settings for every batch of a character, or the visit changes voice between rooms.
- The narrator and the guide are the same voice (narrator a little slower and closer).
- Never change a line's text to make a cut work. Never rename a file to a different id.
- If v3 reads the tags aloud or ignores `[long pause]` (pieces glued together), switch that batch to its
  `.v2.txt` file with Multilingual v2 and say so.
