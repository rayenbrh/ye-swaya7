# Split of the remaining work: Cursor builds, Claude checks

State on 4 Dec, ~01:00: branch `v3-wip`, prompt A done, `npm run check` passes.
Left: prompt B (5 rooms), C (2 challenges, reactions wiring, sound, gallery), D (edge cases, /plan, polish, ship).

## The rule
- **Cursor does all the building** (big files, 3D sets, challenges, sound, CSS). It has no hard limit, so it carries the weight.
- **Claude only checks and unblocks**: after each Cursor task, run `npm run check`, walk the path in the browser, fix the 1–2 things that block, merge. Short sessions, low cost.
- One task at a time in Cursor, in the order below. Each task touches **its own files only**, so nothing collides.
- After each task: Cursor commits on `v3-wip`. Push with GitHub Desktop (cmd push hangs).

## How to run a task in Cursor
Open the folder `dernier-croissant/dernier-croissant` in Cursor, Agent mode, strongest model. Paste:

> Read `prompts-v3/V3.md` fully, then `TASKS-CURSOR.md`, and do task **C1** to the end without asking. Touch only the files listed for it. Run `npm run typecheck` and `npx vitest run` until both pass, then `npm run check`. Commit on branch `v3-wip` with the message given.

Then tell Claude: « check C1 ».

---

## C1 · Room machine (Cursor) — ~45 min
Prompt B section 1 (`prompts-v3/B-el-5-byout.md`).
Files: new `src/rooms/memoires/RoomShell.tsx`, `TimeRail.tsx`, `Exhibit.tsx`, `GlitchDoor.tsx`, `useRoomVisit.ts`; edit `src/museum/RoomScene.tsx` to use the shell; reuse the existing `ChallengeSlot`/restore in `src/museum/RoomOverlay.tsx` (do not duplicate it).
Phases/state come from `src/core/progress.ts` + `src/core/store.ts` (already done, do not rewrite). `TimeRail` records the first year via `store.choose`.
Commit: `el makina mta3 el byout el khamsa`

## C2 · Rooms 1, 3, 5 (Cursor) — ~1 h 30
Prompt B section 2, rooms 1 (`futur-1`), 3 (`futur-2`), 5 (`passe-1`). One file each in `src/rooms/memoires/`, lazy-loaded, ≤ 220 lines, ≤ 120 draw calls. Choices and fragments exactly as the V3.md table.
One commit per room: `bit 1: ekher scroll`, `bit 3: 3echrin watt`, `bit 5: sodfa behya`.

## C3 · Rooms 2, 4 (Cursor) — ~1 h
Same, rooms 2 (`passe-2`) and 4 (`passe-3`). Commits: `bit 2: el bit el fergha`, `bit 4: korsi 2100`.

## C4 · The two challenges (Cursor) — ~1 h
Prompt C parts 1 and 2: `src/rooms/confinement/` and `src/rooms/chaise/`, contract v1 (`docs/CONTRACT.md`), pure tested model. Register them where the team rooms are registered (grep `salle-1-hasard` in `src/museum`).
Commits: `ta7addi 1: wa99ef el waba`, `ta7addi 2: el korsi el feragh`.

## C5 · Sound + reactions wiring (Cursor) — ~45 min
Prompt C parts 3 and 4. `src/core/reactions.ts` and `src/museum/reactions.ts` already exist and are tested: **only wire the missing events** (hover, slider fast/back, same object ×4, look around). Sound in `src/core/audio.ts` (split if > 400 lines). Skip `npm run voix` if short on time.
Commits: `el guide y7es bik`, `el sout yejri fel mokh`.

## C6 · Gallery + /plan (Cursor) — ~45 min
Prompt C part 5 (gallery corridor at `galerie`) and prompt D part 4 (`src/pages/PlanPage.tsx` already rewritten: add slider, objects, challenge links, letter).
Commits: `3echrin lila`, `plan bla 3D`.

## C7 · Polish pass (Cursor) — whatever time is left, stop at 06:30
Prompt D parts 3 and 6: edge cases (name `<script>`, Arabic, emoji, empty/500-char letter, storage blocked, reload in each phase, no WebGL → `/plan`), then the weakest pictures. EN/AR (D part 5) only if before 05:30.

---

## Claude's part (short sessions, in this chat)
| When | Claude does |
|---|---|
| After each C-task | `npm run check`, walk the path in the browser, fix what blocks, commit `fix: …` |
| After C3 | Merge `v3-wip` → `main` if green (main stays deployable) |
| After C4 | Wire-check: complete / leave / crash for all 5 challenges, `/salle/1..3`, `?jury=1` |
| 06:30 | Prompt D part 1 + 7: team `BRIEF.md`, README, `docs/DEMO.md`, credits, `api/ai.ts` limits, tag `v1.0`, deploy check |

## If time runs out (cut in this order)
C7 EN/AR → C6 gallery → C5 sound (keep subtitles) → room 4 set simplified → room 2 set simplified. Never cut C1, C4's stand-in button, or the letter/reveal/office (already done).
