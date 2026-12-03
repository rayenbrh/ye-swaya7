# Prompt C: two challenges, a living curator, sound

You are the gameplay and sound engineer. Work to the end without asking.

**Budget rules:** same as prompt A. Two screenshot runs. Four commits. Do the parts in order: each is complete alone.

**Read:** `prompts-v3/V3.md`, `src/rooms/memoires/RoomShell.tsx`, `src/core/{audio,speak,visit}.ts`, `docs/CONTRACT.md`.

1. **« Contenir l'épidémie »** (`src/rooms/confinement/`, room 2). Same module contract as the teams. A paper map of a city, 12 districts linked by streets, pure tested model. Eight turns, never timed, one action per turn: capteurs dans les eaux usées, partager le génome, concevoir le vaccin (needs the genome), vacciner un quartier. Everything in words as well as colour. Three endings, all restore; the best says how close it came. Sober: no score, no victory sound, numbers of people never turned into points.
   Commit: `ta7addi 1: wa99ef el waba`
2. **« La chaise vide »** (`src/rooms/chaise/`, room 4). You sit, three motions are read, vote pour, contre or « je demande pourquoi ». Each vote changes a small model of 2100 on the table (shore, trees, lit windows) and gives one honest sentence on the cost and the gain. The votes are recorded for the office.
   Commit: `ta7addi 2: el korsi el feragh`
3. **Reaction engine** (`src/core/reactions.ts`, pure, tested). Events → pool → line. Cooldown 9 s, each line once per visit, empty pool = silence, priorities (door and challenge > click > slider > hover > look > idle), a higher one may interrupt a lower one, muted in challenges, in the past halves of Santé and Climat, and from the letter on. Wire all events of V3.md; on touch, tap replaces hover. The curator turns his head when he speaks.
   Commit: `el guide y7es bik`
4. **Sound**, all made with Web Audio, no file to download, in `src/core/audio.ts` (split it if over 400 lines). Three buses: voix, effets, ambiance; voice lowers ambience. Ambience per space: water and far bell, hall echo, city, heart monitor that stops then birds, server hum that stops at the bulb, waves, music box, distant applause, silence in the office. Effects: steps by floor, year tick, drawer, paper, glass, stamp and wax, ticket printer, crackle and tape rewind for the glitch, warm chime for the restore, a note that rises at each 20 %. Soft, close, never a game beep. Each important sound has a visual sign.
   If voice files exist in `public/voices/`, they play; otherwise text only. Add `npm run voix -- <file.wav>`: cuts one recording into the numbered lines of `docs/VOIX.md` with ffmpeg silence detection.
   Commit: `el sout yejri fel mokh`
5. **Gallery « 20 ans de Nuit de l'Info »**: curved dark corridor, one moon lamp per edition from thin to full, year and theme from the existing `expo` data. A theme with no confirmed source says « archives manquantes ». Banner « Ferme à l'aube ». The last lamp is 2031. Optional quiz of 4 questions in paper form.
   Commit: `3echrin lila`
Push after every commit.
