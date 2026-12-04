// The museum: one painted place at a time, and the paper interface on top.
import { useEffect, useState } from 'react'
import { OFFICE, isVisitRoom, kindOf, roomOfTrial, type RoomId, type TrialId } from '../core/progress'
import { navigate, roomPath, searchParam } from '../core/router'
import { soundWanted, useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { Dialogue } from '../kit/Dialogue'
import { AudioGuide, AudioGuideCorner, FoldedPlan, JuryMenu, Notebook, StorageNotice, TicketCorner, TicketDesk, Transcript, usePaperKeys } from './Paperwork'
import { VisitRoomOverlay } from './RoomOverlay'
import { OfficeOverlay } from './Office'
import { isOfficeOpen } from './navigation'
import { GallerySheet, SkipSequence, useIdleReactions } from './Welcome'
import type { SpaceId } from '../painted/keys'
import { PaintedBackdrop, PaintedYear } from '../painted/PaintedBackdrop'
import { Cinema } from '../painted/Cinema'
import { allowSound, PaintedEnter, PaintedHallDoors } from '../painted/PaintedHall'
import { PaintedHotspots } from '../painted/PaintedHotspots'
import { usePaintedWelcome } from '../painted/PaintedWelcome'

export function Museum({ room, gallery = false }: { room: RoomId | null; gallery?: boolean }) {
  const reduced = useSettings((s) => s.reducedMotion)
  const [fade, setFade] = useState(false)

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
  // the office by its address, too early: back to the hall
  const isLocked = room === OFFICE && searchParam('scene') !== 'fin' && !isOfficeOpen()
  useEffect(() => {
    if (!isLocked) return
    useUi.getState().set({ entered: true })
    navigate('/', { replace: true })
  }, [isLocked])
  const shown = trial || isLocked ? null : room

  // reduced motion: places change with a 250 ms dissolve; otherwise the visitor walks through the axone
  useEffect(() => {
    if (!reduced) return
    setFade(true)
    const t = setTimeout(() => setFade(false), 250)
    return () => clearTimeout(t)
  }, [room, reduced])

  useEffect(() => {
    const bump = () => useUi.getState().set({ lastActivity: Date.now() })
    addEventListener('pointerdown', bump)
    addEventListener('keydown', bump)
    return () => {
      removeEventListener('pointerdown', bump)
      removeEventListener('keydown', bump)
    }
  }, [])

  // the first click or key, wherever the visitor arrives, is where the browser allows sound:
  // on a first visit, or if it was on last time
  useEffect(() => {
    const wake = () => {
      const st = useSettings.getState()
      if (!st.sound && (!st.warned || soundWanted)) allowSound(true)
    }
    addEventListener('pointerdown', wake, { once: true, capture: true })
    addEventListener('keydown', wake, { once: true, capture: true })
    return () => {
      removeEventListener('pointerdown', wake, true)
      removeEventListener('keydown', wake, true)
    }
  }, [])

  usePaperKeys()
  const entered = useUi((s) => s.entered)
  // back from a room, the visitor is inside: '/' is the hall
  useEffect(() => {
    if (shown && !useUi.getState().entered) useUi.getState().set({ entered: true })
  }, [shown])
  const spaceId: SpaceId = shown ?? (gallery ? 'galerie' : entered ? 'hall' : 'exterior')
  usePaintedWelcome(!shown && entered && !gallery)
  useIdleReactions(entered)

  // the gallery corridor: paper sheet with the quiz after a short walk in
  const [galleryOpen, setGalleryOpen] = useState(false)
  useEffect(() => {
    if (!gallery) return
    useUi.getState().set({ entered: true })
    const t = setTimeout(() => setGalleryOpen(true), 1200)
    return () => clearTimeout(t)
  }, [gallery])

  const isOffice = shown === OFFICE
  return (
    <div className={`museum is-painted${shown ? ' has-room' : ''}`}>
      <PaintedBackdrop space={spaceId} room={shown} />
      <Cinema space={spaceId} room={shown} />
      {shown && isOffice && <OfficeOverlay key={shown} />}
      {shown && isVisitRoom(shown) && (
        <>
          <VisitRoomOverlay key={shown} id={shown} />
          <PaintedYear room={shown} />
          <PaintedHotspots key={`spots-${shown}`} id={shown} />
        </>
      )}
      <div className={`fade${fade ? ' is-on' : ''}`} aria-hidden="true" />
      {!shown && !entered && <PaintedEnter />}
      {!shown && entered && !gallery && (
        <>
          <PaintedHallDoors />
          <TicketDesk />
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
    </div>
  )
}
