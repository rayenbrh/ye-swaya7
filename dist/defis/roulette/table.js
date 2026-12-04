// La table en 3D de l'équipe, derrière le jeu du musée (defi-casino.js). Sans WebGL, la roue plate reste.
import * as THREE from 'three'
import { CasinoScene } from './three/CasinoScene.js'

const rien = () => {}
export function creer(canvas, roue, { tic = rien, calme = false } = {}) {
  const s = new CasinoScene(canvas, new Proxy({}, { get: (_, k) => (k === 'onWheelTick' ? tic : rien) }))
  s.spinSeconds = calme ? 0.9 : 4.6
  s.interactives.length = 0
  // seule la roulette compte : les deux autres tables disparaissent
  const p = new THREE.Vector3()
  s.scene.children.forEach((o) => { o.getWorldPosition(p); if (!o.isLight && (o.isGroup || o.isMesh) && Math.abs(p.x) > 3.4 && Math.abs(p.x) < 9) o.visible = false })
  const tex = new THREE.CanvasTexture(roue)
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
  tex.repeat.set(0.804, 0.804); tex.offset.set(0.098, 0.098)
  s.rouletteWheel.material.map = tex; s.rouletteWheel.material.needsUpdate = true

  s.setStation('roulette', true)
  const w = s.rouletteWheel.getWorldPosition(new THREE.Vector3())
  const cadre = (pres) => {
    const haut = innerWidth < 861
    s.camTarget.set(w.x + 0.12, w.y + (pres ? 1.35 : 1.75), w.z + (pres ? 1.0 : 1.45) * (haut ? 1.25 : 1))
    s.camLookTarget = new THREE.Vector3(w.x, w.y, w.z)
  }
  const place = () => {
    const W = innerWidth, H = innerHeight, haut = W < 861
    s.camera.setViewOffset(W, H, haut ? 0 : W * 0.23, haut ? H * 0.31 : 0, W, H); cadre(false)
  }
  place(); s.camPos.set(w.x + 1.6, w.y + 3, w.z + 4.2)
  addEventListener('resize', function f() { if (!canvas.isConnected) return removeEventListener('resize', f); place() })
  return {
    scene: s,
    maj() { tex.needsUpdate = true },
    lancer(annee) { cadre(true); s.pulseBotAction(); return new Promise((ok) => s.spinRouletteWheel(annee, () => { setTimeout(() => cadre(false), 1400); ok() })) },
  }
}
