# HANDOFF: read this file first, then continue

Night of 3–4 December 2026, Nuit de l'Info. Deadline: **Friday 4 December, 08:01**. Team: ya_swaya7. Repo: github.com/rayenbrh (Dernier Croissant).

## Where things are
- **Branch `main`**: the last state that builds and passes `npm run check`. That is commit "awel taswira … + es-sa9ifa el kbira" (prompts 03 and 04: exterior, hall).
- **Branch `v3-wip`** (this commit): everything after that. **It may not compile yet.** See "First thing to do".
- **The current brief is `prompts-v3/`** (copied from `next step/prompts-v3`). Read `prompts-v3/V3.md` fully; it is the one design file. Prompts are A → B → C → D. Ignore the old `prompts/` (05–14) and the old Selma, wings, Grand Oubli and recall story: V3 replaces them.

## Done in `v3-wip` (prompt A, mostly written, not yet type-checked)
- `src/core/progress.ts` is the V3 model, pure and tested in `progress.test.ts`; `src/core/visit.ts` re-exports it.
  - It has the `VISIT` table, phases `past → glitch → challenge → restored`, memory = 20 % per restored room, `recordChoice` (first value only), fragments, ticket name ≤ 30, letter ≤ 500, `juryDefaults`, and the new storage key `…:visit:v3`.
  - The team types (`TrialId`, `Level`, …) are kept for contract v1.
- `src/core/store.ts`: actions setName, setPhase, restore, choose, fragment, see, writeLetter, reveal, restart, and so on. Settings gained volVoice, volFx, volAmbience and subtitles. Blocked storage falls back to memory (`storageWorks`).
- `src/core/roomContext.ts`: `unlock` = the trial's room is restored. `complete` restores the room. There is a new `onExit` option.
- `src/core/reactions.ts` (pure, tested) and `src/museum/reactions.ts` (wiring, mute rules).
- `src/content/voices.json`: all V3 lines (narrator `nar-*`, guide `cur-*`, `r1..r5-past/door/done/frag`, letter and office lines, `re-*` reactions); the team lines are kept. `docs/VOIX.md` was regenerated as the recording sheet.
- `src/content/texts.ts` (V3 UI words); `writing.test.ts` now allows 14 words per sentence.
- `src/content/rooms.ts`: titles renamed to La Santé, L'IA générative, Le Climat and Le Bureau.
- Deleted: story.ts, StoryOverlays, Finale, Quiz (museum), unlock.ts, exhibits.tsx, mapUi.ts, core/fading.ts, Overlays.tsx, DevOubli, DevToolbar.
- New UI files:
  - `src/museum/Paperwork.tsx`: TicketDesk (name), TicketCorner (punches), AudioGuide (3 volumes, subtitles, language, glitch level, transcript, nouvelle visite), FoldedPlan (5 rooms, gallery, Privé), Notebook, DoorPlaque (stations d1..d5 and prive), JuryMenu (`?jury=1`).
  - `src/museum/Welcome.tsx`: opening, intro, then in the hall the narrator word by word and the guide stepping into the light; the gallery sheet; idle and tab reactions.
  - `src/museum/RoomOverlay.tsx`: VisitRoomOverlay (past → « Ouvrir 2046 » glitch → « Relever le défi » → ChallengeSlot with the team Project or a « Restaurer le souvenir » stand-in, « Quitter » always visible → restored, with lines and the fragment). Also `restoreRoom()`.
  - `src/museum/Office.tsx`: letter → seal → old letter (6 s of silence) → office → end (download ticket PNG, credits); `?jury=1&scene=fin`.
  - `src/museum/Curator.tsx`: 3D guide, backlit, with head turn and gesture; `useCurator.lit`.
  - `src/museum/spaces/bureau.tsx`: the office set at futur-3, with relics lit one by one.
- Hall (`spaces/hall.tsx`): five synapse doors on the arc (`HALL.doors`, angles −120..120), « Privé » door, gallery on the arc, ticket counter in the vestibule, chandelier with 5 branches (84 bulbs each), the guide at `HALL.curator`. Selma, the visitors and the slips are removed.
- Hall stations (`spaces/index.ts`): hall-1, hall-2, centre, d1..d5, gallery, prive, back (on return from a room).
- Router: `/galerie`. `/salle/N` opens the matching room on its challenge (handled in `Museum.tsx`).
- `src/pages/PlanPage.tsx` was rewritten for V3, and Credits was updated.
- Paper CSS: `src/kit/paper/paper.css` (V3 section at the end). Sound: `src/core/audio.ts` (buses, per-space reverb, volumes, theme).

## First thing to do
1. `npm run typecheck`, then `npm run lint`, then `npm test`. Fix the errors: imports left over from the deleted files, unused imports, type mismatches. Likely spots:
   - `src/pages/Studio.tsx` (uses `TrialRoom3D` and the old hall stations);
   - `src/museum/RoomScene.tsx` (`branchAccent[room.branch]` is fine);
   - `src/kit/index.ts` exports;
   - `src/museum/spaces/hall.tsx` (unused imports such as RopeBarrier, LightShaft, playCue, mergeAll);
   - `src/core/progress.test.ts`;
   - `scripts/shots.mjs` station names for the hall.
2. `npm run check`. Then walk it from a fresh browser: click → film or prologue → causeway → door → hall-1 ticket desk → reveal → narrator → guide → a door (plan with P) → room → Ouvrir 2046 → défi → restored → … → Privé → letter → reveal → end. Then reload in the middle.
3. Merge `v3-wip` into `main` once `npm run check` passes.

## Still to do after A
- **B** (`prompts-v3/B-el-5-byout.md`): the five room sets (RoomShell, TimeRail slider recording the first year, Exhibits, GlitchDoor, per-room sets). The rooms currently use the old temporary sets (`RoomScene.MemoryRoom3D`).
- **C**: the challenges « Contenir l'épidémie » (room 2) and « La chaise vide » (room 4); the stand-in button is used for now. Then reactions on hover, slider and look; sound per space; the gallery corridor.
- **D**: edge cases, `/plan`, EN/AR, polish, README, DEMO, tag `v1.0`.
- Handwriting font: only a system cursive fallback for now; no OFL font file is included.

## How the work was run on this PC
The agent edited code in a cloud container and sent a tar plus `tools/task.cmd`, which `tools/run/watch.bat` executed. You can skip all of that: work directly in `C:\Users\bassem_99\Desktop\dernier-croissant\dernier-croissant`. `git push` from cmd hangs on login, so push with GitHub Desktop.
