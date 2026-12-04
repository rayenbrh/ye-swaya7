import { TeamFrame, type ProjectProps } from '../../kit'

/** « All in »: the team's 3D roulette (github.com/medtaherzanina-afk/3D-casino) with a hidden year. */
export default function Project({ ctx }: ProjectProps) {
  return <TeamFrame ctx={ctx} src="/defis/casino/index.html?musee=1" title="All in" note="L’année cachée est sortie." />
}
