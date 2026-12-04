// The museum: one 3D canvas for the whole site, and the interface on top.
import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { OFFICE, isVisitRoom, kindOf, roomOfTrial, type RoomId, type TrialId } from '../core/progress'
import { navigate, roomPath, searchParam } from '../core/router'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { Dialogue } from '../kit/Dialogue'
import { AnchorProjector, CodeEnvironment, MoonIcon, Post } from '../kit'
import { AudioGuide, AudioGuideCorner, DoorPlaque, FoldedPlan, JuryMenu, Notebook, StorageNotice, TicketCorner, TicketDesk, Transcript, usePaperKeys } from './Paperwork'
import { Notice } from '../kit/paper'
import { MemoryRoom3D } from './RoomScene'
import { VisitRoomOverlay } from './RoomOverlay'
import { OfficeOverlay } from './Office'
import { GallerySheet, Onboarding, SkipSequence, useIdleReactions, useWelcome } from './Welcome'
import { CameraRig } from './camera/CameraRig'
import { useCamera } from './camera/store'
import { useCameraInput } from './camera/input'
import { CueDriver } from '../kit/three/light'
import { SpaceDirector } from './spaces/SpaceDirector'
import { ROOM_CENTER, type SpaceId } from './spaces'
import { Axone } from './spaces/axone'
import { SPACES } from './spaces'
import { Exterior } from './spaces/exterior'
import { Hall } from './spaces/hall'
import { Bureau } from './spaces/bureau'
import { Galerie } from './spaces/galerie'
import { UI } from '../content/texts'
import { painted } from '../painted/mode'
import { PaintedBackdrop } from '../painted/PaintedBackdrop'
import { Cinema } from '../painted/Cinema'
import { PaintedEnter, PaintedHallDoors } from '../painted/PaintedHall'
import { PaintedHotspots } from '../painted/PaintedHotspots'
import { usePaintedWelcome } from '../painted/PaintedWelcome'

export function Museum({ room, dev = false, gallery = false }: { room: RoomId | null; dev?: boolean; gallery?: boolean }) {
  // screenshots: ?capture=first-frame or ?station=<space>.<id> hide the whole interface
  const capture = searchParam('capture') === 'first-frame' || !!searchParam('station')
  const reduced = useSettings((s) => s.reducedMotion)
  const [fade, setFade] = useState(false)
  const [ready, setReady] = useState(false)
  const isPainted = painted() && !capture && !dev

  // a trial's address (/salle/N, for the examiners) opens its room directly on the challenge
  const trial = room && kindOf(room) === 'trial' ? (room as TrialId) : null
  useEffect(() => {
    if (!trial) return
    const target = roomOfTrial(trial)
    const st = useProgress.getState()
    if (st.p.phases[target] !== 'restored') st.setPhase(target, 'challenge')
    if (!st.p.ticketed) st.setName('')
    useUi.getState().set({ entered: true, welcomed: true })
    navigate(roomPath(target) + location.search, { replace: true })
  }, [trial])
  const shown = trial ? null : room

  // reduced motion: places change with a 250 ms dissolve; otherwise the visitor walks through the axone
  useEffect(() => {
    if (!reduced) return
    setFade(true)
    const t = setTimeout(() => setFade(false), 250)
    return () => clearTimeout(t)
  }, [room, reduced])
  // a direct link to a room starts inside it: no intro, no pop-up
  const [landedInRoom] = useState(() => !!room)

  useEffect(() => {
    const bump = () => useUi.getState().set({ lastActivity: Date.now() })
    addEventListener('pointerdown', bump)
    addEventListener('keydown', bump)
    return () => {
      removeEventListener('pointerdown', bump)
      removeEventListener('keydown', bump)
    }
  }, [])

  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  useCameraInput(root, !capture && !isPainted)
  usePaperKeys()
  const entered = useUi((s) => s.entered)
  // back from a room, the visitor is inside: '/' is the hall
  useEffect(() => {
    if (shown && !useUi.getState().entered) useUi.getState().set({ entered: true })
  }, [shown])
  const spaceId: SpaceId = shown ?? (gallery ? 'galerie' : entered ? 'hall' : 'exterior')
  const quality = useQuality()
  useWelcome(!isPainted && !shown && !dev && !capture && !gallery)
  usePaintedWelcome(isPainted && !shown && entered && !dev && !capture && !gallery)
  useIdleReactions(!capture && entered)

  // the gallery corridor: paper sheet with the quiz after a short walk in
  const [galleryOpen, setGalleryOpen] = useState(false)
  useEffect(() => {
    if (!gallery) return
    useUi.getState().set({ entered: true })
    const t = setTimeout(() => {
      if (!useCamera.getState().goTo('mid', { onArrive: () => setGalleryOpen(true) })) setGalleryOpen(true)
    }, 1200)
    return () => clearTimeout(t)
  }, [gallery])

  const isOffice = shown === OFFICE
  return (
    <div ref={setRoot} className={`museum${shown ? ' has-room' : ''}${isPainted ? ' is-painted' : ''}`}>
      {isPainted ? (
        <>
          <PaintedBackdrop space={spaceId} room={shown} onReady={() => setReady(true)} />
          <Cinema space={spaceId} room={shown} />
        </>
      ) : (
        <World capture={capture} forgotten={0} dawn={0} onReady={() => setReady(true)}>
          <group key={spaceId}>
            {!shown ? (
              spaceId === 'exterior' ? <Exterior quality={quality} /> : spaceId === 'galerie' ? <Galerie /> : <Hall />
            ) : isOffice ? (
              <Bureau />
            ) : (
              <group position={ROOM_CENTER}>
                <MemoryRoom3D id={shown as Exclude<RoomId, TrialId>} />
              </group>
            )}
            {SPACES[spaceId].entrance && <Axone exitColor={SPACES[spaceId].color} />}
            <SpaceDirector id={spaceId} />
          </group>
        </World>
      )}
      {shown && !capture && (isOffice ? <OfficeOverlay key={shown} /> : isVisitRoom(shown) ? (
        <>
          <VisitRoomOverlay key={shown} id={shown} />
          {isPainted && <PaintedHotspots id={shown} />}
        </>
      ) : null)}
      <div className={`fade${fade ? ' is-on' : ''}`} aria-hidden="true" />
      {!ready && !capture && !isPainted && (
        <div className="loader">
          <Notice center>
            <MoonIcon phase={0.2} size={48} />
            <p>{UI.loading}</p>
          </Notice>
        </div>
      )}
      {!capture && (
        <>
          {isPainted && !shown && !entered && <PaintedEnter />}
          {isPainted && !shown && entered && <PaintedHallDoors />}
          {!shown && entered && (
            <>
              <TicketDesk />
              {!isPainted && <DoorPlaque />}
            </>
          )}
          {entered && (
            <>
              <TicketCorner />
              <AudioGuideCorner />
            </>
          )}
          {galleryOpen && <GallerySheet onClose={() => { setGalleryOpen(false); navigate('/') }} />}
          <FoldedPlan />
          <Notebook />
          <AudioGuide />
          <Transcript />
          <Dialogue />
          <SkipSequence />
          <StorageNotice />
          <JuryMenu />
          {!dev && !(landedInRoom && shown) && !gallery && <Onboarding />}
        </>
      )}
    </div>
  )
}

/** Tells the interface when the first frames are drawn (the loader then fades). */
function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  useFrame(() => {
    if (++n.current === 4) onReady()
  })
  return null
}

/** Picks a render quality from the measured frame rate (setting "Automatique"). */
function AutoQuality() {
  const acc = useRef({ t: 0, n: 0, done: false })
  useFrame((_, dt) => {
    const a = acc.current
    if (a.done || useSettings.getState().quality !== 'auto') return
    a.t += dt
    a.n++
    if (a.t > 3) {
      const fps = a.n / a.t
      a.done = true
      useUi.getState().set({ autoQuality: fps < 38 ? 'low' : fps < 55 ? 'medium' : 'high' })
    }
  })
  return null
}

export function useQuality(): 'low' | 'medium' | 'high' {
  const forced = searchParam('quality') as 'low' | 'medium' | 'high' | null
  const q = useSettings((s) => forced ?? s.quality)
  const auto = useUi((s) => s.autoQuality)
  return q === 'auto' ? auto : q
}

/** The single canvas. Quality: pixel ratio, bloom and shadows follow the setting. */
export function World({ children, capture, forgotten, dawn, onReady }: { children: ReactNode; capture: boolean; forgotten: number; dawn: number; onReady: () => void }) {
  const quality = useQuality()
  const dpr: [number, number] = capture ? [window.devicePixelRatio, window.devicePixelRatio] : quality === 'low' ? [0.7, 1] : quality === 'high' ? [1, 2] : [1, 1.4]
  return (
    <Canvas
      className="world"
      dpr={dpr}
      shadows={quality === 'high'}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', preserveDrawingBuffer: capture }}
      camera={{ fov: 45, near: 0.1, far: 400, position: [0, 30, 60] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        {children}
        <CameraRig />
        <CueDriver />
        <CodeEnvironment intensity={0.16} />
        <AnchorProjector />
        <AutoQuality />
        <Ready onReady={onReady} />
        <Post quality={quality} forgotten={forgotten} dawn={dawn} frozen={capture} />
      </Suspense>
    </Canvas>
  )
}
