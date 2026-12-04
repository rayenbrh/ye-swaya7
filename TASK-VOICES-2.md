You are working in the Vite/React project `dernier-croissant` (branch `v3-wip`). Deadline: Friday 4 December 08:01, code freeze 07:00. Work fast, do not explain, do not ask questions except the one allowed in step 4.

GOAL
Give a voice to the two characters who are still text only: Inspecteur Turing-46 and the croupier. Re-cast the 3 existing inspector lines with the inspector's voice. Keep the 55 guide and narrator voices that already exist in `public/voices/` unless I say otherwise. Clean the new files, plug them in, test.

FIRST, CHECK THE REAL FILES (5 minutes)
- `docs/VOIX.md`: the 58 existing lines (id, tone, exact French text).
- `src/content/voices.json`: `lines` is an ARRAY of `{ id, voice, trigger, direction, text }`. `voices` describes the characters.
- `public/voices/<id>.mp3`: 58 files exist, made with `scripts/tts-voices.py` (edge-tts, `fr-FR-HenriNeural`, ffmpeg chain inside the script). Never redo a good one.
- `src/core/speak.ts`: `speak(id)` plays `/voices/<id>.mp3` with the subtitle from voices.json. `say(text, speaker)` shows text only, no audio. This is the gap.
- `src/core/aiFallback.ts`: every fixed line of the croupier and the inspector (FIRST, LOST, DONE, WON, rephrase, INSPECTOR_QUESTIONS, replies).
- `src/rooms/salle-1-hasard/Project.tsx` (croupier, `CLUE` constant) and `src/rooms/salle-2-soupcons/Project.tsx` (inspector) call `ctx.say(...)`.
Back up first: `git stash list` must stay empty, so just commit nothing until the end and copy `public/voices` to `public/voices-backup` (delete it before the final commit).

1. THE LIST (new lines start at 59; ids follow the existing naming; the text must be byte-identical to the game, curly apostrophe ’ and « » included)

Already exist, re-cast with the INSPECTOR voice (overwrite these 3 only):
| 56 | s2-in | Inspecteur | dry, polite, slightly too correct | normal | 0.3 s / 0.5 s | Inspecteur Turing-46. Asseyez-vous. Vous m’avez l’air humain. Trop. |
| 57 | s2-ask | Inspecteur | flat, already writing | quick | 0.2 / 0.4 | Suivante. Sans réfléchir, si possible. |
| 58 | s2-end | Inspecteur | stamps, then almost kind | slow | 0.5 / 0.8 | Tamponné. Humain ou pas, vous passez. |

B. INSPECTEUR TURING-46 (questions, reactions, verdict lines). Columns: number | id | acting note | pace | silence before / after | text
| 59 | s2-q1 | starts gently, a trap | normal | 0.3 / 0.5 | Commençons simple. Qu’est-ce que vous avez mangé ce soir ? |
| 60 | s2-q2 | quick, pen ready | quick | 0.2 / 0.4 | Café ou thé, le matin ? Répondez sans réfléchir. |
| 61 | s2-q3 | curious despite himself | slow | 0.3 / 0.6 | Racontez-moi un souvenir d’enfance. Un petit. Avec une odeur dedans. |
| 62 | s2-q4 | leans in, interested | normal | 0.3 / 0.5 | Quel est le dernier truc qui vous a énervé, vraiment énervé ? |
| 63 | s2-q5-cafe | innocent, lying on purpose | normal | 0.4 / 0.6 | Tout à l’heure, vous m’avez dit que vous preniez du café le matin. C’est bien ça ? |
| 64 | s2-q5-the | innocent, lying on purpose | normal | 0.4 / 0.6 | Tout à l’heure, vous m’avez dit que vous preniez du thé le matin. C’est bien ça ? |
| 65 | s2-q5-rien | innocent, lying on purpose | normal | 0.4 / 0.6 | Tout à l’heure, vous m’avez dit que vous ne buviez rien le matin. C’est bien ça ? |
| 66 | s2-q6 | almost playful | normal | 0.3 / 0.5 | Si vous deviez cacher un objet dans ce musée, ce serait où ? |
| 67 | s2-q7 | quiet, real question | slow | 0.3 / 0.6 | Dites-moi une chose que vous ne savez pas faire. |
| 68 | s2-q8 | final, slower, no threat | slow | 0.6 / 0.8 | Dernière question. Pourquoi devrais-je vous croire ? |
| 69 | s2-re-trap | pleased, writes it down | slow | 0.5 / 0.5 | Ah. Vous me donnez raison alors que je mens. Je note. |
| 70 | s2-re-beau | compliment that is a suspicion | normal | 0.4 / 0.4 | Très belle réponse. Trop belle. |
| 71 | s2-re-revise | dry | quick | 0.3 / 0.4 | On dirait que vous avez révisé. |
| 72 | s2-re-depliant | dry, slightly jealous | normal | 0.3 / 0.4 | Vous parlez comme un dépliant. |
| 73 | s2-re-note | neutral, pen | quick | 0.4 / 0.3 | Hmm. Je note. |
| 74 | s2-re-tient | unconvinced but fair | normal | 0.3 / 0.4 | D’accord. Ça se tient. Pour l’instant. |
| 75 | s2-re-hesite | warm for one second | slow | 0.4 / 0.5 | Vous hésitez. J’aime bien quand on hésite. |
| 76 | s2-re-mouais | one word, unimpressed | quick | 0.4 / 0.4 | Mouais. |
| 77 | s2-pen | 45 s with nothing typed, helpful | slow | 0.5 / 0.5 | Une réponse imparfaite me va très bien. |
| 78 | s2-v-ai | verdict, polite, sure of himself | slow | 0.7 / 0.8 | Verdict : machine. Je peux me tromper. Rarement. |
| 79 | s2-v-human | verdict, a little disappointed | slow | 0.7 / 0.8 | Verdict : humain. Félicitations. Je suppose. |
| 80 | s2-v-unsure | verdict, honest doubt | slow | 0.7 / 0.8 | Verdict : je ne sais pas. C’est la première fois. |

C. THE CROUPIER (the clue in the game is the constant CLUE = « La lampe verte voit tout. Elle n’aime pas être vue. »)
| 81 | s1-first-1 | low, amused, welcoming | slow | 0.3 / 0.5 | Faites vos jeux. Ici, on ne mise que du temps. |
| 82 | s1-first-2 | low, amused | slow | 0.3 / 0.5 | Bonsoir. La roue est lente ce soir, comme moi. |
| 83 | s1-lost-1 | soft, patient | normal | 0.3 / 0.4 | La roue a de la mémoire. Elle vous attend. |
| 84 | s1-lost-2 | soft, a nudge | normal | 0.3 / 0.4 | Pas cette fois. L’année ne sortira pas toute seule. |
| 85 | s1-lost-3 | soft, a hint in the tone | normal | 0.3 / 0.4 | Rien. Les années aiment qu’on fasse quelque chose pour elles. |
| 86 | s1-lost-4 | fond, smiling | normal | 0.3 / 0.4 | Encore raté. Je commence à vous apprécier. |
| 87 | s1-clue-1 | reads slowly, quotes | slow | 0.4 / 0.5 | Relisez bien : « La lampe verte voit tout. Elle n’aime pas être vue. » |
| 88 | s1-clue-2 | quotes, then points around | slow | 0.4 / 0.5 | « La lampe verte voit tout. Elle n’aime pas être vue. » Ne cherchez pas loin. C’est dans ce salon. |
| 89 | s1-clue-3 | quotes, almost whispering the answer | slow | 0.4 / 0.6 | « La lampe verte voit tout. Elle n’aime pas être vue. » Prenez-le au pied de la lettre, et faites-le. |
| 90 | s1-done-1 | action found, surprised, pleased | normal | 0.2 / 0.5 | Tiens. La roue tourne autrement, maintenant. |
| 91 | s1-done-2 | action found, listening | slow | 0.3 / 0.5 | Quelque chose a changé. Je l’entends dans la bille. |
| 92 | s1-won | won, complicit, very low | slow | 0.6 / 1.0 | Elle est tombée. Je n’ai rien vu, rien dit. |

D. Guide reactions: they already exist (ids `re-*`, lines 36 to 50 in docs/VOIX.md). Do not regenerate them.

TEXT ONLY, NEVER VOICED: the visitor's name or words, anything the online AI writes (`ctx.askAI` results that are not byte-identical to a line above), the verdict reasons and percentages, year captions, labels, sources, buttons, the quiz questions.

2. THE CAST (stock voices of the tool only; never clone or imitate a real person)
- GUIDE and NARRATOR: unchanged, `fr-FR-HenriNeural` + the existing ffmpeg chain.
- INSPECTEUR TURING-46: calm, exact, polite, slightly too correct, dry comedy, NOT robotic, no metallic effect. Edge-tts: try `fr-CH-FabriceNeural`, then `fr-BE-GerardNeural`; rate -6%, pitch -2Hz.
- THE CROUPIER: woman, 40 to 50, low, amused, soft, she wants you to win. Edge-tts: try `fr-FR-VivienneMultilingualNeural`, then `fr-FR-DeniseNeural`; rate -10%, pitch -10Hz.
- If `ELEVENLABS_API_KEY` exists in the environment, use ElevenLabs instead for the inspector and the croupier only: list the voices the account can use, pick the best French stock match, print the choice, `eleven_multilingual_v2`, inspector stability 0.7, croupier 0.45. Count the characters and print the total before spending; stop if the quota is too low. The key is read from the environment only: never in code, files, logs or the browser.
- A bad voice is worse than no voice: if no voice sounds right for a character, leave that character as text and tell me.

3. ACTING
Spoken like thinking, not reading. No advert or trailer voice. Humour played seriously. Full stops are real pauses; « … » is a hesitation. Years in natural French. If the tool mispronounces "Turing", add a separate `say` field (for example "Tu-ring") used only by the tool; never change the game text.

4. HOW TO GENERATE
Extend `scripts/tts-voices.py` (do not write a second script): a small CAST table at the top (voice, rate, pitch per character), a `--character inspecteur|croupier` filter, `--only <id>`, `--force`, retries 3 times on error, skips finished files. Same ffmpeg chain for all, but for the inspector and the croupier REMOVE `aecho` (no reverb in the files) and keep `asetrate` at 0.97 instead of 0.94.
TEST FIRST: generate 4 lines into `scripts/voice-tests/` (not public): `s2-in`, `s2-v-unsure`, `s1-first-1`, `s1-won`. Tell me to listen and WAIT for my OK. This is the only question allowed. Then generate all.
Target: mono mp3 96 kbps, about -16 LUFS like the existing files, peak under -1.5 dB, no click, no cut word, no long silence at the start. Each file under 400 KB; all of `public/voices` under 6 MB.

5. PLUG THEM INTO THE GAME
- Add the 37 new lines to `src/content/voices.json` (same shape: id, voice `inspecteur` or `croupier`, trigger, direction, text) and to `docs/VOIX.md` under their character heading. Add the two characters to `voices.voices` with a one-line casting note.
- In `src/core/speak.ts`, `say(text, speaker)`: build once a Map from exact text to id from voices.json. If the text matches a line and its file exists, play it exactly like `speak(id)` (same fade, ducking, subtitle timing: file length + 600 ms). Otherwise keep today's text-only behaviour. This makes every fixed line of the fallback play automatically, and any AI-written line stays text only.
- Inspector questions: where the question is shown (`salle-2-soupcons/Project.tsx` and anything using `inspecteurQuestion`), call `ctx.say(question, 'Inspecteur Turing-46')` so it is heard. The visitor can type while he speaks: on the first keystroke lower the current voice to 40 % (add `duckCurrent()` in speak.ts).
- Verdict: when a verdict exists, `ctx.say` the matching `s2-v-*` text after the stamp sound, before showing the reasons.
- Croupier: `remark` then `hint` are said one after the other with `ctx.say(..., 'La croupière')`.
- Placement: in `voiceChain`/`effectOf` (src/core/audio.ts, speak.ts) give the inspector a slightly distant desk sound (lowpass 6 kHz, tiny room) and the croupier close and dry. No reverb in the files.
- Never two voices at once (stopCurrent already fades): leaving a challenge or clicking « Quitter » calls `skipLine()` at once.
- Missing or failing file: the text continues alone with `readingMs`. No error, no wait, never `speechSynthesis`.
- The voice volume setting (`volVoice`) must apply to all characters.

6. CREDITS
In `src/pages/Credits.tsx`, one honest French line, for example: « Voix générées par synthèse vocale (Microsoft Edge TTS, voix neuronales Henri, Fabrice, Vivienne) et retouchées à la main. » Use the real tool and voice names you used. Tell me to check that La Nuit de l'Info allows AI voices.

7. TEST BEFORE SAYING DONE
- Print a table: number, id, character, file yes/no, seconds, KB, text identical to the game yes/no.
- Flag files shorter than 0.6 s, much too long for their text, silent or clipped.
- `npm run check` passes.
- In the browser (`npm run dev`): play room 3 (inspector) and room 5 (roulette) in the painted version, win and quit each, sound off then on, click fast through lines. No overlap, no console error, no 404 on /voices.
- End with 8 lines maximum: how many voices made, which are missing, which ones I must listen to, how to redo one line (`python scripts/tts-voices.py --only s1-won --force`).

LIMITS
Do not change the story, the existing French text, the design or the challenges. No new npm package. No push. Commit at the end: `voices: inspector and croupier (37 lines), say() plays fixed lines`. Leave the game playable after each step.
