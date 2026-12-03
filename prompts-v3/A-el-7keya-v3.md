# Prompt A: the new visit, from first click to the reveal

You are the lead engineer. The museum exists and its foundation is good. **You re-wire it to the new scenario. You do not rebuild it.** Work to the end without asking.

**Budget rules (strict: credits are nearly gone).** No sub-agents, no planning documents, no web search. Read only the files named here, search with grep before opening others, never read `docs/CINEMA.md`, `docs/DIRECTION.md` or old `prompts/`. Edit small parts instead of rewriting files. Run `npm run typecheck` while working, `npm run check` only before each commit. Screenshots: `npm run shots -- --space <x> --desktop`, at most 4 runs in this prompt, open only the contact sheet. No long summary at the end.

**Read:** `prompts-v3/V3.md` fully. Then `src/core/progress.ts`, `src/museum/{Museum,story,navigation,StoryOverlays,Overlays,RoomOverlay,Finale}.tsx|ts`, `src/museum/spaces/{index.ts,SpaceDirector.tsx}`, and only the parts you change in `src/museum/spaces/hall.tsx`.

**Keep untouched:** camera, nerves, synapse, materials, light, post, exterior, axone, intro video handoff, sourced texts, team folders and contract v1.

## Checkpoint 1: state and rules, then commit
1. `src/core/visit.ts` (pure, tested): the `VISIT` table of V3.md; room phases `past → glitch → challenge → restored`; memory = 20 × restored rooms; `recordChoice(key, value)` keeps the **first** value only; fragments; ticket name ≤ 30 (default « Visiteur »); letter ≤ 500 with card and date; `juryDefaults()` fills missing choices.
2. Progress v3 with a new storage key, all in one file, in-memory fallback with a small notice if storage is blocked. Reload resumes in the same room and phase. « Nouvelle visite » resets everything.
3. **Delete** wings, unlock and refusal, levels, lamp in hand, Grand Oubli, recalls, quiz, their overlays, CSS, texts and tests. Every room can be entered from the map; the curator suggests the order. Trials are no longer rooms: `/salle/1..3` opens the right room directly on its challenge, for the examiners.
4. Replace Selma by the curator everywhere; `voices.json` gets the lines of V3.md with stable IDs; regenerate `docs/VOIX.md` as a numbered recording sheet: one deep, calm, documentary voice for narrator and curator, recorded by a real person.
Commit and push: `7keya v3: kol chay men jdid ma8ir ma nebnew men jdid`

## Checkpoint 2: the visit, then commit
5. **Ticket desk** in the vestibule (HALL-1): a counter lamp, a ticket being printed, « Un nom pour votre billet ? », Enter or « Passer ». The ticket then sits in the bottom-left corner, punched once per restored room. It opens the folded plan (rooms, gallery, office: real links) and the notebook. The audio guide in the other corner holds the settings: three volumes (voix, effets, ambiance), subtitles, transcript, language, glitch Normal / Doux / Arrêté, reduced motion, without 3D, nouvelle visite. Use and finish `src/kit/paper/paper.css`. Delete what remains of panels, pills and dialogs.
6. **Hall.** Five synapse doors on the arc instead of three (reuse the component, spread `HALL.doors`, each with its leaf material and name in brass), the gallery opening, and a sixth small plain door behind the desk: « Privé ». Chandelier = five branches, 20 % each, lit bulb by bulb when you return. Remove the departing visitors logic.
7. **The curator** in `src/museum/Curator.tsx`: a standing figure about 1.8 m, long jacket, small enamel badge that catches light, **face always lost in backlight** (rim light, dark front). Built from simple lathe and tube shapes, correct proportions, good silhouette. Idle breath, head turns towards the camera, one arm gesture, a step in and out of the light. Same component in every room. He enters with a spotlight click. If he looks like a toy, darken him until only the outline and badge remain.
8. **Word-by-word subtitles** for the narrator, timed on the voice file or on reading speed; normal line for the curator. Skip on every line and scene.

## Checkpoint 3: letter, reveal, office, then commit
9. `src/museum/spaces/bureau.tsx` at `futur-3`, 6 × 7 m: walnut desk, two drawers, one lamp, a small window with the moon, shelves and walls.
   - **Letter:** paper sheet on the desk, action card optional (existing cards), counter, « Sceller ». Wax, sound, first drawer.
   - **Reveal:** silence. Second drawer. The old letter comes to the visitor: same words in a handwriting font (one OFL font ≤ 60 KB, system fallback for Arabic), yellow paper, worn folds, coffee ring, faded « 100 % humain » stamp, card pinned, date of today, signature = ticket name or « Un visiteur, 2026 ». No voice, no music, 6 s, then free to read.
   - **Office:** the camera turns and rises, the lights come up one by one on what was behind: faded photo of the first app, calendar stuck on the first slider year, three votes framed, the drawer, the fragments found, all aged and dated 2026. Dust sheet for a room not visited, dusty default object if nothing was chosen. « Je l'ai relue chaque année. »
   - **End:** 10 s montage of what they found, downloadable ticket 2026 → 2046 (canvas PNG with message, card and memory score), letter wall with a few team examples, credits with « Une voix humaine », link to walk again. Works from the first second with `?jury=1&scene=fin`.
10. Finish the jury menu: `?jury=1` shows a discreet paper list: each room (past, challenge, future), gallery, ending.
Commit and push: `el jweb ta3 3echrin sna: houwa enti`

## Done when
From a fresh browser: click → name → hall → curator → any room (old sets are fine for now, with a « Restaurer le souvenir » button standing for the challenge) → memory 100 % → letter → reveal → office → credits, then reload in the middle and continue. No console error.
