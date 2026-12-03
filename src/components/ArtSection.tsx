import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import * as D from '../data/portfolio'
import { Act } from './ActionLink'
import { NEED, mail } from '../utils/links'
import { SoftwareIcon } from './DesktopIcons'
import ModelViewer3D from './ModelViewer3D'
import ScrapbookSpread from './ScrapbookSpread'
import type { ScrapbookPage } from './ScrapbookSpread'

const DISCIPLINES = [
  { label: 'DRAW & TELL', motif: '✿', summary: 'Character ideas, illustration, and visual storytelling.' },
  { label: 'BUILD WORLDS', motif: '✧', summary: 'Game-inspired characters, assets, and environments.' },
  { label: 'MAKE A MARK', motif: '◈', summary: 'Logos, posters, identity, and graphic layouts.' },
  { label: 'DESIGN FOR PEOPLE', motif: '▧', summary: 'Interfaces, wireframes, and visual hierarchy.' },
]

const ART_TOOL_NAMES = new Set([
  'Figma',
  'Canva',
  'ibis Paint X',
  'Adobe Illustrator',
  'Adobe Photoshop',
  'Blender',
])

type Props = {
  onBurst?: (x: number, y: number, count?: number) => void
}

export default function ArtSection({ onBurst }: Props) {
  const [filter, setFilter] = useState<string>(D.ARTWORK_FILTERS[0])
  const [spreadPage, setSpreadPage] = useState(0)
  const [selected, setSelected] = useState<D.Artwork | null>(null)

  const list = useMemo(
    () => D.ARTWORKS.filter((a) => filter === 'All Works' || a.category === filter),
    [filter],
  )

  const activeIndex = selected ? list.findIndex((artwork) => artwork.id === selected.id) : -1
  const selectAdjacent = useCallback(
    (direction: -1 | 1) => {
      if (!list.length) return
      const start = activeIndex < 0 ? 0 : activeIndex
      setSelected(list[(start + direction + list.length) % list.length])
    },
    [activeIndex, list],
  )

  useEffect(() => {
    if (!selected) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation()
        setSelected(null)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        selectAdjacent(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        selectAdjacent(-1)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey, true)
    }
  }, [selected, selectAdjacent])

  const tools = D.SOFTWARE.filter((s) => ART_TOOL_NAMES.has(s.name))

  const pages: ScrapbookPage[] = [
    {
      id: 'art-gallery',
      tabLabel: '01 · Art Wall',
      items: [
        {
          id: 'art-p1-filter',
          kind: 'torn-note',
          x: 0.5,
          y: 3,
          w: 21,
          tilt: -3.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">ART FILTER ✿</span>
              <div className="sb-filter-pills" role="group" aria-label="Filter artwork">
                {D.ARTWORK_FILTERS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`sb-filter-pill${filter === k ? ' is-active' : ''}`}
                    onClick={() => setFilter(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <p className="sb-hand-small">Click any Polaroid to zoom in!</p>
            </div>
          ),
        },
        {
          id: 'art-p1-sticky',
          kind: 'sticky-note',
          tone: 'yellow',
          x: 3.5,
          y: 29,
          w: 21,
          tilt: 2.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">{String(list.length).padStart(2, '0')} PIECES</span>
              <p className="sb-hand-small">Illustrations, logos, layouts &amp; UI/UX. Scroll on the green sheet to see all!</p>
            </div>
          ),
        },
        {
          id: 'art-p1-ticket',
          kind: 'ticket-stub',
          x: 0.5,
          y: 55,
          w: 20,
          tilt: -2,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">@SHLLY.I</span>
              <p className="sb-hand-small">ART STUDIO PASS ✿</p>
            </div>
          ),
        },
        {
          id: 'art-p1-main',
          kind: 'punched-sheet',
          x: 22.5,
          y: 2,
          w: 76,
          tilt: 0.9,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">ART STUDIO · GALLERY ({filter.toUpperCase()})</span>
              <h2>A Few Things I’ve Made</h2>
              {list.length === 0 ? (
                <div className="sb-paper-callout">
                  <p>No pieces in this section yet. Try another filter!</p>
                </div>
              ) : (
                <ul className="sb-art-polaroids sb-art-polaroids-wide">
                  {list.map((a, index) => (
                    <li key={a.id} className={`sb-polaroid-item sb-tilt-${index % 2 === 0 ? 'l' : 'r'}`}>
                      <button
                        type="button"
                        className="sb-polaroid-card"
                        aria-label={`Open artwork: ${a.alt}`}
                        onClick={() => setSelected(a)}
                      >
                        <span className="sb-clip-tape" aria-hidden="true" />
                        <div className="sb-polaroid-img">
                          {a.modelSrc && <span className="sb-polaroid-badge3d">3D .GLB</span>}
                          <img src={a.src} alt={a.alt} loading="lazy" />
                        </div>
                        <div className="sb-polaroid-cap">
                          <small>
                            {a.category}
                            {a.galleryImages ? ` · ${a.galleryImages.length} pcs` : ''}
                          </small>
                          <span>OPEN ↗</span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ),
        },
      ],
    },
    {
      id: 'art-skills',
      tabLabel: '02 · Graphic Skills',
      items: [
        {
          id: 'art-p2-strip',
          kind: 'lined-strip',
          x: 0.5,
          y: 3,
          w: 25,
          tilt: -3,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">CREATIVE DISCIPLINES</div>
              <ul className="sb-strip-tags">
                {DISCIPLINES.map((d) => (
                  <li key={d.label}>
                    <span>{d.motif}</span>
                    {d.label}
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'art-p2-note',
          kind: 'torn-note',
          x: 3.5,
          y: 36,
          w: 24,
          tilt: 2.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">DRAW · MAKE ✎</span>
              <p className="sb-hand-line">Visual Storytelling</p>
              <p className="sb-hand-small">Open any skill note on the green page to explore!</p>
            </div>
          ),
        },
        {
          id: 'art-p2-sticky',
          kind: 'sticky-note',
          tone: 'pink',
          x: 1.5,
          y: 55,
          w: 23.5,
          tilt: -2.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">FOCUS ✳</span>
              <p className="sb-hand-small">Character art, UI hierarchy &amp; brand marks.</p>
            </div>
          ),
        },
        {
          id: 'art-p2-main',
          kind: 'punched-sheet',
          x: 26,
          y: 2,
          w: 72.5,
          tilt: 0.8,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">FIELD NOTES · PAGE 02</span>
              <h2>My Graphic Skills</h2>
              <div className="sb-details-stack">
                {Object.entries(D.CREATIVE).map(([category, skills], index) => (
                  <details key={category} className="sb-skill-fold" open={index === 0}>
                    <summary>
                      <span>
                        {DISCIPLINES[index].motif} {category}
                      </span>
                      <small>+</small>
                    </summary>
                    <p>{DISCIPLINES[index].summary}</p>
                    <ul>
                      {skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          ),
        },
      ],
    },
    {
      id: 'art-commissions',
      tabLabel: '03 · Commissions',
      items: [
        {
          id: 'art-p3-main',
          kind: 'punched-sheet',
          x: 2,
          y: 2,
          w: 48,
          tilt: -0.9,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">COMMISSIONS · PAGE 03</span>
              <h2>I Also Take Commissions !!</h2>
              <p className="sb-paper-copy">
                5 years of freelance creative work in character illustration, branding, UI layouts, and custom game/app assets.
              </p>
              <div className="sb-paper-callout">
                <strong>Ready for custom work</strong>
                <p>Tell me about your character, poster, logo, or game asset idea and timeline!</p>
              </div>
              <div className="sb-paper-pill-row">
                <span className="sb-sticker-tag">Illustrations</span>
                <span className="sb-sticker-tag">Logos &amp; Branding</span>
                <span className="sb-sticker-tag">Game / App Assets</span>
                <span className="sb-sticker-tag">UI/UX Layouts</span>
              </div>
              <div className="sb-paper-actions">
                <Act href={D.LINKS.koFi} alt label="Ko-fi ↗" hint="" />
                <Act href={mail('Commission inquiry')} label="Inquire ✉" hint={NEED.email} />
              </div>
            </div>
          ),
        },
        {
          id: 'art-p3-grid',
          kind: 'grid-card',
          x: 56,
          y: 8,
          w: 26,
          tilt: 2,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">AREAS I WORK IN</div>
              <ul className="sb-strip-tags">
                {D.SERVICES.map((service, index) => (
                  <li key={service}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {service}
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'art-p3-strip',
          kind: 'lined-strip',
          x: 75,
          y: 42,
          w: 22.5,
          tilt: -2,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">ON MY DESK</div>
              <ul className="sb-strip-tools">
                {tools.map((tool) => (
                  <li key={tool.name}>
                    <SoftwareIcon icon={tool.icon} />
                    <div>
                      <b>{tool.name}</b>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
      ],
    },
  ]

  return (
    <div id="art">
      <ScrapbookSpread pages={pages} activePage={spreadPage} onPageChange={setSpreadPage} onBurst={onBurst} />

      {selected &&
        createPortal(
          <div
            className="lb artwork-lightbox sb-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={selected.alt}
            onClick={() => setSelected(null)}
          >
            <div
              className={`lb-box artwork-viewer sb-art-modal${selected.galleryImages ? ' artwork-bundle-viewer' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="sb-art-tape sb-art-tape-left" aria-hidden="true" />
              <span className="sb-art-tape sb-art-tape-right" aria-hidden="true" />
              <div className="sb-art-paper">
                <div className="sb-modal-holes" aria-hidden="true" />
                <div className="artwork-viewer-top">
                  <span className="sb-art-ear">
                    <i aria-hidden="true">✿</i> {selected.category}
                  </span>
                  <span className="artwork-viewer-count">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="artwork-viewer-close"
                    autoFocus
                    aria-label="Close artwork viewer"
                    onClick={() => setSelected(null)}
                  >
                    ×
                  </button>
                </div>
                <div className="sb-art-stage-anim" key={selected.id}>
                  {selected.modelSrc ? (
                    <ModelViewer3D
                      src={selected.modelSrc}
                      label={selected.title}
                      filename={selected.modelFilename}
                      compact
                    />
                  ) : selected.galleryImages ? (
                    <div className="artwork-bundle-images">
                      {selected.galleryImages.map((image, index) => (
                        <figure key={image.src}>
                          <img src={image.src} alt={image.alt} />
                          <figcaption>
                            {String(index + 1).padStart(2, '0')} <span>/ 06</span>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <div className="artwork-single-stage">
                      <img src={selected.src} alt={selected.alt} />
                    </div>
                  )}
                  {!selected.imageOnly && <p className="artwork-viewer-description">{selected.description}</p>}
                </div>
                <div className="artwork-viewer-bottom">
                  <button
                    type="button"
                    className="artwork-step"
                    onClick={() => selectAdjacent(-1)}
                    disabled={list.length < 2}
                  >
                    ← Previous
                  </button>
                  <span>Use ← → keys to browse</span>
                  <button
                    type="button"
                    className="artwork-step"
                    onClick={() => selectAdjacent(1)}
                    disabled={list.length < 2}
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
