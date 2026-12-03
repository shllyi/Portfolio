import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import cardFront from '../assets/Slide 16_9 - 1.png'
import cardBack from '../assets/Slide 16_9 - 2.png'
import stampImg from '../assets/stamp.jpg'
import type { SectionId } from './Navbar'
import './EnvelopeSection.css'

type Props = {
  // Kept optional so the parent doesn't break; the envelope no longer uses them.
  onNavigate?: (id: SectionId) => void
  onOpenResume?: () => void
  onBurst: (x: number, y: number, count?: number) => void
}

type Phase = 'inside' | 'out'

type DragState = {
  pointerId: number
  startX: number
  startY: number
  originX: number
  originY: number
  lastX: number
  rect: DOMRect
  moved: boolean
}

/* ---------- Tuning ---------- */
const ENV_TILT = -8 // envelope rotation (deg). Negative = leans left
const CARD_BASE_IN = 5 // extra card rotation while tucked (visual = ENV_TILT + this)
const CARD_BASE_OUT = 10 // extra card rotation once it's out
const OUT_SCALE = 1.2
const LIFT_SCALE = 1.27
const EDGE = 6
const NUDGE = 24

/* ---------- Helpers ---------- */
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

// The envelope is rotated, so the card's drag offsets live in the rotated frame.
const rotate = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }
}
const toLocal = (x: number, y: number) => rotate(x, y, -ENV_TILT)
const toScreen = (x: number, y: number) => rotate(x, y, ENV_TILT)

function clickOrigin(e: MouseEvent<HTMLElement>) {
  if (e.detail === 0) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: e.clientX, y: e.clientY }
}

export default function EnvelopeSection({ onBurst }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const drag = useRef<DragState | null>(null)
  const phaseRef = useRef<Phase>('inside')
  const dropRef = useRef(false)
  const timers = useRef<number[]>([])
  const tiltTimer = useRef<number>(0)

  const [inView, setInView] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('inside')
  const [elevated, setElevated] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [tilt, setTilt] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dropReady, setDropReady] = useState(false)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting))
      },
      { threshold: 0.04 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const list = timers.current
    return () => {
      list.forEach((t) => window.clearTimeout(t))
      window.clearTimeout(tiltTimer.current)
    }
  }, [])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const changePhase = (next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }

  const setDrop = (value: boolean) => {
    dropRef.current = value
    setDropReady(value)
  }

  const burstFromCard = (count: number) => {
    const r = cardRef.current?.getBoundingClientRect()
    if (r) onBurst(r.left + r.width / 2, r.top + r.height / 2, count)
  }

  // Keep a screen-space shift inside the stage
  const clampShift = (rect: DOMRect, sx: number, sy: number) => {
    const stage = stageRef.current?.getBoundingClientRect()
    if (!stage) return { x: sx, y: sy }
    return {
      x: clamp(sx, stage.left + EDGE - rect.left, stage.right - EDGE - rect.right),
      y: clamp(sy, stage.top + EDGE - rect.top, stage.bottom - EDGE - rect.bottom),
    }
  }

  // Card centre relative to the envelope body, in the envelope's rotated frame
  const cardVsBody = () => {
    const card = cardRef.current
    const body = bodyRef.current
    if (!card || !body) return null
    const cr = card.getBoundingClientRect()
    const br = body.getBoundingClientRect()
    const v = toLocal(
      cr.left + cr.width / 2 - (br.left + br.width / 2),
      cr.top + cr.height / 2 - (br.top + br.height / 2),
    )
    return {
      x: v.x,
      y: v.y,
      bw: body.offsetWidth,
      bh: body.offsetHeight,
      cw: card.offsetWidth,
      ch: card.offsetHeight,
    }
  }

  /* ---------- Card actions ---------- */

  const pullOut = () => {
    const card = cardRef.current
    if (!card || !isOpen) return
    burstFromCard(14)
    const want = toScreen(0, -card.offsetHeight * 0.95)
    const shift = clampShift(card.getBoundingClientRect(), want.x, want.y)
    const local = toLocal(shift.x, shift.y)
    setPos({ x: local.x, y: local.y })
    setTilt(0)
    setFlipped(false)
    changePhase('out')
    // Stay behind the pocket until the card has slid clear of it
    later(() => setElevated(phaseRef.current === 'out'), 420)
  }

  const tuck = (withBurst = true) => {
    if (withBurst) burstFromCard(8)
    setPos({ x: 0, y: 0 })
    setTilt(0)
    setFlipped(false)
    setElevated(false)
    setDrop(false)
    changePhase('inside')
  }

  const flip = () => {
    if (phaseRef.current !== 'out') return
    burstFromCard(6)
    setFlipped((f) => !f)
  }

  const nudge = (dx: number, dy: number) => {
    const card = cardRef.current
    if (!card) return
    const shift = clampShift(card.getBoundingClientRect(), dx, dy)
    const local = toLocal(shift.x, shift.y)
    setPos((p) => ({ x: p.x + local.x, y: p.y + local.y }))
  }

  /* ---------- Envelope open / close ---------- */

  const toggleEnvelope = (e: MouseEvent<HTMLElement>) => {
    const { x, y } = clickOrigin(e)
    if (!isOpen) {
      onBurst(x, y, 16)
      setIsOpen(true)
      return
    }
    onBurst(x, y, 8)
    if (phaseRef.current === 'out') tuck(false)
    setIsOpen(false)
  }

  /* ---------- Pointer handling ---------- */

  const updateSheen = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${clamp(((e.clientX - r.left) / r.width) * 100, 0, 100)}%`)
    el.style.setProperty('--my', `${clamp(((e.clientY - r.top) / r.height) * 100, 0, 100)}%`)
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!isOpen || e.button !== 0) return
    const el = cardRef.current
    if (!el) return
    el.setPointerCapture(e.pointerId)
    if (phaseRef.current === 'out') setElevated(true)
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      lastX: e.clientX,
      rect: el.getBoundingClientRect(),
      moved: false,
    }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    updateSheen(e)
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return

    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return
      d.moved = true
      setDragging(true)
    }

    const shift = clampShift(d.rect, dx, dy)
    const local = toLocal(shift.x, shift.y)
    setPos({ x: d.originX + local.x, y: d.originY + local.y })

    // Tilt with horizontal speed, then settle
    const vx = e.clientX - d.lastX
    d.lastX = e.clientX
    setTilt(clamp(vx * 1.6, -10, 10))
    window.clearTimeout(tiltTimer.current)
    tiltTimer.current = window.setTimeout(() => setTilt(0), 120)

    const g = cardVsBody()
    if (!g) return

    if (phaseRef.current === 'inside') {
      // Once the card has slid fully clear of the pocket, it's "out"
      const clear = Math.abs(g.x) >= g.bw / 2 + g.cw / 2 || Math.abs(g.y) >= g.bh / 2 + g.ch / 2
      if (clear) {
        changePhase('out')
        setElevated(true)
        burstFromCard(10)
      }
    } else {
      // Drop zone: card centre over the envelope (plus a bit of the open flap)
      setDrop(Math.abs(g.x) < g.bw / 2 && g.y > -g.bh * 0.85 && g.y < g.bh / 2)
    }
  }

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    drag.current = null
    const el = cardRef.current
    if (el?.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    window.clearTimeout(tiltTimer.current)
    setDragging(false)
    setTilt(0)

    if (!d.moved) {
      if (e.type === 'pointercancel') return
      if (phaseRef.current === 'inside') pullOut()
      else flip()
      return
    }

    if (phaseRef.current === 'inside') {
      // Didn't make it out: slide back in
      setPos({ x: 0, y: 0 })
      return
    }

    if (dropRef.current) tuck()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (phaseRef.current === 'inside') pullOut()
      else flip()
      return
    }
    if (phaseRef.current !== 'out') return
    if (e.key === 'Escape') return tuck()
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-NUDGE, 0],
      ArrowRight: [NUDGE, 0],
      ArrowUp: [0, -NUDGE],
      ArrowDown: [0, NUDGE],
    }
    const m = moves[e.key]
    if (m) {
      e.preventDefault()
      nudge(m[0], m[1])
    }
  }

  /* ---------- Render ---------- */

  const isOut = phase === 'out'
  const scale = isOut ? (dragging ? LIFT_SCALE : OUT_SCALE) : 1
  const baseRot = isOut ? CARD_BASE_OUT : CARD_BASE_IN

  const cardClass = [
    'envelope-card',
    isOut ? 'is-out' : 'is-inside',
    isOpen ? '' : 'is-closed',
    elevated ? 'is-elevated' : '',
    dragging ? 'is-dragging' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const cardStyle = {
    '--x': `${pos.x}px`,
    '--y': `${pos.y}px`,
    '--s': scale,
    '--r': `${baseRot + tilt}deg`,
  } as CSSProperties

  const boxStyle = { '--env-tilt': `${ENV_TILT}deg` } as CSSProperties

  const hint = !isOpen
    ? 'tap the envelope to open it'
    : isOut
      ? 'drag to move · tap the card to flip · drop it on the envelope to tuck it back'
      : 'tap the card to pull it out · tap the envelope to close it'

  return (
    <section
      ref={sectionRef}
      className={`page-section section-envelope${inView ? ' is-inview' : ''}`}
      id="envelope"
      aria-label="Interactive envelope with business card"
    >
      <div className="envelope-layout">
        <div className={`envelope-stage${isOpen ? ' is-open' : ''}`} ref={stageRef}>
          <span className="env-doodle env-doodle-a" aria-hidden="true">✦</span>
          <span className="env-doodle env-doodle-b" aria-hidden="true">✿</span>
          <span className="env-doodle env-doodle-c" aria-hidden="true">✳</span>
          <span className="env-confetti env-confetti-a" aria-hidden="true" />
          <span className="env-confetti env-confetti-b" aria-hidden="true" />
          <span className="env-confetti env-confetti-c" aria-hidden="true" />
          <span className="env-confetti env-confetti-d" aria-hidden="true" />

          <div
            className={`envelope-box${isOpen ? ' is-open' : ''}${dropReady ? ' is-droptarget' : ''}`}
            ref={bodyRef}
            style={boxStyle}
          >
            <div className="envelope-shadow" aria-hidden="true" />

            {/* Back wall (inside lining) */}
            <svg className="envelope-back" viewBox="0 0 845 535" aria-hidden="true">
              <defs>
                <linearGradient id="env-lining" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#a52a32" />
                  <stop offset="1" stopColor="#7a1820" />
                </linearGradient>
              </defs>
              <rect width="845" height="535" rx="10" fill="url(#env-lining)" />
            </svg>

            {/* Flap: polka-dot side when closed, lining side when open */}
            <div className="envelope-flap" aria-hidden="true">
              <div className="flap-face flap-outer">
                <svg viewBox="0 0 845 315" preserveAspectRatio="none">
                  <defs>
                    <pattern id="flap-dots" patternUnits="userSpaceOnUse" width="200" height="146">
                      <circle cx="45" cy="38" r="21" fill="#fff1d6" />
                      <circle cx="145" cy="111" r="21" fill="#fff1d6" />
                    </pattern>
                  </defs>
                  <path
                    id="flap-shape"
                    d="M0 0 L845 0 L845 14 Q845 26 833 34 L440 303 Q422 315 404 303 L12 34 Q0 26 0 14 Z"
                    fill="#ee666c"
                  />
                  <path
                    d="M0 0 L845 0 L845 14 Q845 26 833 34 L440 303 Q422 315 404 303 L12 34 Q0 26 0 14 Z"
                    fill="url(#flap-dots)"
                    stroke="rgba(70,8,14,.38)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flap-hit flap-hit-outer" onClick={toggleEnvelope} />
              </div>

              <div className="flap-face flap-inner">
                <svg viewBox="0 0 845 315" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="flap-light" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#f58a8e" />
                      <stop offset="1" stopColor="#e0575e" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 315 L5 299 Q9 290 22 281 L404 9 Q422 -3 440 9 L823 281 Q836 290 840 299 L845 315 Z"
                    fill="url(#flap-light)"
                    stroke="rgba(90,12,18,.35)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path d="M64 315 L402 71 Q422 57 442 71 L781 315 Z" fill="#a82c35" />
                </svg>
                <div className="flap-hit flap-hit-inner" onClick={toggleEnvelope} />
              </div>
            </div>

            {/* The business card */}
            <div
              ref={cardRef}
              className={cardClass}
              style={cardStyle}
              role="button"
              tabIndex={isOpen ? 0 : -1}
              aria-hidden={!isOpen}
              aria-label={
                isOut
                  ? `Business card, ${flipped ? 'back' : 'front'}. Enter to flip, arrow keys to move, Escape to put back.`
                  : 'Business card inside the envelope. Press Enter to pull it out.'
              }
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={handleKeyDown}
            >
              <div className="card-tuck">
                <div className="card-lift">
                  <div className="card-shadow" />
                  <div className={`card-3d${flipped ? ' is-flipped' : ''}`}>
                    <div className="card-face card-front-face">
                      <img
                        src={cardFront}
                        alt="Business card front: Shelley, BSIT | Creatives"
                        draggable={false}
                      />
                      <span className="card-grain" />
                      <span className="card-sheen" />
                    </div>
                    <div className="card-face card-back-face">
                      <img
                        src={cardBack}
                        alt="Business card back: contact details with QR code"
                        draggable={false}
                      />
                      <span className="card-grain" />
                      <span className="card-sheen" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Front pocket (polka dots) */}
            <svg className="envelope-front" viewBox="0 0 845 535" aria-hidden="true">
              <defs>
                <clipPath id="env-clip">
                  <rect width="845" height="535" rx="10" />
                </clipPath>
                <pattern id="env-dots" patternUnits="userSpaceOnUse" width="200" height="146">
                  <circle cx="45" cy="38" r="21" fill="#fff1d6" />
                  <circle cx="145" cy="111" r="21" fill="#fff1d6" />
                </pattern>
                <filter id="env-fold" x="-5%" y="-15%" width="110%" height="130%">
                  <feDropShadow dx="0" dy="-3" stdDeviation="6" floodColor="#4a0910" floodOpacity="0.38" />
                </filter>
                <path id="env-left-shape" d="M0 0 L330 205 L0 535 Z" />
                <path id="env-right-shape" d="M845 0 L515 205 L845 535 Z" />
                <path
                  id="env-bottom-shape"
                  d="M0 535 L0 440 Q0 424 13 414 L292 206 Q304 198 320 198 L525 198 Q541 198 553 206 L832 414 Q845 424 845 440 L845 535 Z"
                />
              </defs>
              <g clipPath="url(#env-clip)">
                <use href="#env-left-shape" fill="#d4343c" stroke="rgba(70,8,14,.3)" strokeWidth="2" />
                <use href="#env-left-shape" fill="url(#env-dots)" />
                <use href="#env-right-shape" fill="#c92d35" stroke="rgba(70,8,14,.3)" strokeWidth="2" />
                <use href="#env-right-shape" fill="url(#env-dots)" />
                <g filter="url(#env-fold)">
                  <use href="#env-bottom-shape" fill="#e9565d" />
                </g>
                <use href="#env-bottom-shape" fill="url(#env-dots)" />
                <use href="#env-bottom-shape" fill="none" stroke="rgba(70,8,14,.3)" strokeWidth="2" />
              </g>
              <rect width="845" height="535" rx="10" fill="none" stroke="rgba(80,10,16,.4)" strokeWidth="3" />
            </svg>

            {/* Closed-state decoration */}
            <img
              className={`envelope-seal${isOpen ? ' is-hidden' : ''}`}
              src={stampImg}
              alt=""
              aria-hidden="true"
              draggable={false}
            />
            <span className={`envelope-open-pill${isOpen ? ' is-hidden' : ''}`} aria-hidden="true">
              CLICK TO OPEN ✉
            </span>

            {/* Open-state hints */}
            <span className={`card-hint${isOpen && !isOut ? '' : ' is-hidden'}`} aria-hidden="true">
              PULL ME OUT ↑
            </span>
            <div className="env-drop-ring" aria-hidden="true">
              <span>DROP TO TUCK IN ↓</span>
            </div>

            {/* Keyboard / click target for the pocket */}
            <button
              type="button"
              className="envelope-pocket-hit"
              onClick={toggleEnvelope}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'Close envelope' : 'Open envelope to reveal business card'}
            />
          </div>
        </div>

        <p className="envelope-hint" aria-live="polite">
          {hint}
        </p>
      </div>
    </section>
  )
}