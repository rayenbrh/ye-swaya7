import { useEffect } from 'react'
import { navigate, useRoute } from './core/router'
import { useSettings } from './core/store'
import { Museum } from './museum/Museum'
import { PlanPage } from './pages/PlanPage'
import { NotFound } from './pages/NotFound'
import { Credits } from './pages/Credits'
import { useUi } from './core/ui'
import './painted/painted.css'


export default function App() {
  const route = useRoute()
  const textSize = useSettings((s) => s.textSize)
  const reducedMotion = useSettings((s) => s.reducedMotion)
  const announceText = useUi((s) => s.announce)
  useEffect(() => {
    document.documentElement.style.fontSize = `${textSize * 100}%`
    document.documentElement.classList.toggle('reduced-motion', reducedMotion)
  }, [textSize, reducedMotion])
  // old addresses of the first story
  const redirect = route.name === 'redirect' ? route.to : null
  useEffect(() => {
    if (redirect) navigate(redirect, { replace: true })
  }, [redirect])

  let page
  switch (route.name) {
    case 'map':
      page = <Museum room={null} />
      break
    case 'gallery':
      page = <Museum room={null} gallery />
      break
    case 'room':
      page = <Museum room={route.room} />
      break
    case 'plan':
      page = <PlanPage />
      break
    case 'credits':
      page = <Credits />
      break
    case 'redirect':
      page = null
      break
    default:
      page = <NotFound />
  }
  return (
    <>
      {page}
      <div className="sr-only" role="status" aria-live="polite">{announceText}</div>
    </>
  )
}
