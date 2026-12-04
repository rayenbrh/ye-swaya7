import { TeamFrame, type ProjectProps } from '../../kit'

/** « To IA or not to BE »: the team's inspector (github.com/aya437/ayadefi). */
export default function Project({ ctx }: ProjectProps) {
  return <TeamFrame ctx={ctx} src="/defis/turing/index.html?musee=1" title="To IA or not to BE" note="L’inspecteur a tamponné." />
}
