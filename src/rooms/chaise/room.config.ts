import type { RoomConfig } from '../../kit'

// V3 challenge module: « La chaise vide » (Le Climat / passe-3).
export const config: RoomConfig = {
  roomId: 'salle-3',
  accent: 'sea',
  spawn: { position: [0, 2.2, -5.0], target: [0, 1.0, 0] },
  levels: {
    facile: {},
    moyen: {},
    difficile: {},
  },
  tutorial: [
    'Asseyez-vous sur la petite chaise réservée aux habitants de 2100.',
    'Écoutez trois motions et votez pour, contre ou demandez pourquoi.',
    'Chaque choix transforme la maquette de 2100 et reste inscrit au bureau.',
  ],
  voices: [],
  stage: { surface: 'table', safeArea: { top: 0.14, right: 0.05, bottom: 0.14, left: 0.05 } },
  quiz: false,
}
