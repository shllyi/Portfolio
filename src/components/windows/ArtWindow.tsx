import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import * as D from '../../data/portfolio'
import { Act } from '../ActionLink'
import { NEED, mail } from '../../utils/links'
import { SoftwareIcon } from '../DesktopIcons'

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

function CreativeSkills() {
  return (
    <div className="creative-skills">
      <header className="creative-skills-intro">
        <div className="creative-intro-copy">
          <span className="creative-eyebrow">ART STUDIO · FIELD NOTES</span>
          <h2>My Graphic Skills.</h2>
          <p>Illustration and design are a big part of how I think. Here are a few of the creative areas I enjoy exploring.</p>
          <span className="creative-intro-stamp">DRAW<br />· MAKE ·</span>
        </div>
        <div className="creative-hero-art" aria-hidden="true">
          <span className="creative-art-sun" />
          <span className="creative-art-orbit creative-art-orbit-one" />
          <span className="creative-art-orbit creative-art-orbit-two" />
          <span className="creative-art-pencil">✎</span>
          <span className="creative-art-spark creative-art-spark-one">✦</span>
          <span className="creative-art-spark creative-art-spark-two">✧</span>
          <span className="creative-art-caption">imagine<br />· create ·</span>
        </div>
      </header>
      <p className="creative-explore-note"><span aria-hidden="true">↳</span> Open a note to see the skills behind each area.</p>
      <div className="creative-skill-grid">
        {Object.entries(D.CREATIVE).map(([category, skills], index) => (
          <details className={`creative-skill-card creative-skill-card-${index + 1}`} key={category} open={index === 0}>
            <summary>
              <span className="creative-skill-motif" aria-hidden="true">{DISCIPLINES[index].motif}</span>
              <span className="creative-skill-heading">
                <span className="creative-skill-label">{DISCIPLINES[index].label}</span>
                <span className="creative-skill-title">{category}</span>
              </span>
              <span className="creative-skill-toggle" aria-hidden="true">+</span>
              <span className="creative-skill-index">{String(index + 1).padStart(2, '0')}</span>
            </summary>
            <p className="creative-skill-summary">{DISCIPLINES[index].summary}</p>
            <ul className="creative-skill-tags">
              {skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </details>
        ))}
      </div>
    </div>
  )
}

function Gallery() {
  const [filter, setFilter] = useState<string>(D.ARTWORK_FILTERS[0])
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
    return () => window.removeEventListener('keydown', onKey, true)
  }, [selected, selectAdjacent])

  const galleryHeading = (
    <header className="art-gallery-intro">
      <div>
        <span className="art-gallery-kicker">ART STUDIO · GALLERY</span>
        <h2>A few things I’ve made.</h2>
        <p>Illustrations and graphic designs.</p>
      </div>
      <div className="art-gallery-count" aria-live="polite">
        <strong>{String(list.length).padStart(2, '0')}</strong>
        <span>{list.length === 1 ? 'PIECE' : 'PIECES'}<br />ON THE WALL</span>
        <i aria-hidden="true">✳</i>
      </div>
    </header>
  )

  return (
    <>
      {D.ARTWORKS.length === 0 ? (
        <div className="art-gallery-empty">
          <header className="art-gallery-heading">
            <span className="art-gallery-kicker">THE ART WALL · 01</span>
            <h2>A space for the things I make.</h2>
            <p>Illustration, game-inspired art, and graphic design all find a place here. The gallery is waiting for selected pieces.</p>
          </header>
          <div className="art-gallery-wall" aria-label="Gallery currently has no published artwork">
            <div className="art-wall-note">
              <span className="art-wall-spark" aria-hidden="true">✳</span>
              <span className="art-wall-title">A blank page<br />is a good start.</span>
              <span className="art-wall-caption">MORE TO COME</span>
            </div>
            <div className="art-wall-circle" aria-hidden="true"><span>✎</span></div>
            <div className="art-wall-line" aria-hidden="true" />
          </div>
          <div className="art-gallery-footer">
            <span>Things I like to make</span>
            <ul>
              {['Character art', 'Game-inspired visuals', 'Logos & posters', 'UI concepts'].map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      ) : list.length === 0 ? (
        <>
          {galleryHeading}
          <div className="pw-tabs" role="group" aria-label="Filter artwork">
            {D.ARTWORK_FILTERS.map((k) => (
              <button key={k} type="button" className="pw-tab" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {k}
              </button>
            ))}
          </div>
          <p className="pw-soon">No pieces in this section just yet. Try another filter.</p>
        </>
      ) : (
        <>
          {galleryHeading}
          <div className="pw-tabs" role="group" aria-label="Filter artwork">
            {D.ARTWORK_FILTERS.map((k) => (
              <button key={k} type="button" className="pw-tab" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                {k}
              </button>
            ))}
          </div>
          <ul className="pw-grid art-gallery-grid">
            {list.map((a, index) => (
              <li
                key={a.id}
                className={`card art${a.galleryImages ? ' art-bundle-card' : ''}`}
                style={{ '--art-index': index } as CSSProperties}
              >
                <button
                  type="button"
                  className="art-preview"
                  aria-label={`Open artwork: ${a.alt}`}
                  onClick={() => setSelected(a)}
                >
                  <img src={a.src} alt={a.alt} loading="lazy" />
                </button>
                <div className="art-card-caption">
                  <small>{a.category}{a.origin ? ` · ${a.origin}` : ''}</small>
                  <span aria-hidden="true">OPEN ↗</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {selected && createPortal(
        <div
          className="lb artwork-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.alt}
          onClick={() => setSelected(null)}
        >
          <div
            className={`lb-box artwork-viewer${selected.galleryImages ? ' artwork-bundle-viewer' : ''}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="artwork-viewer-top">
              <span><i aria-hidden="true">✳</i> {selected.category}</span>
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
            {selected.galleryImages ? (
              <div className="artwork-bundle-images">
                {selected.galleryImages.map((image, index) => (
                  <figure key={image.src}>
                    <img src={image.src} alt={image.alt} />
                    <figcaption>{String(index + 1).padStart(2, '0')} <span>/ 06</span></figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div className="artwork-single-stage">
                <img src={selected.src} alt={selected.alt} />
              </div>
            )}
            {!selected.imageOnly && <p className="artwork-viewer-description">{selected.description}</p>}
            <div className="artwork-viewer-bottom">
              <button type="button" className="artwork-step" onClick={() => selectAdjacent(-1)} disabled={list.length < 2}>
                ← Previous
              </button>
              <span>Use ← → keys to browse</span>
              <button type="button" className="artwork-step" onClick={() => selectAdjacent(1)} disabled={list.length < 2}>
                Next →
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

function Freelance({ home }: { home: () => void }) {
  const tools = D.SOFTWARE.filter((s) => ART_TOOL_NAMES.has(s.name))
  return (
    <div className="art-commissions">
      <header className="art-commission-hero">
        <span className="art-gallery-kicker">CREATIVE WORK · 02</span>
        <h2>I also take Commissions !!</h2>
        <p>I take on creative work in illustration and graphic design. 5 years of experience in free-lancing.</p>
        <span className="art-commission-doodle" aria-hidden="true">✎</span>
      </header>
      <section className="art-services" aria-labelledby="art-services-heading">
        <div className="art-subheading">
          <span aria-hidden="true">01</span>
          <div>
            <h3 id="art-services-heading">Areas I work in</h3>
            <p>Creative services listed in my portfolio.</p>
          </div>
        </div>
        <ul className="art-services-list">
          {D.SERVICES.map((service, index) => (
            <li key={service} style={{ '--service-index': index } as CSSProperties}>
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {service}
            </li>
          ))}
        </ul>
      </section>
      <section className="art-tools-section" aria-labelledby="art-tools-heading">
        <div className="art-subheading">
          <span className="art-subheading-mark" aria-hidden="true">✳</span>
          <div>
            <h3 id="art-tools-heading">On my desk</h3>
            <p>Tools I use for visual work.</p>
          </div>
        </div>
        <ul className="art-tool-list">
          {tools.map((tool, index) => (
            <li key={tool.name} style={{ '--tool-index': index } as CSSProperties}>
              <SoftwareIcon icon={tool.icon} />
              <span>{tool.name}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="pw-links">
        <Act href={D.LINKS.koFi} alt label="Commission details on Ko-fi ↗" hint="" />
        <Act href={mail('Commission inquiry')} label="Commission inquiry" hint={NEED.email} />
        <button type="button" className="act alt" onClick={home}>Back to main portfolio</button>
      </div>
    </div>
  )
}

export default function ArtWindow({ tab, onHome }: { tab: string; onHome: () => void }) {
  if (tab === 'Gallery') return <Gallery />
  if (tab === 'Freelance') return <Freelance home={onHome} />
  return <CreativeSkills />
}
