// What the room says at each year of the time rail. A year without a line keeps the one before it.
import type { VisitRoom } from '../core/progress'

export const YEAR_LINES: Record<VisitRoom, [year: number, text: string][]> = {
  'futur-1': [
    [2006, 'Dans la poche : des clés, un ticket, un téléphone qui téléphone.'],
    [2007, 'Un écran sans touches. Un seul, sur un socle.'],
    [2010, 'On photographie son assiette.'],
    [2013, 'On ne demande plus son chemin.'],
    [2016, 'La première chose touchée le matin.'],
    [2020, 'Tout le monde, dans des petites fenêtres.'],
    [2023, 'Le fil n’a plus de fin.'],
    [2026, 'Vous êtes ici.'],
  ],
  'passe-2': [
    [2006, 'La rue est pleine. Personne ne la regarde.'],
    [2012, 'Dans un laboratoire, une demande d’argent est refusée. Encore.'],
    [2019, 'Dernier hiver ordinaire.'],
    [2020, 'Plus un bruit.'],
    [2021, 'Une file, une chaise, une piqûre, un quart d’heure d’attente.'],
    [2023, 'Un prix Nobel pour l’idée refusée.'],
    [2026, 'La rue est pleine. On la regarde un peu mieux.'],
  ],
  'futur-2': [
    [2006, 'Quelques photos. Quelques mots.'],
    [2009, 'Des gens écrivent « chat » sous des chats. Des millions de fois.'],
    [2012, 'La machine reconnaît le chat.'],
    [2017, 'Elle termine vos phrases.'],
    [2022, 'Elle les commence.'],
    [2024, 'Elle se relit elle-même.'],
    [2026, 'Qui a écrit ça ?'],
  ],
  'passe-3': [
    [2006, 'Les îles Marshall. Deux mètres au-dessus de l’eau.'],
    [2009, 'Copenhague. On rentre sans accord.'],
    [2013, 'L’eau, elle, avance.'],
    [2015, '12 décembre. Le marteau tombe. Des gens pleurent dans une salle de conférence.'],
    [2018, 'Des enfants quittent l’école le vendredi.'],
    [2023, 'On recompte. Il manque des degrés.'],
    [2026, 'Toujours à l’épreuve.'],
  ],
  'passe-1': [
    [2006, 'Des tiroirs fermés.'],
    [2007, 'Une tache verte.'],
    [2009, 'Un statut mal utilisé.'],
    [2010, 'Une appli ratée, sauf un bouton.'],
    [2012, 'Deux cartes pour jouer.'],
    [2018, 'On range mal. Tant mieux.'],
    [2026, 'Il reste des tiroirs.'],
  ],
}

export const yearLine = (room: VisitRoom, year: number) => YEAR_LINES[room].filter(([y]) => y <= year).at(-1)?.[1] ?? ''
