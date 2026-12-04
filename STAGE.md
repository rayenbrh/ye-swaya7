# Dark stage: finish the five rooms (02:45 → 05:30)

Claude built the base in `RoomShell.tsx` (commit "look: dark stage"): black satin floor, fog that eats every edge, slim black plinths with a brass lip (kit `Pedestal`), and the year as a huge faint backdrop (`TimeRail.tsx`). **Room 4 (Climat) is the reference: the lit water basin in the dark reads at once.** Make the other four read as well.

## The rule
Black void. **One hero, lit, in the centre of the arrival shot.** At most 3 small exhibits on plinths, dim. Nothing else. If you are unsure about an object, delete it.

Do not touch: `RoomShell.tsx`, `TimeRail.tsx`, `src/kit/*`, `src/core/*`, `src/rooms/confinement`, `src/rooms/chaise`, `README.md`, `docs/DEMO.md`.

## Per room (one commit each: `stage: room N`)

**Room 3 · IA générative (`IaGenerative.tsx`), worst now.**
- The white « Un mot » input floats in the 3D (drei `<Html>` with a form). Remove it from the 3D. Put the word box in the room's paper card instead: in `src/museum/RoomOverlay.tsx`, when `id === 'futur-2'` and phase is `past`, show a small paper input under the subtitle (same behaviour: one word → a sentence from the local templates, `recordChoice('word', …)` first value only). Pass the answer back through the store or a tiny zustand slice in the room file; keep it simple.
- Hero: **the bulb « 20 W : un cerveau humain »**, small, glowing warm (emissive + a weak point light), on a plinth in the centre, and behind it in the fog **a huge black power station** (a few tall dark boxes and two cooling-tower lathes, barely lit by a cold rim). The scale contrast is the whole idea.
- Delete the big desk block and the screen in the foreground.

**Room 1 · Vie connectée (`VieConnectee.tsx`).** Already close. The glass case reads as an opaque blue box: give its exhibit a warm light inside and lower the glass opacity in this room (wrap with your own transparent box if needed, `opacity 0.12`, `depthWrite false`). Keep the ribbon and the windows.

**Room 2 · Santé (`Sante.tsx`).** Hero: the street of lit windows with walking shadows that go dark in 2020, then **one lab lamp** that lights and multiplies. Cold light (`stage-cold` is already applied). Delete clutter. The brass lever « Et si on l'avait vu 30 jours plus tard ? » stays, small, on a plinth.

**Room 5 · Hasards heureux (`HasardsHeureux.tsx`).** Hero: the cabinet of 60 drawers as one wall in the centre, each drawer with its own small light that opens year by year. Remove floating `<Html>` text on drawers; the « À quoi ça servait, au départ ? » question goes in the paper card like room 3's word box, or opens only when a drawer is clicked.

## Check, every room
`npm run dev`, open `/memoire/<slug>?jury=1` (slugs: vie-connectee, piece-vide, vingt-watts, chaise-2100, hasards-heureux). Look at the arrival frame with the text covered: **which room is it, and where do I look?** Compare with room 4. Then `npm run typecheck`, `npx vitest run`, commit.

Never plain HTML inside the Canvas. Never leave changes uncommitted. Stop at 05:30 and run `npm run check`.
