# Prompt B: the five rooms

You are the set designer and interaction engineer. Five rooms, each in two halves, each with one thing nobody forgets. Work to the end without asking.

**Budget rules:** same as prompt A (no sub-agents, no web search, small edits, only the files named, `npm run check` only before commits, 6 screenshot runs in total, desktop contact sheets only). **One commit per room**, so that nothing is lost if credits end. Go fast: a simple set with perfect light beats a detailed one.

**Read:** `prompts-v3/V3.md`. Then `src/museum/spaces/atmosphere.tsx` (the visual level to match), the exports of `src/kit/index.ts` and `src/kit/three/light.tsx`, `src/museum/spaces/index.ts`, `src/content/rooms.ts` one room at a time.

## 1. The shared machine (once)
`src/rooms/memoires/RoomShell.tsx` + `useRoomVisit(id)`: everything the five rooms have in common.
- **Shell:** floor, two half-vaults of dendrites (grown once, shared geometry), museum skirting, synapse door at z = −13, axone entrance, curator spot, per-room light cue, stations generated from a small list (arrival, one per object, door, future, fragment, back).
- **`TimeRail`**: a brass rail with a sliding lens, 2006 to 2026, as a real `<input type="range">` under a drawn skin, placed low in the frame. It gives `year` as a smooth number to the scene, ticks at each year, faster when dragged fast. It records the first stop in every room (the Santé one goes to the office). Keyboard and touch.
- **`Exhibit`**: clickable object, warm on hover or focus, camera leans in, short line (cartel), « En savoir plus » for the long one. Reuses the existing `archives` and `futur` cartels.
- **`GlitchDoor`**: the curator opens, the impulse reaches the gap and loses itself, subtitles scramble, crackle. The future half is there, unreadable: the existing `memory` uniform at 0.1, objects out of place.
- **`ChallengeSlot`** in an error boundary: loads the team module, pauses reactions, « Quitter » always visible, exits `completed(result)` or `left`. Both restore. If the module is missing or crashes: one paper button « Restaurer le souvenir ». Keep contract v1 (`ctx.complete()`, `ctx.exit()`).
- **Restore:** impulse crosses the gap, every object returns to its place in 2 s, warm light, chime, ticket punched, « +20 % ».
Commit and push: `el makina mta3 el byout el khamsa`

## 2. The rooms
Max 220 new lines each, ≤ 120 draw calls, kit parts and instancing. `src/rooms/memoires/<name>.tsx`, lazy-loaded.

| Room | The past half and what the slider does | 4 objects | The future half | The unforgettable thing |
|---|---|---|---|---|
| **1 Vie connectée** | Dark long room. 2007: one phone on a pedestal. Year by year the instanced screens light up like windows of a city; in 2020 they become faces (drawn silhouettes) | driver's phone holder (gig-work debate), M-Pesa phone, map with a blue dot, video call | Calm, warm, wood. A phone that says « C'est fini pour aujourd'hui » | **The last infinite scroll**: a glowing paper ribbon running from ceiling to glass case. Scrolling it slows it until it ends: « Félicitations. En 2026, vous n'auriez jamais vu cet écran. » then 3 s of nothing |
| **2 Santé** | Sober. A street of lit windows and walking shadows; 2020: shadows gone, lights off; then one lab lamp, then many. Days engraved in brass on the floor | Karikó's notebook, genome printout, the vial, the empty street sign | **The empty room**: white, daylight, birds, calendar 2041, small frame « LE MONDE CONFINÉ », never printed | The exposure blinds you and there is nothing. Brass lever « Et si on l'avait vu 30 jours plus tard ? »: grey points fill the floor; release and they go |
| **3 IA** | Paper words and photos fall in a thin stream, then a river, into a great web of nerves that starts to glow | a word box (type one word, the web answers with a sentence, local templates, recorded), wall of labelled photos, annotator's desk, screen of copies of copies getting worse | The Vault of Human Thought: wall of small drawers; heat pipe to a lit model house | **The bulb « 20 W : un cerveau humain »** in the near dark, facing a huge black power station |
| **4 Climat** | Islands model in a real water basin. The water rises as you drag; in 2015 a ring of 195 small desks and lamps rises around it | water gauge, Tony de Brum's chair, the pen (12 décembre 2015), projection chart (4–6 °C, then about 2,6 °C) | Round table, sea at window height | **The small empty chair « Réservé : les habitants de 2100 »**. Sitting drops the eye to 95 cm |
| **5 Hasards heureux** | A cabinet of curiosities of 60 drawers: one more lights and opens each year | drawers: WhatsApp 2009, gaming card 2012, Instagram 2010, Galaxy Zoo 2007. Guess « À quoi ça servait, au départ ? » before it opens | Two closed crates: 2031, 4 h du matin, and the translation bug that read Linear A | **The wall of drawers opening by itself** as the years pass, each with its own small light |

Choices and fragments exactly as the table in V3.md. The fragment is small, reachable by keyboard, never announced. Camera: one slow ★ move per room, towards the unforgettable thing; the rest is calm walking.

Order of work: **1, 3, 5** (the three défis), then **2, 4**. One commit and push each: `bit 1: ekher scroll`, `bit 3: 3echrin watt`, `bit 5: sodfa behya`, `bit 2: el bit el fergha`, `bit 4: korsi 2100`.

After each room look at one contact sheet and fix the single worst thing. Then go on.

## Done when
Each room plays from arrival to restored and back, by mouse and by keyboard, and the five thumbnails cannot be confused.
