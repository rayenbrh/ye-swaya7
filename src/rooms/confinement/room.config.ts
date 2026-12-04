import type { RoomConfig } from '../../kit'

// V3 challenge module: « Contenir l'épidémie » (La Santé / passe-2).
export const config: RoomConfig = {
  roomId: 'salle-2',
  accent: 'sea',
  spawn: { position: [0, 2.2, -5.0], target: [0, 1.1, 0] },
  levels: {
    facile: {},
    moyen: {},
    difficile: {},
  },
  tutorial: [
    'Douze quartiers sont reliés sur une carte papier. Vous disposez de huit tours.',
    'Posez les capteurs dans les eaux usées, partagez le génome, puis concevez le vaccin.',
    'Aucune limite de temps, aucun point. Chaque issue éclaire 2041.',
  ],
  voices: [],
  stage: { surface: 'table', safeArea: { top: 0.14, right: 0.05, bottom: 0.14, left: 0.05 } },
  quiz: false,
}
