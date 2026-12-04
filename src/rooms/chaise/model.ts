// Pure simulation model for « La chaise vide » (Le Climat, 2039 / 2100).
// No React, no DOM, no timer, no score.

export type VoteChoice = 'pour' | 'contre' | 'pourquoi'

export type MotionId = 'littoral' | 'foret' | 'eau'

export interface Model2100 {
  /** -3 (submerged / pressured seawalls) to +3 (healthy receding marshland) */
  shore: number
  /** -2 (sparse canopy) to +4 (dense canopy) */
  trees: number
  /** 1 to 8 lit windows in the town of 2100 */
  litWindows: number
}

export interface MotionOption {
  choice: VoteChoice
  label: string
  delta: { shore: number; trees: number; litWindows: number }
  /** One honest sentence on the cost and the gain. */
  costAndGain: string
}

export interface MotionDef {
  id: MotionId
  number: 1 | 2 | 3
  title: string
  text: string
  options: Record<VoteChoice, MotionOption>
}

export interface VoteRecord {
  motionId: MotionId
  motionTitle: string
  choice: VoteChoice
  costAndGain: string
}

export interface ChairState {
  seated: boolean
  motionIndex: number
  awaitingNext: boolean
  finished: boolean
  votes: VoteChoice[]
  records: VoteRecord[]
  model: Model2100
}

export const INITIAL_MODEL_2100: Model2100 = {
  shore: 0,
  trees: 1,
  litWindows: 4,
}

export const MOTIONS: readonly MotionDef[] = [
  {
    id: 'littoral',
    number: 1,
    title: 'Reculer le quartier du port avant la montée des eaux',
    text: 'Déplacer trois mille logements vers les hauteurs et rendre la rive basse aux marais d’ici 2050.',
    options: {
      pour: {
        choice: 'pour',
        label: 'Pour',
        delta: { shore: 2, trees: 1, litWindows: 0 },
        costAndGain: 'Les habitants du quai perdent leurs repères aujourd’hui, mais la côte de 2100 respire sans digues hors de prix.',
      },
      contre: {
        choice: 'contre',
        label: 'Contre',
        delta: { shore: -2, trees: 0, litWindows: 1 },
        costAndGain: 'Le port garde ses rues vivantes à court terme, mais il faudra bâtir des murs de plus en plus hauts face aux marées.',
      },
      pourquoi: {
        choice: 'pourquoi',
        label: 'Je demande pourquoi',
        delta: { shore: 1, trees: 0, litWindows: 1 },
        costAndGain: 'Le chantier prend six mois de retard pour entendre chaque famille, mais le déplacement devient une décision partagée.',
      },
    },
  },
  {
    id: 'foret',
    number: 2,
    title: 'Sanctuariser la forêt communale et équiper les toits publics',
    text: 'Interdire toute coupe industrielle pendant cinquante ans et poser des tuiles solaires sur les écoles et halles.',
    options: {
      pour: {
        choice: 'pour',
        label: 'Pour',
        delta: { shore: 0, trees: 2, litWindows: 1 },
        costAndGain: 'Les travaux pèsent sur le budget local pendant dix ans, mais les étés de 2100 gardent de l’ombre et une énergie sobre.',
      },
      contre: {
        choice: 'contre',
        label: 'Contre',
        delta: { shore: 0, trees: -1, litWindows: -1 },
        costAndGain: 'La commune préserve sa trésorerie immédiate, mais la canopée recule et les factures d’énergie alourdissent le siècle suivant.',
      },
      pourquoi: {
        choice: 'pourquoi',
        label: 'Je demande pourquoi',
        delta: { shore: 0, trees: 1, litWindows: 1 },
        costAndGain: 'Vous exigez d’abord un inventaire des toits déjà fragiles, ce qui ralentit la pose mais évite d’abîmer des charpentes anciennes.',
      },
    },
  },
  {
    id: 'eau',
    number: 3,
    title: 'Plafonner les prélèvements d’eau en été',
    text: 'Réduire d’un tiers le pompage intensif en juillet et août pour préserver les nappes et les vergers vivriers.',
    options: {
      pour: {
        choice: 'pour',
        label: 'Pour',
        delta: { shore: 1, trees: 1, litWindows: 0 },
        costAndGain: 'Certaines exploitations perdent en rendement immédiat et doivent changer de cultures, mais les puits coulent encore en 2100.',
      },
      contre: {
        choice: 'contre',
        label: 'Contre',
        delta: { shore: -1, trees: -1, litWindows: -1 },
        costAndGain: 'Les contrats agricoles actuels tiennent sans rupture, mais les nappes baissent d’un mètre par décennie jusqu’au bout du siècle.',
      },
      pourquoi: {
        choice: 'pourquoi',
        label: 'Je demande pourquoi',
        delta: { shore: 1, trees: 1, litWindows: 1 },
        costAndGain: 'Vous demandez pourquoi les fuites du réseau ne sont pas réparées avant de rationner, ce qui complique l’accord mais rend l’effort plus juste.',
      },
    },
  },
] as const

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

export function createInitialChairState(): ChairState {
  return {
    seated: false,
    motionIndex: 0,
    awaitingNext: false,
    finished: false,
    votes: [],
    records: [],
    model: { ...INITIAL_MODEL_2100 },
  }
}

export function sitDown(state: ChairState): ChairState {
  if (state.seated) return state
  return { ...state, seated: true }
}

export function castVote(state: ChairState, choice: VoteChoice): ChairState {
  if (!state.seated || state.finished || state.awaitingNext) return state
  const motion = MOTIONS[state.motionIndex]
  if (!motion) return state
  const option = motion.options[choice]
  const nextModel: Model2100 = {
    shore: clamp(state.model.shore + option.delta.shore, -3, 3),
    trees: clamp(state.model.trees + option.delta.trees, -2, 4),
    litWindows: clamp(state.model.litWindows + option.delta.litWindows, 1, 8),
  }
  const record: VoteRecord = {
    motionId: motion.id,
    motionTitle: motion.title,
    choice,
    costAndGain: option.costAndGain,
  }
  return {
    ...state,
    awaitingNext: true,
    votes: [...state.votes, choice],
    records: [...state.records, record],
    model: nextModel,
  }
}

export function nextMotion(state: ChairState): ChairState {
  if (!state.awaitingNext || state.finished) return state
  const nextIdx = state.motionIndex + 1
  if (nextIdx >= MOTIONS.length) {
    return {
      ...state,
      motionIndex: MOTIONS.length,
      awaitingNext: false,
      finished: true,
    }
  }
  return {
    ...state,
    motionIndex: nextIdx,
    awaitingNext: false,
  }
}

export function voteLabel(choice: VoteChoice): string {
  switch (choice) {
    case 'pour':
      return 'Pour'
    case 'contre':
      return 'Contre'
    case 'pourquoi':
      return 'Je demande pourquoi'
  }
}

export function describeModel2100(model: Model2100): { shoreText: string; treesText: string; windowsText: string } {
  const shoreText =
    model.shore < 0
      ? 'Rivage sous pression : la mer frappe le bas des digues.'
      : model.shore === 0
        ? 'Rivage en équilibre fragile, défendu au jour le jour.'
        : 'Rivage apaisé : des marais absorbent les grandes marées.'

  const treesText =
    model.trees <= 0
      ? 'Peu d’arbres : la chaleur reste tard le soir sur les places.'
      : model.trees <= 2
        ? 'Boisements présents, maintenus avec soin lors des étés secs.'
        : 'Canopée dense sur les hauteurs et le long des rives.'

  const windowsText =
    model.litWindows <= 2
      ? `${model.litWindows} ${model.litWindows > 1 ? 'fenêtres allumées' : 'fenêtre allumée'} le soir : le bourg s’est clairsemé.`
      : model.litWindows <= 5
        ? `${model.litWindows} fenêtres allumées le soir sur les hauteurs.`
        : `${model.litWindows} fenêtres allumées le soir : le quartier reste vivant.`

  return { shoreText, treesText, windowsText }
}

/** Stored in progress.choices.votes for the office montage (same format as juryDefaults). */
export function formatVotesForOffice(votes: readonly VoteChoice[]): string {
  return votes.join(',')
}

/** Short French sentence (<= 140 chars) for ctx.complete({ note }). */
export function formatVotesNote(votes: readonly VoteChoice[]): string {
  const words = votes.map(voteLabel).join(', ')
  const raw = `Votes pour 2100 : ${words}.`
  return raw.slice(0, 140)
}
