# Cursor task: generate the deep storytelling voices

Goal: every line in `docs/VOIX.md` becomes `public/voices/<id>.mp3`, spoken by ONE deep, slow, warm French documentary voice (narrator and guide are the same man: that is the twist). The site already plays `/voices/<id>.mp3` when the file exists (`src/core/speak.ts`), so no app code changes are needed.

## Do this
1. Write `scripts/tts-voices.py` (Python 3, run with `python scripts/tts-voices.py`). Do NOT add any npm package.
   - Install once: `pip install edge-tts` (free Microsoft neural voices, no key). Needs `ffmpeg` on PATH.
   - Parse `docs/VOIX.md`: each line looks like ``12. `r2-past-1` (Le guide, quiet, no joke) : Text…``. Extract `id`, the tone in parentheses, and the text after ` : `.
   - Voice: `fr-FR-HenriNeural` (deep male). If it sounds thin, try `fr-FR-RemyMultilingualNeural` and keep the better one.
   - Base prosody: `rate="-14%"`, `pitch="-6Hz"`. Map the tone words:
     - `slow`, `quiet`, `close`, `gentle`, `no joke` → rate -22%, pitch -9Hz
     - `urgent`, `worried`, `breaking off` → rate -4%, pitch -4Hz
     - `amused`, `light`, `dry humour`, `ironic` → rate -10%, pitch -3Hz
   - Make it breathe: before synthesis, replace `. ` with `. … ` and ` : ` with ` … ` for narrator lines (`nar-*`), so there are real pauses. Keep `…` already in the text.
2. Post-process every file with ffmpeg so it sounds like a film narrator, not a GPS:
   ```
   ffmpeg -y -i raw.mp3 -af "asetrate=24000*0.94,aresample=44100,atempo=1.064,bass=g=4:f=110,equalizer=f=3500:t=q:w=1:g=-2,aecho=0.8:0.55:40|70:0.12|0.07,acompressor=threshold=-18dB:ratio=3:attack=10:release=200,loudnorm=I=-16:TP=-1.5:LRA=7,apad=pad_dur=0.25" -ac 1 -ar 44100 -b:a 96k public/voices/<id>.mp3
   ```
   - `asetrate*0.94` + `atempo` lowers the voice by about one semitone without slowing it: deeper and warmer.
   - `bass` adds chest, the small `aecho` is a room (no cathedral), `loudnorm` makes all lines equally loud.
3. Generate the 16 demo-path lines first (`nar-1 nar-2 nar-3 nar-4 cur-1 cur-2 ticket r4-past r4-door r4-done r3-past r3-door r3-done letter-ask letter-sealed office-read`), with a `--only` flag. Then the rest with no flag.
4. Skip ids whose file already exists unless `--force` (a human recording must never be overwritten).
5. Each file under 400 KB. Print a table: id, seconds, KB.
6. Add `"voices:tts": "python scripts/tts-voices.py"` to package.json scripts. Write one line in `docs/DECISIONS.md`: voices generated with edge-tts (fr-FR-HenriNeural), post-processed with ffmpeg, replaceable by a human recording with the same file names.

## Check
- `npm run dev`, enter the museum: `nar-1` plays over the opening, the subtitles still match.
- Listen to `nar-1`, `cur-1`, `r2-past-1`, `r2-done`: deep, slow, no robotic edges, no clipping. If it sounds metallic, lower `asetrate` factor to 0.96 and remove `aecho`.
- `npm run check` passes. Commit: `voices: deep narrator voice for every line (edge-tts + ffmpeg)`.
