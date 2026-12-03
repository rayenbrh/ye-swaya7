# What is left (night of 3 to 4 December)

Room sets were put aside on purpose ("leave the frontend of the rooms for later"). Everything else is listed by prompt.

## Room frontends (prompts 06, 08, 09, 10): not started
- Trial rooms (Roulette, Poste de Contrôle, Atelier de Casse) still use the old temporary sets (`RoomScene.tsx`).
- Memory rooms (Réserve, Pièce blanche, salle ronde, Chambre forte) still use the temporary sets. Their text lives on the picture (`p-memory`, cartels with stamps), and `/plan` reads it as a catalogue.

## 03, first frame
- Done: exterior (cell body, causeway axon, lantern rings, sky, moon, water), opening screen, prologue, door → hall.
- Left: `npm run premiere-image` has not been run on the jury machine. There is no film yet (`/video/intro.mp4`); the real-time prologue plays instead. In EXT-3 the door is still dim.

## 04, hall
- Done: nave, low porch, twelve dendrite columns, folds, 420-bulb chandelier as progress, oculus beam, desk, cloakroom, clock 08:01, three synapse doors, Selma from behind (moves with the story), four visitors who leave, the stations, and the return at the wing's door.
- Left: the vault folds are almost black (the light does not reach 20 m), the gallery banner is plain (no text), and the HALL-2 twelve-picture strip has not been made.

## 05, paper
- Done: paper kit (`src/kit/paper`), ticket corner, audio guide, folded plan (P), notebook (N, printable), desk tickets, wing plaque, two hints, subtitles without a box, notices, `/plan` and `/credits` as a catalogue, 404.
- Left: the leaning-in cartels in 3D (they come with the room sets). `Panel`/`Button` from the kit are restyled as paper but kept for the team projects.

## 07, forgetting
- Done: `core/fading.ts` (pure, tested), gaze and lamp (hold Space), hall exhibits (clock, coat, ladder, glove), small failures of memory in the hall (visitor, clock, bench), a refus at the synapse door plus a torn fragment in the notebook, and `/dev/oubli`.
- Left: room exhibits and the cartel words going one by one (`fadeWords` is ready). There is no 3D refus built from room pieces yet.

## 11, ending
- Done: the Grand Oubli takes away the tab title, the air and the ticket. The opening screen comes back missing its first half, then a grey causeway and a grey hall lit only by the pocket lamp, with one blank ticket. There is one recall at each wing door (free words with typos forgiven, or one of three objects), and wrong answers show the truth piece by piece. The truth lines play after the third recall, the hall turns to dawn with the full theme, and `?jury=1&scene=oubli|rappels|aube` jumps to each part.
- Left: the 14 s dawn shot aligned to `premiere-image`, and the final credits page staging.

## 12, sound
- Done: a mixer with voice, steps, objects, air and music buses plus a limiter. One generated reverb per space is crossfaded through the axone, with air layers that the Grand Oubli removes. Steps change by material on the bob, objects are paper, stamp, tear, grains and filament, the five-note theme stops on the fourth note until dawn, a pencil sound plays for unrecorded lines, and the voice ducks the air.
- Left: `npm run voix` (cutting Selma's recording), `/dev/voix`, and subtitles for meaningful sounds.
