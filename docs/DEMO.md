# Scripts de démonstration

## 1. Parcours jury en 3 minutes (minute par minute, avec `/?jury=1`)

Ouvrir `/?jury=1` pour disposer du menu **Jury** en haut de l’écran. Chaque salle restaurée ajoute 20 % au lustre et perfore le billet.

### Minute 0:00 – 1:00 · Accueil, histoire et Salle 1 (Casse-site)
- **0:00** — Cliquer pour entrer : le narrateur pose le cadre (« Vous n’étiez pas censé être là… »), puis le guichet imprime le billet avec le prénom choisi (optionnel).
- **0:20** — Entrer dans le hall : le guide « 100 % humain » se présente (« Votre tête me dit quelque chose. Laissez. »). Montrer le plan papier (`P`) et le carnet.
- **0:35** — Ouvrir la **Salle 1 : La Vie connectée** (`/memoire/vie-connectee?jury=1`). Lire brièvement la moitié 2006–2026 (M-PESA, réseaux), puis cliquer **Ouvrir 2046** : la mémoire se brouille, et **Casse-site** (`/salle/3`) s’ouvre pour briser le mur du pire web de 2026 et restaurer 2046.

### Minute 1:00 – 2:00 · Salle 2, Salle 3 (fausse piste Turing-46) et Salle 4
- **1:00** — Via le menu **Jury**, passer par la **Salle 2 : La Santé** (phase défi) : montrer la carte papier des 12 quartiers de *Contenir l’épidémie* (capteurs dans les eaux usées, partage du génome, vaccin à ARN messager en 8 tours, sans chronomètre ni score).
- **1:25** — Aller en **Salle 3 : L’IA générative** (phase défi) : **Inspecteur Turing-46** (`/salle/2`) interroge le visiteur pour vérifier qu’il est humain, avec jauge de soupçon, indices et verdict nuancé. Mentionner la fausse piste du guide (« Il a douté de moi aussi, une fois. Je suis humain. Promis. »).
- **1:45** — Aperçu rapide de la **Salle 4 : Le Climat** (*La chaise vide*, maquette papier de 2100 qui réagit en direct aux votes *Pour*, *Contre*, *Je demande pourquoi*) et de la **Salle 5 : Les Hasards heureux** (roulette *All in* `/salle/1`).

### Minute 2:00 – 3:00 · Galerie, Bureau et révélation finale
- **2:10** — Passer par `/galerie?jury=1` (*20 ans de Nuit de l’Info*, « Ferme à l’aube ») puis ouvrir **La fin** dans le menu Jury (`/memoire/chambre-forte?jury=1&scene=fin`, ou entrer dans le bureau après la lettre).
- **2:25** — Rédiger quelques mots sans IA dans la lettre « À 2046 », puis cliquer **Sceller** : 6 secondes de silence absolu tandis que le guide sort du tiroir la même lettre jaunie, datée d’aujourd’hui, tachée de café.
- **2:45** — Montrer l’écran final : le bureau récapitule les choix réellement posés dans chaque salle, la mémoire à 100 %, et le téléchargement du billet perforé `2026 → 2046`.

---

## 2. Script dédié Casse-site en 5 minutes (devant 2 examinateurs)

Adresse directe : `/salle/3` (ou dans l’histoire complète via la **Salle 1 : La Vie connectée** à `/memoire/vie-connectee?jury=1`).

- **0:00 – 0:45 · Contexte dans le musée**
  Montrer d’abord l’arrivée par la Salle 1 (*La Vie connectée*) : la moitié 2006–2026 raconte les téléphones utiles (M-PESA au Kenya), puis l’ouverture de la porte de 2046 provoque le brouillage. Expliquer le rôle narratif de **Casse-site** : pour retrouver comment les téléphones de 2046 ont « arrêté de nous posséder », il faut d’abord démolir le mur des abus du web de 2026.
- **0:45 – 2:00 · Prise en main et mécaniques du casse-briques**
  Lancer l’épreuve (`/salle/3`). Montrer la raquette et la balle au clavier (`←` `→`, `Espace`) puis à la souris/tactile. Identifier les briques thématiques (bandeau de cookies, lecture automatique, inscription lettre d’information, faux bouton de téléchargement, chargement infini) et leurs comportements distincts.
- **2:00 – 3:15 · Niveaux, retours visuels et accessibilité**
  Basculer entre les niveaux (*Facile*, *Moyen*, *Difficile* via `/dev/salle/3` si besoin de démontrer la différence de vitesse, de résistance et de briques mobiles/revenantes), montrer le texte toujours lisible pour les lecteurs d’écran, les raccourcis clavier et la possibilité de quitter sans bloquer la visite.
- **3:15 – 4:15 · La dernière brique et le dénouement**
  Finir de casser le mur : derrière la dernière brique apparaît l’ampoule sans fil gravée « 20 W » (`s3-lamp`), qui déclenche `ctx.complete()` et restaure la mémoire de la Salle 1 (+20 % au lustre et cartels de 2046 lisibles : *L’étiquette du temps*, *La fin du fil*).
- **4:15 – 5:00 · Intégration et architecture**
  Résumer l’architecture modulaire (`src/rooms/salle-3-casse-site/` isolé sous contrat v1 `TrialRoomModule`, bundle léger vérifié par `npm run check`, zéro contenu offensant, hébergé et testable sans clé API).
