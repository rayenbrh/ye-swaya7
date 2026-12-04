import { TeamFrame, type ProjectProps } from '../../kit'

/** « Casse-site »: the team's wall (github.com/ranim26/casse_site). */
export default function Project({ ctx }: ProjectProps) {
  return <TeamFrame ctx={ctx} src="/defis/casse-site/jeu/index.html?musee=1" title="Casse-site" note="Le mur est tombé." />
}
