# Visual fix: make the 3D make sense (4 Dec, 02:15 → 06:00)

The visit works end to end. **The pictures do not.** Seen in the browser:

1. **A wall of text covers half the screen in every room.** `src/museum/RoomOverlay.tsx:220` renders every cartel of the room at once in `.p-memory`, over the 3D. Nobody looks at the scene.
2. **Room 1:** the « scroll ribbon » (`VieConnectee.tsx:54`) is a flat blue/beige striped bar cutting the screen top to bottom: it reads as a rendering bug. The « city windows » are flat blue rectangles on a black box: placeholder look.
3. **Grey primitives**: pedestals, boxes and cylinders in default grey, a big pedestal in the foreground blocking the view, HTML labels floating mid-air (« C'est fini pour aujourd'hui » over the case).
4. **No clear subject.** Each room should show ONE thing, lit, in the centre. Now the eye goes everywhere.
5. **Exterior:** a hard black line where the ground meets the sky; the spikes around the dome look like wedges.

## The rule for every space: one subject, one light, darkness around
Inside a brain at night. Everything not lit is black. One warm spotlight on the hero object, a soft rim on the curator, nothing else. If an object does not help the story, delete it. **Removing is the main tool tonight.**

## Tasks in order (commit after each: `look: <what>`)

**V1 · Free the screen (most important, ~30 min).** In `RoomOverlay.tsx` the `.p-memory` section shows only: room number, title, the one-line subtitle, and the action button (Ouvrir 2046 / Relever le défi / Retour). Small, bottom-left, max 22rem wide, no scroll. All cartels move out of it: a cartel opens only when the visitor clicks an `Exhibit` (that already exists in `src/rooms/memoires/Exhibit.tsx`). Keep the full cartel list for screen readers in a visually hidden element (`.sr-only`), and in `/plan`. No other change to the logic.

**V2 · Camera framing (~20 min).** In `src/rooms/memoires/useRoomVisit.ts` (`visitShotlist`): arrival shot from ~1.6 m height, 6–7 m back, looking at the hero object, nothing in the foreground closer than 2 m. Delete or move any pedestal that blocks the arrival shot.

**V3 · Each room: one hero, lit (~25 min each, rooms 1 → 5).** In each `src/rooms/memoires/<Room>.tsx`:
- Keep the hero object from `prompts-v3/B-el-5-byout.md` (« The unforgettable thing ») and at most 3 small exhibits. Delete the rest.
- Hero under one `Spotlight`/`LampPool` from the kit, everything else dim. Use kit materials (`surface(...)`, never default grey `meshStandardMaterial` with no colour).
- No floating `<Html>` labels in the scene except the cartel when clicked. Labels on objects become brass `Plaque` from the kit or disappear.
- Room 1: replace the striped bar by a thin glowing paper strip that curves down from the ceiling into the glass case (a `TubeGeometry` along a curve, emissive warm white, narrow). Replace the blue rectangles by small warm instanced squares that light up year by year, inside the dark, no black box behind.

**V4 · Exterior (~15 min).** `src/museum/spaces/exterior*`: fog or a gradient so the ground fades into the sky (no hard black horizon); make the spikes thinner and darker, or remove them.

**V5 · Hall and office check (~15 min).** Same rule. Hall: chandelier and the five doors readable, the curator as a silhouette. Office: desk lamp is the only light.

## How to check (do not use `npm run shots`, it has no WebGL here)
`npm run dev`, open in your browser: `/memoire/vie-connectee?jury=1`, `/memoire/piece-vide?jury=1`, `/memoire/vingt-watts?jury=1`, `/memoire/chaise-2100?jury=1`, `/memoire/hasards-heureux?jury=1`, `/?jury=1`, `/memoire/chambre-forte?jury=1&scene=fin`. Ask: *with the text covered, can I tell which room this is and where to look?* If not, remove more.

## Never
Plain HTML inside the Canvas (use drei `<Html>`). Touch `src/core`, `src/rooms/confinement`, `src/rooms/chaise`, `README.md`, `docs/DEMO.md`. Leave changes uncommitted.
