# Le musée peint: same museum, painted instead of 3D (03:45 → 06:15)

The 3D sets are built from code primitives and will not look good by 08:01. **Same story, same rooms, same challenges, same letter and reveal. Only the background changes: each space is a painted image** (`public/painted/*.webp|jpg`, made by Gemini, see `IMAGES.md`).

**Key fact:** almost everything around the 3D is already plain HTML and works:
`VisitRoomOverlay` (phases past → glitch → challenge → restored, challenge slot, lines, fragment) in `src/museum/RoomOverlay.tsx`; `TicketDesk`, `TicketCorner`, `AudioGuideCorner`, `FoldedPlan`, `JuryMenu` in `src/museum/Paperwork.tsx`; `OfficeOverlay` (letter, seal, old letter reveal, office, end) in `src/museum/Office.tsx`; narrator and curator lines in `src/museum/Welcome.tsx`.
**So the job is: in `src/museum/Museum.tsx`, when painted mode is on, render a `PaintedBackdrop` instead of the `<World>` canvas, and keep every overlay.** Do not rewrite the overlays.

The 3D stays available: painted mode is the default; `?3d=1` (kept in the URL by navigation) gives the old 3D. `main` must keep working at every commit.

## P1 · The switch and the backdrop (~45 min) — commit `peint 1: el khalfiya`
1. `src/painted/mode.ts`: `export const painted = () => !new URLSearchParams(location.search).has('3d')` (also false when WebGL is the only thing requested by a dev route).
2. `src/painted/PaintedBackdrop.tsx`: full-screen fixed layer behind the overlays:
   - the image for the current space: `exterior`, `hall`, `office`, or `r<N>-past` / `r<N>-2046` for room N (map: futur-1→1, passe-2→2, futur-2→3, passe-3→4, passe-1→5).
   - `object-fit: cover`, a **slow Ken Burns** (scale 1.06 → 1.12 and a small drift over 40 s, alternate), off with reduced motion.
   - a dark vignette (radial gradient, black edges) and a bottom gradient so paper UI stays readable.
   - missing image → a dark gradient of the room colour, never a broken image icon.
3. Rooms: phase `past` shows `-past`; `glitch` and `challenge` show the `-2046` image **broken**: CSS filter (grayscale, contrast), a few horizontal slice offsets with `clip-path` animated at ≤ 3 flashes per second (none with reduced motion or glitch « Arrêté »); `restored` crossfades to `-2046` clean over 2 s.
4. **The year:** in the past phase, a big faint year behind the UI (same style as `TimeRail.tsx` backdrop: huge serif, opacity 0.11, `mix-blend-mode: screen`) and a DOM slider (reuse the `YearSlider` logic in `src/pages/PlanPage.tsx`, export it, style it like `TimeRail`). Dragging the year also tints the past image slightly: earlier = more sepia and darker, 2026 = full colour. First stop recorded exactly as before (`choose('year', …)` only for the room whose choice is `year`).

## P2 · Hall, exterior, navigation (~45 min) — commit `peint 2: es-sa9ifa`
1. Opening screen → narrator lines over `exterior` (reuse what the 3D path plays; if it is tied to the camera, call the same `speak`/subtitle functions on a timer) → « Entrer » → `hall`.
2. Hall: `TicketDesk` first (name), then the curator lines, then **five door hotspots** over the image: transparent paper buttons placed along the arc (percent positions, tune them to the picture), each with its brass-style label (room title) and a lit/punched state when restored, plus « Galerie » and « Privé » (office). Keyboard order = visit order. They call the existing `goToRoom(id)`.
3. `TicketCorner`, `AudioGuideCorner`, `FoldedPlan` (P), `JuryMenu` (`?jury=1`) work unchanged.
4. « Retour au hall » from every room.

## P3 · Rooms and objects (~30 min) — commit `peint 3: el byout`
1. `VisitRoomOverlay` runs as is over the backdrop. The cartels open from **3 small object hotspots** per room (paper dots with a short label, positioned in percent over the painting), reusing the `archives` / `futur` cartels of `src/content/rooms.ts`; clicking the first one records the room's choice exactly like the 3D `Exhibit` did (`recordChoice`).
2. The hidden fragment after restore: one tiny hotspot, reachable by keyboard, never announced (same store call as before).
3. Challenges: the existing `ChallengeSlot` (all five) opens over the darkened image. Nothing to rebuild.

## P4 · Office and ending (~20 min) — commit `peint 4: el maktab`
`OfficeOverlay` over `office`. During the 6 s reveal, the image dims to near black; when the office lights come up, brighten it back. `?jury=1&scene=fin` still works.

## P5 · Finish (~20 min) — commit `peint 5: kamel`
- Credits: « Images des salles générées avec Gemini, retouchées par l'équipe. » and a link « Version 3D (expérimentale) » to `/?3d=1`.
- Phone 390 px: image covers, hotspots stay tappable (min 44 px), UI does not overlap.
- `npm run check` passes.

## Rules
- Do not touch: `src/core/*`, `src/rooms/*`, the 3D spaces, `src/kit/three/*`. Add new files in `src/painted/`; edit `Museum.tsx`, `App.tsx`, `PlanPage.tsx` (export only), `Credits.tsx`, and CSS.
- French visitor text with accents, no emoji. Screen readers get every text. Keyboard works everywhere.
- Images not there yet? Build with the gradient fallback; it switches automatically when the files land.
- Commit after each P. Never leave changes uncommitted. Stop at 06:15 whatever is left, run `npm run check`, commit.

## Check
`npm run dev`, browser at 1440×900: `/` (full visit), `/?jury=1`, `/memoire/chaise-2100?jury=1`, `/memoire/chambre-forte?jury=1&scene=fin`, `/?3d=1` (the old 3D still opens).
