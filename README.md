# Dernier Croissant

*Le musée des réussites de l’Humanité, 2006–2046* — Nuit de l’Info 2026.

Vous avez traversé le temps et visité un musée en 2046 ; de retour en 2026, vous marchez dans votre souvenir de cette visite. Un guide « 100 % humain », chaleureux et ironique, réagit à vos gestes et vous accompagne de salle en salle. L’histoire réelle de 2006 à 2026 reste intacte, tandis que les souvenirs de 2046 se brouillent à l’ouverture de chaque porte et ne reviennent qu’après un défi (chaque salle restaurée ajoute 20 % au lustre et perfore votre billet). Cinq salles, une galerie « 20 ans de Nuit de l’Info », puis le bureau où vous écrivez à 2046. Le guide ouvre alors un autre tiroir pour vous rendre une lettre jaunie : la vôtre, entourée de tous vos choix — il est vous, sans que personne ne le dise jamais.

## Lancer le projet

```bash
npm install
npm run dev          # http://localhost:5173
```

Prérequis : Node 20 ou plus récent. Sans clé API, les épreuves d’IA basculent automatiquement sur leur version scriptée (« Le guide parle de mémoire, sans réseau »).

Vérifications utiles :

```bash
npm run typecheck
npx vitest run
npm run check        # types, lint, tests, build, limites de poids
```

Pour tester la vraie API IA en local : `npm i -g vercel`, renseigner `GEMINI_API_KEY` (ou `ANTHROPIC_API_KEY`) dans `.env.local`, puis lancer `VITE_USE_AI=1 vercel dev`.

## Parcours jury en 3 minutes (`?jury=1`)

Ouvrir `/?jury=1` affiche le menu **Jury** en haut de l’écran, pré-remplit les choix manquants pour le bureau et permet de sauter directement vers chaque salle dans n’importe quelle phase (`passé`, `défi`, `restauré`), vers la galerie ou vers la fin :

1. `/?jury=1` — Accueil, billet et présentation du guide humain.
2. Menu **Jury** → Salle 1 (*La Vie connectée*) en phase défi pour casser le mur web (**Casse-site**).
3. Menu **Jury** → Salle 3 (*L’IA générative*) pour l’interrogatoire d’**Inspecteur Turing-46** (fausse piste du guide).
4. Menu **Jury** → Salle 2 (*La Santé*) ou Salle 4 (*Le Climat*) pour nos deux défis maison (*Contenir l’épidémie* et *La chaise vide*), ou Salle 5 (*Les Hasards heureux*) pour la roulette.
5. Menu **Jury → La fin** (`/memoire/chambre-forte?jury=1&scene=fin`) — Lettre à 2046, restitution de la lettre jaunie et bureau rempli de vos choix.

Script détaillé minute par minute : [`docs/DEMO.md`](docs/DEMO.md).

## Où se trouve chaque défi

| Salle | Titre (V3) | Défi | Dossier | Lien direct |
|---|---|---|---|---|
| Salle 1 (`futur-1`) | La Vie connectée | **Capgemini — Casse-site** | `src/rooms/salle-3-casse-site/` | `/salle/3` |
| Salle 2 (`passe-2`) | La Santé | **Contenir l’épidémie** (notre défi) | `src/rooms/confinement/` | via la visite / le plan |
| Salle 3 (`futur-2`) | L’IA générative | **Deliwrapp & Co — To IA or not to BE** | `src/rooms/salle-2-soupcons/` | `/salle/2` |
| Salle 4 (`passe-3`) | Le Climat | **La chaise vide** (notre défi) | `src/rooms/chaise/` | via la visite / le plan |
| Salle 5 (`passe-1`) | Les Hasards heureux | **CGI — All in sur l’expérience utilisateur** | `src/rooms/salle-1-hasard/` | `/salle/1` |

Les trois défis de l’équipe sont des pages autonomes dans `public/defis/` (`casino`, `turing`, `casse-site`). `src/kit/TeamFrame.tsx` les ouvre en plein écran dans la salle ; `public/defis/musee.js` transmet le nom, les volumes et le mode calme, puis annonce la fin. Terminer, quitter ou rater : le souvenir revient toujours.

En ligne (Vercel), ajouter la variable serveur `GEMINI_API_KEY`. Sans clé, tout fonctionne avec les répliques écrites.

## Liens directs

| Adresse | Contenu |
|---|---|
| `/` | Le musée complet (façade, guichet, hall, cinq salles, bureau) |
| `/salle/1` | Accès direct au défi CGI (*All in*, Salle 5 — *Les Hasards heureux*) |
| `/salle/2` | Accès direct au défi Deliwrapp (*To IA or not to BE*, Salle 3 — *L’IA générative*) |
| `/salle/3` | Accès direct au défi Capgemini (*Casse-site*, Salle 1 — *La Vie connectée*) |
| `/memoire/vie-connectee` `/memoire/piece-vide` `/memoire/vingt-watts` `/memoire/chaise-2100` `/memoire/hasards-heureux` `/memoire/chambre-forte` | Les cinq salles et le bureau |
| `/galerie` | Exposition temporaire *20 ans de Nuit de l’Info* |
| `/plan` | Toute la visite en texte seul |
| `/credits` | Crédits, sources vérifiées et mentions |
| `/?jury=1` | Menu jury, accès libre à toutes les phases |

## Déploiement (Vercel)

1. Importer le dépôt sur Vercel (preset Vite ; `vercel.json` conserve les routes SPA et la fonction `/api/ai`).
2. Variables d’environnement : `ANTHROPIC_API_KEY` (côté serveur uniquement), et en option `ALLOWED_ORIGINS`, `AI_MODEL`.
3. Définir un plafond mensuel côté Anthropic Console ; sans clé ou en cas de dépassement, le mode hors ligne prend le relais sans bloquer la visite.

Voix enregistrées optionnelles : `public/voices/<id>.mp3` (`docs/VOIX.md`). Vidéo d’ouverture optionnelle : `public/video/intro.mp4`.
