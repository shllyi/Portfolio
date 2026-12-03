import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import ArtSection from './ArtSection'
import ContactSection from './ContactSection'
import type { SectionId } from './Navbar'
import ProjectsSection from './ProjectsSection'
import SkillsSection from './SkillsSection'
import './FolderDeckSection.css'

export type FolderId = Exclude<SectionId, 'top' | 'about'>

type FolderMeta = {
  id: FolderId
  index: string
  label: string
  tabTitle: string
  colorName: 'red' | 'yellow' | 'blue' | 'green' | 'orange'
  tabOffset: string
  peekNote: string
  summary: string
  countBadge: string
  stampText: string
}

const FOLDERS: FolderMeta[] = [
  {
    id: 'skills',
    index: '01',
    label: 'SKILLS & TOOLKIT',
    tabTitle: 'SKILLS',
    colorName: 'yellow',
    tabOffset: '7%',
    peekNote: 'Code & Creative Tools',
    summary: 'Programming languages, frameworks, software & competencies',
    countBadge: 'FILE 01',
    stampText: 'TOOLKIT',
  },
  {
    id: 'projects',
    index: '02',
    label: 'PROJECTS',
    tabTitle: 'PROJECTS',
    colorName: 'blue',
    tabOffset: '29%',
    peekNote: 'Web · Mobile · Hardware',
    summary: 'Case studies, technical builds, 3D assets & research works',
    countBadge: 'FILE 02',
    stampText: 'ARCHIVE',
  },
  {
    id: 'art',
    index: '03',
    label: 'ART STUDIO',
    tabTitle: 'ART STUDIO',
    colorName: 'green',
    tabOffset: '52%',
    peekNote: 'Illustrations & Logos',
    summary: 'Digital illustrations, graphic designs, UI/UX & commissions',
    countBadge: 'FILE 03',
    stampText: 'GALLERY',
  },
  {
    id: 'contact',
    index: '04',
    label: 'CONTACT',
    tabTitle: 'CONTACT',
    colorName: 'orange',
    tabOffset: '74%',
    peekNote: 'Inbox Open ✉',
    summary: 'Email, resume links, internship inquiries & social channels',
    countBadge: 'FILE 04',
    stampText: 'SAY HI!',
  },
]

type Props = {
  activeFolder: FolderId | null
  onSelectFolder: (id: FolderId | null) => void
  onOpenResume: () => void
  onBurst: (x: number, y: number, count?: number) => void
}

function originOf(e: MouseEvent<HTMLElement>) {
  if (e.detail === 0) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: e.clientX, y: e.clientY }
}

export default function FolderDeckSection({
  activeFolder,
  onSelectFolder,
  onOpenResume,
  onBurst,
}: Props) {
  const containerRef = useRef<HTMLElement>(null)
  const openBoardRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number>(0)
  const [inView, setInView] = useState(false)
  const [isClosing, setIsClosing] = useState(false)

  const currentMeta = activeFolder ? FOLDERS.find((f) => f.id === activeFolder) ?? null : null

  useEffect(() => {
    const el = containerRef.current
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

  useEffect(() => () => window.clearTimeout(closeTimerRef.current), [])

  const triggerCloseFolder = useCallback(() => {
    if (!activeFolder || isClosing) return
    setIsClosing(true)
    window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      setIsClosing(false)
      onSelectFolder(null)
    }, 460)
  }, [activeFolder, isClosing, onSelectFolder])

  useEffect(() => {
    if (!activeFolder) return
    const onKey = (e: KeyboardEvent) => {
      // Only close folder if no modal/lightbox is currently open
      if (e.key === 'Escape' && !document.querySelector('.lb')) {
        triggerCloseFolder()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeFolder, triggerCloseFolder])

  const handleOpenFolder = (id: FolderId, e: MouseEvent<HTMLElement>) => {
    window.clearTimeout(closeTimerRef.current)
    setIsClosing(false)
    const { x, y } = originOf(e)
    onBurst(x, y, 14)
    onSelectFolder(id)
    window.requestAnimationFrame(() => {
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const handleCloseFolder = (e: MouseEvent<HTMLElement>) => {
    const { x, y } = originOf(e)
    onBurst(x, y, 8)
    triggerCloseFolder()
  }

  const renderFolderContent = (id: FolderId) => {
    switch (id) {
      case 'skills':
        return <SkillsSection onBurst={onBurst} />
      case 'projects':
        return <ProjectsSection onBurst={onBurst} />
      case 'art':
        return <ArtSection onBurst={onBurst} />
      case 'contact':
        return <ContactSection onOpenResume={onOpenResume} onBurst={onBurst} />
    }
  }

  return (
    <section
      ref={containerRef}
      className={`folder-cabinet${currentMeta ? ' is-folder-open' : ' is-stack-closed'}${inView ? ' is-inview' : ''}`}
      id="folders"
      aria-label="Portfolio sections organized in interactive folders"
    >
      {/* ================= CLOSED: STAGGERED COLORED FOLDER STACK ================= */}
      {!currentMeta && (
        <div className="folder-stack-scene">
          <div className="folder-stack-list" role="list" aria-label="Portfolio folders">
            {FOLDERS.map((folder, i) => (
              <div
                key={folder.id}
                role="listitem"
                className={`folder-stack-item folder-color-${folder.colorName}`}
                style={
                  {
                    '--stack-i': i,
                    '--tab-left': folder.tabOffset,
                  } as CSSProperties
                }
              >
                {/* Decorative paperclip + pink sticky slip on first folder */}
                {i === 0 && (
                  <div className="folder-sticky-clip" aria-hidden="true">
                    <span className="sticky-slip">2026</span>
                    <span className="wire-paperclip" />
                  </div>
                )}

                {/* Decorative punched corner memo peeking from 3rd folder */}
                {i === 2 && (
                  <div className="folder-peek-memo" aria-hidden="true">
                    <span className="peek-holes" />
                    <span className="peek-lines" />
                  </div>
                )}

                {/* Decorative mini lanyard/badge clip on 4th folder */}
                {i === 3 && (
                  <div className="folder-mini-badge" aria-hidden="true">
                    <span className="badge-strap" />
                    <span className="badge-card">EP · 26</span>
                  </div>
                )}

                <button
                  type="button"
                  className="folder-stack-btn"
                  onClick={(e) => handleOpenFolder(folder.id, e)}
                  aria-label={`Open ${folder.label} folder`}
                >
                  <span className="folder-tab-ear">
                    <span className="folder-tab-label">{folder.tabTitle}</span>
                  </span>

                  <span className="folder-body-plate">
                    <span className="folder-paper-grain" aria-hidden="true" />
                    <span className="folder-body-inner">
                      <span className="folder-body-left">
                        <span className="folder-file-num">{folder.countBadge}</span>
                        <strong className="folder-body-title">{folder.label}</strong>
                        <span className="folder-body-summary">{folder.summary}</span>
                      </span>
                      <span className="folder-body-right">
                        <span className="folder-peek-pill">{folder.peekNote}</span>
                        <span className="folder-open-cta">
                          OPEN FOLDER <span aria-hidden="true">↗</span>
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= OPEN: KRAFT FOLDER + DOTTED PAPER SHEETS ================= */}
      {currentMeta && (
        <div
          ref={openBoardRef}
          className={`folder-open-view folder-color-${currentMeta.colorName}${isClosing ? ' is-closing' : ''}`}
          key={currentMeta.id}
        >
          {/* Switchable top folder tabs + close stack button */}
          <div className="folder-open-topbar">
            <div className="folder-switch-tabs" role="tablist" aria-label="Switch open folder">
              {FOLDERS.map((folder) => {
                const isActive = folder.id === currentMeta.id
                return (
                  <button
                    key={folder.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`folder-switch-tab folder-color-${folder.colorName}${isActive ? ' is-active' : ''}`}
                    onClick={(e) => handleOpenFolder(folder.id, e)}
                  >
                    <span className="switch-tab-num">{folder.index}</span>
                    <span>{folder.tabTitle}</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              className="folder-close-btn"
              onClick={handleCloseFolder}
              aria-label="Close folder and return to stacked folders"
            >
              <span>Close Folder</span>
              <span aria-hidden="true">×</span>
            </button>
          </div>

          {/* Physical Open A4 Kraft Folder Scrapbook Board */}
          <div className="folder-open-board">
            {/* Real A4 Opened Folder Silhouette with Stepped Side Ears & Center Fold */}
            <svg
              className="folder-kraft-svg"
              viewBox="0 0 1120 660"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="kraft-noise" x="0%" y="0%" width="100%" height="100%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0.25" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.22" />
                  </feComponentTransfer>
                </filter>
                <linearGradient id="kraft-fold-crease" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="rgba(42,20,16,0)" />
                  <stop offset="0.48" stopColor="rgba(42,20,16,0.16)" />
                  <stop offset="0.5" stopColor="rgba(255,245,220,0.22)" />
                  <stop offset="0.52" stopColor="rgba(42,20,16,0.12)" />
                  <stop offset="1" stopColor="rgba(42,20,16,0)" />
                </linearGradient>
                <clipPath id="a4-folder-clip">
                  <path d="M 48 16 L 1072 16 Q 1094 16 1094 38 L 1094 316 Q 1094 334 1106 346 L 1110 350 Q 1118 358 1118 372 L 1118 618 Q 1118 644 1092 644 L 28 644 Q 4 644 4 618 L 4 384 Q 4 368 14 356 L 20 348 Q 26 340 26 326 L 26 38 Q 26 16 48 16 Z" />
                </clipPath>
              </defs>

              <g clipPath="url(#a4-folder-clip)">
                {/* Warm kraft cardboard base */}
                <rect x="0" y="0" width="1120" height="660" fill="#c7a176" />
                {/* Speckled kraft noise texture */}
                <rect x="0" y="0" width="1120" height="660" filter="url(#kraft-noise)" />
                {/* Subtle center spine crease of opened A4 folder */}
                <rect x="526" y="0" width="68" height="660" fill="url(#kraft-fold-crease)" />
                {/* Subtle inner pocket fold guides on left & right sides */}
                <line x1="26" y1="336" x2="1094" y2="336" stroke="rgba(42,20,16,0.08)" strokeDasharray="8 8" strokeWidth="2" />
                {/* Colored side-tab accent strip along the right shoulder ear */}
                <path d="M 1098 352 L 1118 372 L 1118 624 L 1098 644 Z" fill="var(--f-bg)" opacity="0.92" />
                {/* Colored side-tab accent strip along the left shoulder ear */}
                <path d="M 4 382 L 22 362 L 22 644 L 4 624 Z" fill="var(--f-bg)" opacity="0.92" />
              </g>

              {/* Crisp ink outline matching the stepped folder sides */}
              <path
                d="M 48 16 L 1072 16 Q 1094 16 1094 38 L 1094 316 Q 1094 334 1106 346 L 1110 350 Q 1118 358 1118 372 L 1118 618 Q 1118 644 1092 644 L 28 644 Q 4 644 4 618 L 4 384 Q 4 368 14 356 L 20 348 Q 26 340 26 326 L 26 38 Q 26 16 48 16 Z"
                fill="none"
                stroke="#2a1410"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
            </svg>

            <span className="folder-kraft-ear" aria-hidden="true">
              {currentMeta.index} · {currentMeta.tabTitle}
            </span>

            {/* Multi-page tilted & draggable scrapbook spread */}
            <div className="folder-scrapbook-host">{renderFolderContent(currentMeta.id)}</div>

            {/* 3D Animated Colored Front Folder Cover Flap (opens when clicked, shuts when closed) */}
            <div className="folder-cover-flap" aria-hidden="true">
              <div className="folder-cover-face">
                <span className="folder-paper-grain" />
                <span className="folder-cover-badge">{currentMeta.countBadge}</span>
                <strong>{currentMeta.label}</strong>
                <small>{currentMeta.peekNote}</small>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
