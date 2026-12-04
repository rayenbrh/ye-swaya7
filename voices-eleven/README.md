# ElevenLabs batches

Model: **Eleven v3** (emotion tags work). Paste a batch file as it is, generate, download, rename the file to the batch name
(for example `guide-01.mp3`) and drop it in `voices-eleven/in/`. Then: `npm run voices:cut`.
If v3 is not available, use Multilingual v2 with the `.v2.txt` file of the same batch (no emotions, pauses as <break>).
Settings: stability 40 to 50, similarity 75, style 30 to 40, speaker boost on. Same settings for every batch of a voice.
A take with a missing, doubled or misread line: generate that batch again. The cutter says which batch.

## Narrateur. Deep, calm, documentary voice, close to the microphone. Same person as the guide.

- `narrateur-01`: 4 lines (nar-1, nar-2, nar-3, nar-4)

## Le guide. Curator of the museum in 2046. Deep, calm, ironic, warm. Same voice as the narrator, a little lighter.

- `guide-01`: 10 lines (cur-1, cur-2, ticket, r1-past, r1-door, r1-done, r1-frag, r2-past-1, r2-past-2, r2-door)
- `guide-02`: 10 lines (r2-done, r2-frag, r3-past, r3-door, r3-done, r3-done-2, r3-frag, r4-past, r4-door, r4-done)
- `guide-03`: 10 lines (r4-frag, r5-past, r5-done, r5-frag, galerie, letter-ask, letter-sealed, office-read, letter-empty, office-skipped)
- `guide-04`: 10 lines (re-look, re-still20, re-still60, re-hover, re-fast, re-back, re-again, re-same, re-skip, re-mute)
- `guide-05`: 10 lines (re-settings, re-left, re-failed, re-done, re-tab, unlock-1, s1-in, s1-win, s3-in, s3-lamp)

## Inspecteur Turing-46. Border inspector, man around 55, dry humour, fast, suspicious, amused by himself. French crime film.

- `inspecteur-01`: 10 lines (s2-in, s2-ask, s2-end, s2-q1, s2-q2, s2-q3, s2-q4, s2-q5-cafe, s2-q5-the, s2-q5-rien)
- `inspecteur-02`: 10 lines (s2-q6, s2-q7, s2-q8, s2-re-trap, s2-re-beau, s2-re-revise, s2-re-depliant, s2-re-note, s2-re-tient, s2-re-hesite)
- `inspecteur-03`: 5 lines (s2-re-mouais, s2-pen, s2-v-ai, s2-v-human, s2-v-unsure)

## La croupière. Woman, casino croupier of 2046, low and complicit, slow, a smile in the voice.

- `croupiere-01`: 10 lines (r5-door, s1-first-1, s1-first-2, s1-lost-1, s1-lost-2, s1-lost-3, s1-lost-4, s1-clue-1, s1-clue-2, s1-clue-3)
- `croupiere-02`: 3 lines (s1-done-1, s1-done-2, s1-won)
