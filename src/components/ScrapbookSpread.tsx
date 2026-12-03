import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from 'react'
import profilePhoto from '../assets/PEQUE.jpg'
import portfolioLogo from '../assets/logo.png'
import * as D from '../data/portfolio'

export type ScrapbookKind =
  | 'torn-note'
  | 'lined-strip'
  | 'punched-sheet'
  | 'lanyard-badge'
  | 'polaroid'
  | 'grid-card'
  | 'sticky-note'
  | 'ticket-stub'

export type ScrapbookItem = {
  id: string
  kind: ScrapbookKind
  /** Percentage of folder width, e.g. 4 to 76 */
  x: number
  /** Percentage of folder height, e.g. 2 to 65 */
  y: number
  /** Percentage of folder width, e.g. 20 to 48 */
  w: number
  /** Initial rotation in degrees */
  tilt: number
  /** Optional variant tint for sticky notes / tape */
  tone?: 'pink' | 'yellow' | 'mint' | 'blue'
  /** Optional photo/title/sub for lanyard-badge or polaroid */
  badgeTitle?: string
  badgeSub?: string
  badgeTag?: string
  usePhoto?: boolean
  fill?: boolean
  content: ReactNode
}

export type ScrapbookPage = {
  id: string
  tabLabel: string
  items: ScrapbookItem[]
}

type Offset = { x: number; y: number }

type DragSession = {
  itemId: string
  pointerId: number
  startClientX: number
  startClientY: number
  originX: number
  originY: number
  lastClientX: number
  moved: boolean
}

type Props = {
  pages: ScrapbookPage[]
  activePage?: number
  onPageChange?: (index: number) => void
  onBurst?: (x: number, y: number, count?: number) => void
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)
const NUDGE = 18

function clickPos(e: MouseEvent<HTMLElement>) {
  if (e.detail === 0) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: e.clientX, y: e.clientY }
}

export default function ScrapbookSpread({ pages, activePage, onPageChange, onBurst }: Props) {
  const [internalPage, setInternalPage] = useState(0)
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const [zMap, setZMap] = useState<Record<string, number>>({})
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragTilt, setDragTilt] = useState<Record<string, number>>({})

  const canvasRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragSession | null>(null)
  const topZ = useRef(20)
  const tiltTimers = useRef<Record<string, number>>({})

  const pageIndex = Math.min(activePage ?? internalPage, Math.max(0, pages.length - 1))
  const current = pages[pageIndex]

  const keyFor = (itemId: string) => `${current?.id ?? 'page'}::${itemId}`

  const hasMovedItems = current
    ? current.items.some((item) => {
        const o = offsets[keyFor(item.id)]
        return Boolean(o && (Math.abs(o.x) > 2 || Math.abs(o.y) > 2))
      })
    : false

  const bringToFront = (itemId: string) => {
    topZ.current += 1
    setZMap((prev) => ({ ...prev, [keyFor(itemId)]: topZ.current }))
  }

  const goToPage = (next: number, e?: MouseEvent<HTMLElement>) => {
    const clamped = Math.max(0, Math.min(pages.length - 1, next))
    if (e && onBurst) {
      const { x, y } = clickPos(e)
      onBurst(x, y, 8)
    }
    if (onPageChange) onPageChange(clamped)
    else setInternalPage(clamped)
  }

  const resetPositions = (e: MouseEvent<HTMLElement>) => {
    if (!current) return
    if (onBurst) {
      const { x, y } = clickPos(e)
      onBurst(x, y, 10)
    }
    setOffsets((prev) => {
      const next = { ...prev }
      current.items.forEach((item) => {
        delete next[keyFor(item.id)]
      })
      return next
    })
  }

  const handlePointerDown = (itemId: string, e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    // Let buttons, links, inputs, selects, and details/summary work normally without dragging
    if (target.closest('button, a, input, select, textarea, summary, label')) {
      bringToFront(itemId)
      return
    }

    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    bringToFront(itemId)

    const k = keyFor(itemId)
    const cur = offsets[k] ?? { x: 0, y: 0 }
    dragRef.current = {
      itemId,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: cur.x,
      originY: cur.y,
      lastClientX: e.clientX,
      moved: false,
    }
  }

  const handlePointerMove = (itemId: string, e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d || d.itemId !== itemId || d.pointerId !== e.pointerId) return

    const dx = e.clientX - d.startClientX
    const dy = e.clientY - d.startClientY
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 4) return
      d.moved = true
      setDraggingId(itemId)
    }

    const canvas = canvasRef.current
    const bounds = canvas?.getBoundingClientRect()
    const maxShiftX = bounds ? bounds.width * 0.48 : 380
    const maxShiftY = bounds ? bounds.height * 0.48 : 260

    const k = keyFor(itemId)
    setOffsets((prev) => ({
      ...prev,
      [k]: {
        x: clamp(d.originX + dx, -maxShiftX, maxShiftX),
        y: clamp(d.originY + dy, -maxShiftY, maxShiftY),
      },
    }))

    const vx = e.clientX - d.lastClientX
    d.lastClientX = e.clientX
    setDragTilt((prev) => ({ ...prev, [k]: clamp(vx * 0.85, -7, 7) }))
    window.clearTimeout(tiltTimers.current[k])
    tiltTimers.current[k] = window.setTimeout(() => {
      setDragTilt((prev) => ({ ...prev, [k]: 0 }))
    }, 110)
  }

  const endDrag = (itemId: string, e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    if (!d || d.itemId !== itemId || d.pointerId !== e.pointerId) return
    dragRef.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    const k = keyFor(itemId)
    window.clearTimeout(tiltTimers.current[k])
    setDraggingId(null)
    setDragTilt((prev) => ({ ...prev, [k]: 0 }))
  }

  const handleKeyDown = (itemId: string, e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-NUDGE, 0],
      ArrowRight: [NUDGE, 0],
      ArrowUp: [0, -NUDGE],
      ArrowDown: [0, NUDGE],
    }
    const m = moves[e.key]
    if (!m) return
    e.preventDefault()
    bringToFront(itemId)
    const k = keyFor(itemId)
    setOffsets((prev) => {
      const cur = prev[k] ?? { x: 0, y: 0 }
      return { ...prev, [k]: { x: cur.x + m[0], y: cur.y + m[1] } }
    })
  }

  if (!current) return null

  return (
    <div className="scrapbook-spread-wrap">
      {/* Page Tabs & Interactive Controls */}
      <div className="scrapbook-page-bar">
        {pages.length > 1 ? (
          <div className="scrapbook-page-tabs" role="tablist" aria-label="Folder paper pages">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === pageIndex}
                className={`scrapbook-page-tab${idx === pageIndex ? ' is-active' : ''}`}
                onClick={(e) => goToPage(idx, e)}
              >
                <span className="page-tab-idx">{String(idx + 1).padStart(2, '0')}</span>
                <span>{p.tabLabel}</span>
              </button>
            ))}
          </div>
        ) : (
          <span className="scrapbook-drag-hint">✦ Drag &amp; rearrange any paper inside the folder</span>
        )}

        <div className="scrapbook-page-steppers">
          {hasMovedItems && (
            <button type="button" className="scrapbook-reset-btn" onClick={resetPositions}>
              Reset Layout ↺
            </button>
          )}
          {pages.length > 1 && (
            <>
              <button
                type="button"
                className="scrapbook-step-btn"
                disabled={pageIndex === 0}
                onClick={(e) => goToPage(pageIndex - 1, e)}
                aria-label="Previous paper page"
              >
                ← Prev
              </button>
              <span className="scrapbook-page-counter">
                {pageIndex + 1} / {pages.length}
              </span>
              <button
                type="button"
                className="scrapbook-step-btn"
                disabled={pageIndex === pages.length - 1}
                onClick={(e) => goToPage(pageIndex + 1, e)}
                aria-label="Next paper page"
              >
                Next →
              </button>
            </>
          )}
        </div>
      </div>

      {/* Fixed-size A4 Opened Folder Free-Form Canvas */}
      <div className="scrapbook-a4-canvas" ref={canvasRef} key={current.id}>
        {current.items.map((item, idx) => {
          const k = keyFor(item.id)
          const offset = offsets[k] ?? { x: 0, y: 0 }
          const extraTilt = dragTilt[k] ?? 0
          const isDragging = draggingId === item.id
          const z = zMap[k] ?? idx + 4

          const style = {
            '--sb-i': idx,
            '--sb-x': `${item.x}%`,
            '--sb-y': `${item.y}%`,
            '--sb-w': `${item.w}%`,
            '--sb-dx': `${offset.x}px`,
            '--sb-dy': `${offset.y}px`,
            '--sb-rot': `${item.tilt + extraTilt}deg`,
            zIndex: isDragging ? 90 : z,
          } as CSSProperties

          const toneClass = item.tone ? ` sb-tone-${item.tone}` : ''
          const fillClass = item.fill ? ' sb-sheet-fill' : ''

          return (
            <div
              key={item.id}
              className={`sb-drag-item sb-kind-${item.kind}${toneClass}${fillClass}${isDragging ? ' is-dragging' : ''}`}
              style={style}
              tabIndex={0}
              aria-label={`Movable scrapbook paper (${item.kind}). Use arrow keys or drag to move.`}
              onPointerDown={(e) => handlePointerDown(item.id, e)}
              onPointerMove={(e) => handlePointerMove(item.id, e)}
              onPointerUp={(e) => endDrag(item.id, e)}
              onPointerCancel={(e) => endDrag(item.id, e)}
              onKeyDown={(e) => handleKeyDown(item.id, e)}
            >
              {/* Decorative accessories per paper kind */}
              {item.kind === 'torn-note' && (
                <>
                  <span className="sb-wire-clip" aria-hidden="true" />
                  <div className="sb-torn-holes" aria-hidden="true" />
                </>
              )}

              {item.kind === 'lined-strip' && (
                <span className="sb-strip-date" aria-hidden="true">
                  2026
                </span>
              )}

              {item.kind === 'punched-sheet' && (
                <>
                  <div className="sb-punched-edge" aria-hidden="true" />
                  <div className="sb-main-paper-grain" aria-hidden="true" />
                </>
              )}

              {item.kind === 'grid-card' && <span className="sb-washi-strip" aria-hidden="true" />}

              {item.kind === 'polaroid' && <span className="sb-washi-strip" aria-hidden="true" />}

              {item.kind === 'lanyard-badge' ? (
                <>
                  <span className="sb-lanyard-strap" aria-hidden="true" />
                  <span className="sb-lanyard-clip" aria-hidden="true" />
                  <div className="sb-plastic-sleeve">
                    <div className="sb-badge-header">{item.badgeTitle ?? 'ERICA PEQUE'}</div>
                    <div className="sb-badge-meta">
                      <div className="sb-badge-avatar">
                        <img
                          src={item.usePhoto ? profilePhoto : portfolioLogo}
                          alt={D.PERSON.name}
                          draggable={false}
                        />
                      </div>
                      <div className="sb-badge-text">
                        <small>ID PASS</small>
                        <strong>{item.badgeSub ?? 'BSIT · CREATIVES'}</strong>
                        {item.badgeTag && <span className="sb-badge-tag">{item.badgeTag}</span>}
                      </div>
                    </div>
                    <div className="sb-badge-bottom">
                      <span className="sb-barcode" aria-hidden="true" />
                      <span className="sb-signature">erica ★</span>
                    </div>
                    {item.content && <div className="sb-badge-actions">{item.content}</div>}
                  </div>
                </>
              ) : (
                <div className="sb-item-inner">{item.content}</div>
              )}
            </div>
          )
        })}

        {pages.length > 1 && (
          <div className="sb-canvas-hint" aria-hidden="true">
            <span>✦ Drag any paper around · Sheet {pageIndex + 1} of {pages.length}</span>
          </div>
        )}
      </div>
    </div>
  )
}
