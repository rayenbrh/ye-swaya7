# Extra voice lines

Lines the game says through `say(text)` that are not in `docs/VOIX.md`. Same format, read by
`scripts/eleven-batches.mjs`. The text must stay identical to the text in the code: `say()` finds the
recording by its text. The object labels (cartels) are not here: they are read from `src/content/rooms.ts`.

## The office

1. `x-office-nudge` (Le guide, gentle push, soft): Une phrase suffit. Même de travers.

## The croupière, hints

2. `x-s1-hint-1` (Croupière, a nudge, low): Relisez ce qui est écrit sur la table.
3. `x-s1-hint-2` (Croupière, a hint in the tone, low): L’indice est sur la table, pas dans la roue.
4. `x-s1-hint-3` (Croupière, almost whispering the answer, slow): Levez les yeux de la roue. Ce qu’il faut faire est écrit près de vous.

## The inspector, what he noticed

5. `x-s2-why-ai` (Inspecteur, pointed, slow): Vous avez parlé d’instructions ou de modèle de langage. Un humain dit rarement ça.
6. `x-s2-why-long` (Inspecteur, dry): Des réponses longues et complètes, comme une notice.
7. `x-s2-why-short` (Inspecteur, amused): Des réponses courtes, un peu paresseuses. Très humain.
8. `x-s2-why-punct` (Inspecteur, suspicious, deadpan): Une ponctuation impeccable, à une heure pareille.
9. `x-s2-why-familiar` (Inspecteur, warm for one second): Des détails familiers, un peu de flemme dans le ton.
10. `x-s2-why-precise` (Inspecteur, interested): Des détails précis et un peu inutiles.
11. `x-s2-why-plan` (Inspecteur, dry humour): Un plan en plusieurs parties. Personne ne fait ça sans y être obligé.
12. `x-s2-why-excl` (Inspecteur, amused): Des hésitations et des points d’exclamation en trop.
13. `x-s2-why-paste` (Inspecteur, honest doubt): Une réponse collée d’un coup. Indice faible : on peut coller pour mille raisons.
14. `x-s2-why-fast` (Inspecteur, unconvinced but fair): Une vitesse de frappe surhumaine. Indice faible : la dictée vocale existe.
15. `x-s2-trap-yes` (Inspecteur, pleased, slow): Vous avez confirmé une chose que vous n’aviez jamais dite. Trop poli pour me contredire.
16. `x-s2-trap-no` (Inspecteur, respectful): Vous m’avez corrigé quand je mentais. Bon réflexe.
17. `x-s2-why-none` (Inspecteur, deadpan): Rien de remarquable. C’est peut-être ça, le plus suspect.
18. `x-s2-why-rhythm` (Inspecteur, plain): Vos réponses ont un rythme irrégulier.
19. `x-s2-why-flatter` (Inspecteur, almost kind): Vous n’avez pas cherché à me flatter.
20. `x-s2-why-all` (Inspecteur, dry): Vous avez répondu à toutes mes questions, sans exception.
21. `x-s2-doubt-ai` (Inspecteur, honest doubt, slower): Je peux me tromper : certaines personnes écrivent très bien, ou utilisent une dictée vocale.
22. `x-s2-doubt-human` (Inspecteur, honest doubt, slower): Je peux me tromper : une machine bien réglée sait aussi faire des fautes exprès.
