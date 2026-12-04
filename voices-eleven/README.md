# ElevenLabs batches

Model: **Eleven v3** (emotion tags work). Paste a batch file as it is, generate, download, rename the file to the batch name
(for example `guide-01.mp3`) and drop it in `voices-eleven/in/`. Then: `npm run voices:cut`.
If v3 is not available, use Multilingual v2 with the `.v2.txt` file of the same batch (no emotions, pauses as <break>).
Settings: stability 40 to 50, similarity 75, style 30 to 40, speaker boost on. Same settings for every batch of a voice.
A take with a missing, doubled or misread line: generate that batch again. The cutter says which batch.

## Le guide and the narrateur (nar-* lines), one voice. Curator of the museum in 2046. Deep, calm, ironic, warm. The narrator lines a little slower and closer.

- `guide-01`: 22 lines (nar-1, nar-2, nar-3, nar-4, cur-1, cur-2, ticket, r1-past, r1-door, r1-done, r1-frag, r2-past-1, r2-past-2, r2-door, r2-done, r2-frag, r3-past, r3-door, r3-done, r3-done-2, r3-frag, r4-past)
- `guide-02`: 33 lines (r4-door, r4-done, r4-frag, r5-past, r5-done, r5-frag, galerie, letter-ask, letter-sealed, office-read, letter-empty, office-skipped, re-look, re-still20, re-still60, re-hover, re-fast, re-back, re-again, re-same, re-skip, re-mute, re-settings, re-left, re-failed, re-done, re-tab, unlock-1, s1-in, s1-win, s3-in, s3-lamp, x-office-nudge)

## Audioguide: the object labels, read by the guide (same voice, same settings). Calm, warm, a little slower, like a museum audioguide.

- `cartels-01`: 12 lines (c-whatsapp, c-instagram, c-alexnet, c-lineaire-a, c-mpesa, c-chauffeur, c-grand-mere, c-etiquette, c-fin-du-fil, c-kariko, c-genome, c-biontech)
- `cartels-02`: 14 lines (c-j0, c-j2, c-j5, c-imagenet, c-annotateurs, c-vingt-watts, c-label, c-ia-20w, c-de-brum, c-accord, c-retrait, c-siege-2100, c-svalbard, c-chambre)

## Inspecteur Turing-46. Border inspector, man around 55, dry humour, fast, suspicious, amused by himself. French crime film.

- `inspecteur-01`: 22 lines (s2-in, s2-ask, s2-end, s2-q1, s2-q2, s2-q3, s2-q4, s2-q5-cafe, s2-q5-the, s2-q5-rien, s2-q6, s2-q7, s2-q8, s2-re-trap, s2-re-beau, s2-re-revise, s2-re-depliant, s2-re-note, s2-re-tient, s2-re-hesite, s2-re-mouais, s2-pen)
- `inspecteur-02`: 21 lines (s2-v-ai, s2-v-human, s2-v-unsure, x-s2-why-ai, x-s2-why-long, x-s2-why-short, x-s2-why-punct, x-s2-why-familiar, x-s2-why-precise, x-s2-why-plan, x-s2-why-excl, x-s2-why-paste, x-s2-why-fast, x-s2-trap-yes, x-s2-trap-no, x-s2-why-none, x-s2-why-rhythm, x-s2-why-flatter, x-s2-why-all, x-s2-doubt-ai, x-s2-doubt-human)

## La croupière. Woman, casino croupier of 2046, low and complicit, slow, a smile in the voice.

- `croupiere-01`: 16 lines (r5-door, s1-first-1, s1-first-2, s1-lost-1, s1-lost-2, s1-lost-3, s1-lost-4, s1-clue-1, s1-clue-2, s1-clue-3, s1-done-1, s1-done-2, s1-won, x-s1-hint-1, x-s1-hint-2, x-s1-hint-3)
