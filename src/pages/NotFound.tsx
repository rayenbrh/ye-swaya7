import { navigate } from '../core/router'
import { MoonIcon } from '../kit'
import { InkLink, Notice } from '../kit/paper'

// 404: a slip of paper in the dark.
export function NotFound() {
  return (
    <main className="page page--center">
      <Notice center role="alert">
        <MoonIcon phase={0.05} size={48} />
        <h1>Rien ne va plus.</h1>
        <p>Cette salle n’a pas encore été oubliée. Elle n’existe pas.</p>
        <InkLink onClick={() => navigate('/')}>Retour au hall</InkLink>
      </Notice>
    </main>
  )
}
