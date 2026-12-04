/* =====================================================================
 * LE MUSÉE MURÉ — le récit
 * Tout le contenu (salles, histoire, quiz, objets, répliques du conservateur) est ici,
 * séparé du moteur : on peut corriger un texte sans toucher au jeu.
 *
 * Fil rouge (sujet national 2026) : une phrase tapée dans une IA obscure vous a envoyé en 2046.
 * Vous y avez visité le Musée des Réussites de l'Humanité. Revenu en 2026, vos souvenirs s'effacent.
 * Cette nuit, l'Oubli a muré les salles. Le conservateur de 2046 — reconstruit à partir de votre
 * mémoire — vous guide. Chaque salle associe une réussite réelle (2006–2026) à la réussite qu'elle
 * a rendue possible en 2046 (fiction, présentée comme telle). Chaque invention restaurée devient un
 * objet, puis un pouvoir pour la salle suivante. On sort en écrivant une lettre à 2046.
 * ===================================================================== */

export const BALANCE = {
  brickFraction: 0.45,
  maxStones: 2,
  stoneHits: 1,
  ballSpeed: 1.4,
  paddleSpeed: 1.4,
  oubliDuration: 1.2,
  bossHits: 8,
  bossShards: 5,
  bossPhase2Shards: 7,
  warpSeconds: 1.2,
  clearDelayMs: 600,
  bossDefeatMs: 600,
  quizDelayMs: 450,
  introDelayMs: 150,
  fadeDelayMs: 300
};

export function compactRoomMap(room) {
  const rows = room.map.map(row => [...row]);
  const cells = [];
  rows.forEach((row, r) => row.forEach((kind, c) => {
    if (kind === "B" || kind === "S" || kind === "K") cells.push({ r, c, kind });
  }));
  if (!cells.length) return room.map;

  const target = Math.max(1, Math.floor(cells.length * BALANCE.brickFraction));
  const selected = new Set();
  const keep = cell => { if (selected.size < target) selected.add(`${cell.r}:${cell.c}`); };
  cells.filter(cell => cell.kind === "K").forEach(keep);
  const stones = cells.filter(cell => cell.kind === "S"), count = Math.min(BALANCE.maxStones, stones.length);
  for (let i = 0; i < count; i++) keep(stones[count === 1 ? Math.floor(stones.length / 2) : Math.round(i * (stones.length - 1) / (count - 1))]);

  const perRow = rows.map((row, r) => cells.filter(cell => cell.r === r && cell.kind === "B")
    .sort((a, b) => Math.abs(a.c - (row.length - 1) / 2) - Math.abs(b.c - (row.length - 1) / 2) || a.c - b.c));
  while (selected.size < target && perRow.some(row => row.length)) {
    perRow.forEach(row => { if (row.length) keep(row.shift()); });
  }
  return rows.map((row, r) => row.map((kind, c) =>
    (kind === "B" || kind === "S" || kind === "K") && !selected.has(`${r}:${c}`) ? "." : kind).join(""));
}

/* ---------- les objets rapportés de chaque salle (ils deviennent des pouvoirs) ---------- */
export const ITEMS = {
  maps:    { name: "La carte dans la poche", power: "Itinéraire", desc: "Montre le trajet de la lanterne pendant 10 secondes.", from: "Salle I · la vie connectée" },
  gpu:     { name: "La carte graphique de jeu vidéo", power: "Calcul parallèle", desc: "Trois lanternes d'un coup.", from: "Salle II · les heureux hasards" },
  gavel:   { name: "Le marteau de la COP21", power: "Adopté !", desc: "Un coup de marteau brise toute la rangée de murs la plus proche.", from: "Salle III · le climat" },
  arn:     { name: "Le flacon d'ARN messager", power: "Immunité", desc: "Une barrière protège le cordon pendant 12 secondes : aucune lanterne perdue.", from: "Salle IV · la santé" },
  cerveau: { name: "L'ampoule de 20 watts", power: "Cerveau humain", desc: "Le temps ralentit pendant 8 secondes : vous pensez plus vite que la lanterne.", from: "Salle V · l'IA" }
};

/* =====================================================================
 * Les salles. carte : B brique · S pierre gravée · K caisse « FRAGILE » · C colonne · M seau de mortier · V vitrine
 * people = les humains derrière la réussite · futur = 2026 → 2046 (fiction, annoncée comme telle)
 * ===================================================================== */
export const ROOMS = [
  { year: 2007, span: "2006 – 2010", salle: "Salle I", name: "La vie connectée", obj: "phone", brick: "clay",
    wall: 0x1c2330, light: 0xffd6a0, accent: 0x7c9cff, oubliT: 95, amb: "pixels", item: "maps",
    barriers: ["DISTANCE", "ISOLEMENT", "SANS BANQUE", "PERDU"],
    goal: "Rallumez le smartphone de 2007 : chaque mur brisé rend un fragment de son souvenir. Reconstituez-le avant que l'Oubli ne l'efface.",
    why: "2007 : Internet tient dans la poche. Une grand-mère voit son petit-fils à l'autre bout du monde, un Kényan sans banque envoie de l'argent par SMS.",
    mech: "Les pierres gravées se brisent en un coup. Les colonnes, elles, ne cassent jamais.",
    people: "Une grand-mère qui appelle son petit-fils à l'étranger, un chauffeur, une hôte qui loue sa chambre, Nick Hughes et Susie Lonie (M-Pesa).",
    inv: "Le smartphone", fact: "Taxi, argent, cartes, logement, appels vidéo : des secteurs entiers changent en quelques années.",
    futur: "On récupère notre attention. Les applis ont des points d'arrêt, comme les étiquettes sur la nourriture. Une génération a regagné son temps.",
    win: "Il se rallume. Et, pour la première fois depuis 2007… il vous laisse le poser.",
    disc: [{ year: 2007, title: "Le smartphone tactile", text: "Un écran, plus de clavier : téléphone, Internet et cartes tiennent dans une main." },
           { year: 2007, title: "M-Pesa", text: "Au Kenya, Nick Hughes et Susie Lonie lancent M-Pesa : on envoie de l'argent par téléphone, même sans compte en banque." }],
    pics: [["2007", "L'écran tactile"], ["2007", "M-Pesa au Kenya"], ["2009", "La carte dans la poche"], ["2020", "L'école en appel vidéo"]],
    msgs: ["Mamie : tu m'entends ?", "Argent reçu ✓", "Vous êtes arrivé"],
    guide: ["Salle un. La vie connectée. Le smartphone est muré là, au centre.", "Regardez sa vitrine : il s'efface. Chaque mur brisé lui rend un fragment de mémoire."],
    says: { DISTANCE: "Distance brisée. Quelque part, une grand-mère voit enfin son petit-fils. En vidéo. À trois mille kilomètres.",
            ISOLEMENT: "Isolement brisé. Pendant le confinement, l'école, le travail et les familles ont tenu par écran interposé.",
            "SANS BANQUE": "Sans banque, brisé. Kenya, 2007 : avec M-Pesa, un simple téléphone devient un porte-monnaie.",
            PERDU: "Perdu, brisé. Plus personne ne se perd : la carte tient dans la poche." },
    quiz: { type: "choice", q: "Au Kenya, en 2007, M-Pesa permettait…", a: ["d'envoyer de l'argent par téléphone, sans compte en banque", "de commander un taxi", "de regarder des vidéos"], ok: 0 },
    map: ["BBB..BBB", "SBBVVBBS", "BKBVVBKB", "..BBBB.."] },

  { year: 2009, span: "2009 – 2012", salle: "Salle II", name: "Les heureux hasards", obj: "gpu", brick: "tile",
    wall: 0x14261f, light: 0xd8ffd8, accent: 0x55d69a, moving: [0, 3], oubliT: 90, amb: "helix", item: "gpu",
    barriers: ["ÉCHEC", "BUG", "HASARD", "ABANDON"],
    goal: "Libérez la carte graphique de jeu vidéo. Ici, les murs glissent sur des chariots : frappez-les au bon moment.",
    why: "Une appli de statut devenue messagerie, une appli ratée devenue album photo, des cartes de jeu vidéo devenues le cerveau des IA. Le hasard aide ceux qui essaient.",
    mech: "Nouveau : des murs glissent sur des chariots. Le hasard, ça bouge.",
    people: "Jan Koum (WhatsApp), les fondateurs d'Instagram, les chercheurs d'AlexNet, les joueurs de Foldit, Hanny van Arkel, institutrice.",
    inv: "La carte graphique de jeu vidéo", fact: "En 2012, AlexNet apprend à reconnaître des images grâce à des cartes graphiques… conçues pour les jeux vidéo.",
    futur: "Une invention née à 4 h du matin pendant la Nuit de l'Info 2031, et un bug de traduction qui aide à déchiffrer une écriture antique, le linéaire A.",
    win: "Les ventilateurs tournent. Elle était faite pour jouer… elle a appris à voir.",
    disc: [{ year: 2009, title: "WhatsApp", text: "Créé pour afficher un statut, détourné par ses utilisateurs pour se parler. Aujourd'hui : des milliards de personnes." },
           { year: 2012, title: "AlexNet", text: "Entraîné sur des cartes graphiques de jeu vidéo, il lance l'intelligence artificielle moderne." }],
    pics: [["2007", "Un objet céleste trouvé par une institutrice"], ["2009", "Un statut devenu messagerie"], ["2010", "Une appli ratée, sauf ses photos"], ["2011", "Des joueurs résolvent une protéine"]],
    guide: ["Salle deux. Les heureux hasards. Rien ici n'était prévu. Même pas vous.", "Les murs bougent. Anticipez. Ou improvisez : ça a très bien marché pour eux."],
    says: { "ÉCHEC": "Échec, brisé. Instagram, 2010 : une appli qui ratait tout… sauf ses photos. Ils n'ont gardé que ça.",
            BUG: "Bug, brisé. 2009 : WhatsApp ne servait qu'à afficher un statut. Les gens s'en sont servis pour se parler.",
            HASARD: "Hasard, brisé. 2012 : l'IA apprend à voir sur des cartes graphiques faites pour jouer.",
            ABANDON: "Abandon, brisé. 2011 : des joueurs de Foldit trouvent en dix jours la forme d'une protéine de virus." },
    quiz: { type: "choice", q: "Avant de devenir une messagerie utilisée par des milliards de personnes, WhatsApp servait à…", a: ["afficher un statut", "jouer aux échecs en ligne", "partager des recettes"], ok: 0 },
    map: ["..SBBS..", "BBBVVBBB", "BKBVVBKB", "..BBBB.."] },

  { year: 2015, span: "2015", salle: "Salle III", name: "Le climat", obj: "chair", brick: "concrete",
    wall: 0x1d1a22, light: 0xffc890, accent: 0x7fd38a, oubliT: 85, amb: "pollen", item: "gavel",
    barriers: ["IMPASSE", "INDIFFÉRENCE", "MONTÉE DES EAUX", "TROP TARD"],
    goal: "Brisez l'impasse : renversez les seaux de mortier : chacun fait tomber les murs autour de lui. Puis libérez la chaise vide.",
    why: "Décembre 2015 : après des années de blocage, une coalition des pays riches et des îles menacées par la mer fait adopter l'Accord de Paris.",
    mech: "Nouveau : les seaux de mortier tiennent les murs. Renversez-en un, et tout ce qui est autour tombe avec lui. Comme un accord : une décision en entraîne d'autres.",
    people: "Tony de Brum (ministre des îles Marshall), Christiana Figueres, Laurence Tubiana, Laurent Fabius et la coalition de la haute ambition.",
    inv: "La chaise vide · réservée aux gens de 2100", fact: "12 décembre 2015 : l'Accord de Paris est adopté. Un accord imparfait, qui a changé la direction du monde et qui est encore mis à l'épreuve.",
    futur: "Chaque grande négociation réserve un siège aux générations futures. Point de départ réel : depuis sa loi de 2015, le pays de Galles a un commissaire aux générations futures.",
    win: "Adopté ! Le marteau tombe. Et sur la chaise vide, une étiquette : réservé aux gens de 2100.",
    disc: [{ year: 2015, title: "L'Accord de Paris", text: "Adopté le 12 décembre 2015, après des années de blocage, grâce à une coalition inattendue." },
           { year: 2015, title: "Les générations futures", text: "Le pays de Galles vote une loi et nomme quelqu'un pour défendre ceux qui ne sont pas encore nés." }],
    pics: [["2015", "Le marteau en forme de feuille"], ["2015", "Les îles Marshall"], ["2015", "La coalition de la haute ambition"], ["2015", "Une loi pour ceux qui ne sont pas nés"]],
    guide: ["Salle trois. Le climat. Ici, les murs tiennent grâce à de vieux seaux de mortier.", "Renversez un seau, et regardez les murs tomber en cascade. On appelle ça : briser l'impasse."],
    says: { IMPASSE: "Impasse, brisée. Des années de blocage… jusqu'à la coalition de la haute ambition.",
            "INDIFFÉRENCE": "Indifférence, brisée. Tony de Brum a parlé pour ceux que la mer menace.",
            "MONTÉE DES EAUX": "Montée des eaux, brisée. Ses îles dépassent à peine l'océan. Il n'avait pas le temps d'attendre.",
            "TROP TARD": "Trop tard, brisé. L'accord est imparfait. Mais il a changé la direction du monde." },
    quiz: { type: "code", q: "La porte est fermée par un cadenas à quatre chiffres. Gravé dessus : « L'année où près de 200 pays ont dit oui à Paris. »", code: "2015" },
    map: ["BBMBBMBB", "SBBVVBBS", "BKBVVBKB", "BCBBBBCB"] },

  { year: 2020, span: "2020 – 2023", salle: "Salle IV", name: "La santé", obj: "vial", brick: "ceramic",
    wall: 0x2b1c22, light: 0xffe4ea, accent: 0xf08bb0, oubliT: 80, amb: "pollen", item: "arn",
    lasers: [{ z: -4.15, period: 3.4, off: 0 }, { z: -3.0, period: 3.4, off: 1.7 }],
    barriers: ["PANDÉMIE", "DÉLAIS", "SECRET", "PEUR"],
    goal: "Libérez le vaccin : les lasers de quarantaine renvoient la lanterne. Passez quand ils s'éteignent.",
    why: "COVID-19 : des millions de morts, et des vaccins à ARN messager prêts en un an environ. La science a couru plus vite que jamais.",
    mech: "Nouveau : les lasers de quarantaine renvoient la lanterne. Rouge : on attend. Éteint : on fonce.",
    people: "Katalin Karikó et Drew Weissman (prix Nobel 2023), Uğur Şahin et Özlem Türeci, Zhang Yongzhen.",
    inv: "Le vaccin à ARN messager", fact: "Katalin Karikó a travaillé des décennies sur l'ARN messager, souvent sans financement, jusqu'à ce qu'il aide à sauver le monde.",
    futur: "2041 : la pandémie qui n'a jamais eu lieu. Jour 0, des capteurs repèrent un virus. Jour 2, génome partagé. Jour 5, vaccin conçu. Jour 30, épidémie contenue. Presque personne n'en a entendu parler.",
    win: "Le vaccin est libéré. La plus grande victoire de la santé, c'est celle qu'on ne remarque pas.",
    disc: [{ year: 2020, title: "Le génome publié", text: "Janvier 2020 : Zhang Yongzhen partage le génome du virus avec le monde entier." },
           { year: 2023, title: "Un Nobel pour l'ARN messager", text: "Katalin Karikó et Drew Weissman, récompensés après des décennies d'obstination." }],
    pics: [["2020", "Le génome partagé"], ["2020", "Le vaccin à ARN messager"], ["2023", "Un Nobel pour l'obstination"], ["2041", "Le calendrier d'une année ordinaire"]],
    guide: ["Salle quatre. La santé. Ici, on entre doucement : des millions de personnes ont perdu la vie.", "Les lasers de quarantaine bloquent le passage. Patience… puis courage."],
    says: { "PANDÉMIE": "Pandémie, brisée. On ne l'oubliera pas. Mais la science a couru plus vite que jamais.",
            "DÉLAIS": "Délais, brisés. Un vaccin en un an environ, au lieu de dix.",
            SECRET: "Secret, brisé. Janvier 2020 : le génome du virus est publié, ouvert à tous.",
            PEUR: "Peur, brisée. Katalin Karikó y a cru pendant des décennies, même quand personne ne la finançait." },
    quiz: { type: "choice", q: "Qui a cru à l'ARN messager pendant des décennies, même quand on lui refusait des financements ?", a: ["Katalin Karikó", "Marie Curie", "Ada Lovelace"], ok: 0 },
    map: ["SSBBBBSS", "BBBVVBBB", "BKBVVBKB", "BBBVVBBB", "BBBBBBBB"] },

  { year: 2022, span: "2022 – 2026", salle: "Salle V", name: "L'IA générative", obj: "ai", brick: "basalt",
    wall: 0x1a1726, light: 0xe2d8ff, accent: 0xa58bff, robot: true, oubliT: 75, amb: "code", item: "cerveau",
    barriers: ["COPIE", "BABEL", "SANS ORIGINE", "GASPILLAGE"],
    goal: "Rallumez l'ampoule de 20 watts : contournez le robot vigile et ouvrez la vitrine de l'IA.",
    why: "L'IA générative entre dans nos vies. Elle a été construite sur du travail humain : des milliers de personnes ont étiqueté ses données.",
    mech: "Nouveau : un robot vigile fait sa ronde et renvoie la lanterne. Passez par les côtés.",
    people: "Fei-Fei Li (ImageNet) et les milliers d'annotateurs humains qui ont étiqueté les images dont les IA ont appris.",
    inv: "L'ampoule de 20 watts · un génie humain", fact: "Un cerveau humain consomme environ 20 watts. Une grande IA de 2025, autant qu'une petite ville.",
    futur: "Le label « 100 % humain », comme le bio. Un coffre-fort de la pensée humaine, sur le modèle de la réserve de graines du Svalbard. Et des IA qui consomment autant qu'un cerveau.",
    win: "L'ampoule s'allume. Vingt watts. Un génie humain, pas une centrale de plus.",
    disc: [{ year: 2009, title: "ImageNet", text: "Fei-Fei Li et des milliers d'annotateurs étiquettent des millions d'images : les machines apprennent à voir." },
           { year: 2022, title: "Les IA qui conversent", text: "On parle à une machine dans sa propre langue, et elle répond." }],
    pics: [["2009", "Des millions d'images étiquetées"], ["2022", "Les IA qui conversent"], ["2046", "Le label 100 % humain"], ["2046", "20 W : un génie humain"]],
    guide: ["Salle cinq. L'IA. Oui, c'est une IA qui vous a envoyé en 2046. Soyez poli avec le robot.", "Il renvoie la lanterne. Passez par les côtés quand il s'éloigne."],
    says: { COPIE: "Copie, brisée. Une IA nourrie de textes d'IA s'appauvrit. Le texte humain devient précieux.",
            BABEL: "Babel, brisée. On parle à une machine dans sa propre langue.",
            "SANS ORIGINE": "Sans origine, brisé. En 2046, chaque image dit d'où elle vient. Le cent pour cent humain est un label.",
            GASPILLAGE: "Gaspillage, brisé. Vingt watts pour un cerveau. En 2046, l'IA a appris de nous." },
    quiz: { type: "choice", q: "Combien d'énergie consomme un cerveau humain ?", a: ["environ 20 watts", "environ 2 000 watts", "autant qu'une petite ville"], ok: 0 },
    map: ["BBBBBBBB", "SBBVVBBS", "BKBVVBKB", "SBBVVBBS", "BBBBBBBB"] },

  { year: 2046, span: "2046", salle: "Réserve", name: "Le Cristal de l'Oubli", obj: "crystal", brick: "basalt",
    wall: 0x0b1a20, light: 0xbff4ff, accent: 0x7ee0ff, boss: true, oubliT: 80, amb: "shards",
    goal: "Brisez le Cristal de l'Oubli : cassez ses éclats, puis frappez son cœur. Servez-vous de tous vos objets.",
    why: "Vous êtes revenu de 2046 avec des souvenirs qui s'effacent. Si le Cristal tombe, l'Archive Vivante les gardera.",
    mech: "Le cristal se protège avec ses éclats et lance des glitchs sur le cordon. Vos cinq objets sont rechargés.",
    people: "Vous.", inv: "L'Archive Vivante", fact: "Nos souvenirs du futur ne s'effaceront plus.",
    futur: "La suite n'est pas encore écrite.",
    win: "Le Cristal vole en éclats. La mémoire tient. Il reste une salle : la vôtre.",
    disc: [{ year: 2046, title: "L'Archive Vivante", text: "Rapportée de notre voyage : la mémoire de l'Humanité, protégée." }],
    pics: [["20··", "Souvenir effacé"], ["20··", "Souvenir effacé"], ["2046", "L'Archive Vivante"], ["20··", "Souvenir effacé"]],
    guide: ["La réserve. Le voici : le Cristal de l'Oubli. Il a effacé des siècles.", "Il n'a jamais rencontré quelqu'un avec un marteau de la COP21. Touches un à cinq."],
    says: {}, map: [] }
];

/* ---------- les chapitres : racontés entre deux salles ---------- */
export const STORY = [
  { k: "Prologue · 2026", t: ["Vous avez tapé une phrase dans une IA obscure. N'importe quoi.", "Vous vous êtes réveillé en 2046, dans un musée. Un conservateur vous a fait visiter.", "Puis vous êtes revenu. Seulement voilà : vos souvenirs s'effacent. Et cette nuit, l'Oubli a muré les salles.", "Je suis ce conservateur. Enfin, ce qu'il en reste dans votre mémoire. Suivez-moi."] },
  { k: "Chapitre II", t: ["Vous avez remarqué ? Les plus grandes inventions n'étaient pas toujours prévues.", "La salle suivante est pleine d'accidents. Des heureux, rassurez-vous.", "Vous emportez la carte dans la poche. Elle vous montrera le chemin."] },
  { k: "Chapitre III", t: ["Une île qui dépasse à peine l'océan. Un ministre qui n'a pas le temps d'attendre.", "Et une salle où les murs se reconstruisent tout seuls, comme les vieilles habitudes.", "Vous avez une carte graphique de jeu vidéo. Ne me demandez pas pourquoi : servez-vous-en."] },
  { k: "Chapitre IV", t: ["La salle suivante, on y entre doucement. Des millions de personnes y ont perdu la vie.", "Mais c'est aussi l'histoire d'une scientifique têtue, et d'un génome partagé avec le monde entier.", "Le marteau de la COP21 est dans votre poche. Il adopte. Il brise. Il fait les deux."] },
  { k: "Chapitre V", t: ["Vous approchez de la salle qui vous a envoyé ici. Oui : c'est une IA qui vous a fait voyager.", "Elle a appris grâce à des milliers d'humains, dont personne ne connaît le nom.", "Le flacon d'ARN messager vous protège. Mais seulement si vous l'utilisez."] },
  { k: "Chapitre VI · 2046", t: ["La réserve. Le cœur du musée. C'est là que l'Oubli a installé son cristal.", "Vous avez récupéré cinq objets. Cinq réussites humaines.", "Il est temps de s'en servir. Toutes."] },
  { k: "Épilogue", t: ["Le Cristal est brisé. Vos souvenirs tiennent… pour l'instant.", "Il reste une seule salle. La plus importante. Celle que personne n'a encore construite.", "Elle s'appelle : une lettre à 2046."] }
];

/* ---------- la sortie : une lettre à 2046 ---------- */
export const CARDS = [
  { id: "ia", t: "Écrire sans IA pendant une semaine", room: "Salle V" },
  { id: "science", t: "Rejoindre un projet de science participative", room: "Salle II" },
  { id: "phone", t: "Régler les limites de mon téléphone", room: "Salle I" },
  { id: "paris", t: "Apprendre ce que dit l'Accord de Paris", room: "Salle III" }
];
export const LETTERS = [
  "J'espère qu'en 2046 on aura encore des nuits blanches pour inventer. — Inès, 2026",
  "Cher futur, on a fait de notre mieux. Vérifie quand même nos calculs. — Yanis, 2026",
  "Si tu lis ça, c'est que le musée a tenu. Merci. — une équipe de la Nuit de l'Info"
];

/* =====================================================================
 * Le conservateur : ses répliques (une voix humaine peut les enregistrer, voir studio.html)
 * Esprit : un narrateur qui commente vos gestes avec une ironie tendre. Chaleureux, jamais méchant.
 * ===================================================================== */
const N = {
  play: ["Vous saisissez le cordon de velours. Personne ne vous l'a demandé. Mais vous le faites. C'est beau.",
         "Vous voici aux commandes. Le musée retient son souffle. Moi aussi, d'ailleurs."],
  launch: ["Et la lanterne part. Exactement comme prévu. Enfin… comme je l'avais prévu.",
           "Lancement réussi. Je l'inscris au registre."],
  lost: ["La lanterne est tombée. Je vais faire comme si je n'avais rien vu.",
         "En 2046, on appelle ça une exploration du sol. Rallumez-la.",
         "Les plus grandes inventions sont nées d'erreurs. Celle-ci, en revanche…",
         "Pas de panique. Les gardiens de nuit ont des lanternes de rechange. Beaucoup."],
  idle: ["Petite précision : le but est de toucher les murs. Pas de les admirer.",
         "Vous prenez votre temps. L'Oubli, lui, ne le prend pas.",
         "Vous êtes toujours là ? Je demande pour la lanterne."],
  vitrine: ["Pas la vitrine ! Elle est blindée. Et hors de prix.",
            "La vitrine vous remercie de votre visite. Visez plutôt les murs."],
  combo: ["Magnifique. Je l'écris dans le registre du musée. En gros.",
          "Le public applaudit. Le public fantôme. Mais il applaudit.",
          "Quel enchaînement ! Les statues en ont fait tomber leur bras."],
  bigcombo: ["Je n'ai jamais vu ça en quarante ans de nuits. Et j'ai une très bonne mémoire. Enfin, j'avais.",
             "Ralentissez, vous allez casser le musée. Ah. C'est le but."],
  near: ["Rattrapée de justesse. Vous l'aviez fait exprès, bien sûr.", "Quel réflexe ! Le cordon a eu chaud."],
  half: ["La moitié du souvenir est revenue. Je commence à me souvenir de mon prénom.", "On y est presque. Je reconnais cette salle !"],
  oubli: ["Vous sentez ça ? C'est le souvenir qui s'en va. Dépêchez-vous… gentiment.", "Attention, tout pâlit. Même moi, je deviens flou."],
  oubliHit: ["L'Oubli vous a rattrapé. Un billet de moins. Je n'ai rien dit.", "Tout s'efface une seconde… Voilà. C'est revenu. Mais il vous a coûté un billet."],
  oubliFree: ["L'Oubli vous a rattrapé… mais ici, personne n'est laissé de côté. La visite continue."],
  left3: ["Plus que trois murs. Je ne veux pas vous mettre la pression. Si : un peu."],
  last: ["Dernier mur. Le musée retient son souffle."],
  regen: ["Effet domino. Un pays dit oui, puis deux, puis cent quatre-vingt-quinze. Vous voyez le principe."],
  laser: ["Les lasers de quarantaine. Rouge, on attend. Éteint, on fonce.", "La quarantaine, c'est aussi une question de patience."],
  robot: ["Le vigile vous a renvoyé la lanterne. Il fait juste son travail. Comme moi.", "Contournez-le par les côtés. Il ne regarde jamais ses pieds."],
  pause: ["Le temps est suspendu. Ça tombe bien : c'est mon métier."],
  hintPower: ["Vous avez un objet dans votre inventaire. Il est là, en bas. Touches un à cinq. Je dis ça, je dis rien.",
              "Petit rappel : vos objets ne servent à rien dans votre poche. Enfin, dans votre inventaire."],
  maps: ["Voilà l'itinéraire. Ne me remerciez pas, remerciez 2007."],
  gpu: ["Trois lanternes. Le calcul parallèle, appliqué au patrimoine."],
  gavel: ["Adopté ! Toute une rangée, d'un coup de marteau. La diplomatie a parfois du bon."],
  arn: ["Immunité. Le cordon est protégé. Respirez."],
  cerveau: ["Vingt watts. Votre cerveau ralentit le temps. Ou le temps ralentit pour votre cerveau. On en débat encore."],
  quizOk: ["Exact ! Vous avez écouté. Je suis ému.", "Bonne réponse. La porte s'ouvre. Et mon cœur aussi, un peu."],
  quizKo: ["Hmm. Non. Mais j'aime votre confiance.", "Pas tout à fait. Relisez les cartels : ils ne sont pas là pour décorer."],
  quizGive: ["Bon. La porte va s'ouvrir quand même. Ici, personne n'est laissé de côté."],
  item: ["Objet récupéré. Il ira dans votre inventaire. Et il vous servira dans la salle suivante."],
  boss2: ["Il se fâche. Deuxième phase. Tenez bon !"],
  bossLow: ["Il se fissure ! Encore trois coups."],
  glitch: ["Un glitch ! Il vous efface le cordon. Esquivez ses tirs."],
  letter: ["Dernière salle. Écrivez à 2046. Sans IA, cette fois. Juste vous."],
  bye: ["Merci de votre visite. N'oubliez pas : le futur, c'est vous qui le construisez. Moi, je garde la boutique."]
};

/* ---------- toutes les répliques, avec un identifiant (pour la voix enregistrée) ---------- */
export const LINES = {};
for (const [g, arr] of Object.entries(N)) arr.forEach((t, i) => { LINES[`${g}_${i + 1}`] = t; });
ROOMS.forEach((R, r) => {
  R.guide.forEach((t, i) => { LINES[`salle${r + 1}_guide_${i + 1}`] = t; });
  Object.values(R.says).forEach((t, i) => { LINES[`salle${r + 1}_mur_${i + 1}`] = t; });
  LINES[`salle${r + 1}_victoire`] = R.win;
});
STORY.forEach((c, i) => c.t.forEach((t, k) => { LINES[`chapitre${i}_${k + 1}`] = t; }));
export const TEXT2ID = Object.fromEntries(Object.entries(LINES).map(([k, v]) => [v, k]));
export function line(group) {
  const ids = Object.keys(LINES).filter(k => k.startsWith(group + "_") && /_\d+$/.test(k) && k.split("_").length === 2);
  return LINES[ids[Math.floor(Math.random() * ids.length)]] || "";
}
