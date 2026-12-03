import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import portfolioLogo from '../assets/logo.png'
import * as D from '../data/portfolio'
import { Act } from './ActionLink'
import { NEED } from '../utils/links'
import { FolderIcon } from './DesktopIcons'
import PdfModal from './PdfModal'
import ProjectsWindow from './ProjectsWindow'
import AboutWindow from './windows/AboutWindow'
import ArtWindow from './windows/ArtWindow'
import ContactWindow from './windows/ContactWindow'
import SkillsWindow from './windows/SkillsWindow'
import './Desktop.css'

type Id = 'projects' | 'about' | 'skills' | 'art' | 'contact'
type WindowState = { open: boolean; min: boolean; seen: boolean; closing: boolean; z: number; tab: string }

const TABS: Partial<Record<Id, string[]>> = {
  about: ['Profile', 'Journey', 'Learning'],
  skills: [...Object.keys(D.TECH), 'Tools & Software', 'Skills'],
  art: ['Gallery', 'Creative Skills', 'Freelance'],
}

const FOLDERS: { id: Id; label: string; hue: number }[] = [
  { id: 'projects', label: 'projects', hue: 150 },
  { id: 'about', label: 'about_me', hue: 0 },
  { id: 'skills', label: 'skills', hue: 60 },
  { id: 'art', label: 'art_studio', hue: 290 },
  { id: 'contact', label: 'contact', hue: 200 },
]

const FOLDER_IDS = FOLDERS.map((f) => f.id)

const TITLES: Record<Id, string> = {
  projects: 'projects.exe',
  about: 'about_me.exe',
  skills: 'skills.exe',
  art: 'art_studio.exe',
  contact: 'contact.exe',
}

function Win({
  title,
  z,
  min,
  closing,
  active,
  onFocus,
  onMin,
  onClose,
  children,
}: {
  title: string
  z: number
  min: boolean
  closing: boolean
  active: boolean
  onFocus: () => void
  onMin: () => void
  onClose: () => void
  children: ReactNode
}) {
  return (
    <section
      className={`w${min ? ' min' : ''}${closing ? ' closing' : ''}${active ? ' active' : ''}`}
      style={{ zIndex: z }}
      aria-label={title}
      onPointerDown={onFocus}
    >
      <div className="titlebar">
        <span className="dot dot-green" aria-hidden="true" />
        <button type="button" className="dot dot-yellow" aria-label={`Minimize ${title}`} onClick={onMin} />
        <button type="button" className="dot dot-red" aria-label={`Close ${title}`} onClick={onClose} />
        <span className="pw-title">{title}</span>
      </div>
      <div className="w-body">{children}</div>
    </section>
  )
}

type Props = {
  show: boolean
  wallpaperOnly: boolean
  spark: (e: MouseEvent<HTMLElement>) => void
  onWelcome: (e: MouseEvent<HTMLElement>) => void
}

export default function Desktop({ show, wallpaperOnly, spark, onWelcome }: Props) {
  const [wins, setWins] = useState(() =>
    Object.fromEntries(
      FOLDER_IDS.map((id) => [id, { open: false, min: false, seen: false, closing: false, z: 20, tab: TABS[id]?.[0] ?? '' }]),
    ) as Record<Id, WindowState>,
  )
  const [heroExpanded, setHeroExpanded] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [now, setNow] = useState(new Date())
  const z = useRef(20)
  const closeTimers = useRef<Partial<Record<Id, number>>>({})

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => () => Object.values(closeTimers.current).forEach((timer) => window.clearTimeout(timer)), [])

  const patch = (id: Id, next: Partial<WindowState>) => setWins((w) => ({ ...w, [id]: { ...w[id], ...next } }))

  const open = (id: Id, tab?: string) => {
    const timer = closeTimers.current[id]
    if (timer) window.clearTimeout(timer)
    delete closeTimers.current[id]
    z.current += 1
    patch(id, { open: true, min: false, seen: true, closing: false, z: z.current, ...(tab ? { tab } : {}) })
  }

  const close = useCallback((id: Id) => {
    const timer = closeTimers.current[id]
    if (timer) window.clearTimeout(timer)
    setWins((current) => ({ ...current, [id]: { ...current[id], open: false, min: false, closing: true } }))
    closeTimers.current[id] = window.setTimeout(() => {
      setWins((current) => ({ ...current, [id]: { ...current[id], closing: false } }))
      delete closeTimers.current[id]
    }, 420)
  }, [])

  const focus = (id: Id) => {
    z.current += 1
    patch(id, { z: z.current })
  }

  const home = () =>
    setWins((w) => Object.fromEntries(FOLDER_IDS.map((id) => [id, { ...w[id], min: true }])) as Record<Id, WindowState>)

  const top = useMemo(
    () => FOLDER_IDS.filter((id) => wins[id].open && !wins[id].min).sort((a, b) => wins[b].z - wins[a].z)[0],
    [wins],
  )

  useEffect(() => {
    if (!show) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && top && top !== 'projects') close(top)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show, top, close])

  const go = (id: Id, tab?: string, e?: MouseEvent<HTMLElement>) => {
    if (e) spark(e)
    open(id, tab)
  }

  const renderBody = (id: Id, tab: string): ReactNode => {
    if (id === 'about') return <AboutWindow tab={tab} />
    if (id === 'art') return <ArtWindow tab={tab} onHome={home} />
    if (id === 'skills') return <SkillsWindow tab={tab} />
    return <ContactWindow />
  }

  const hasVisibleWindow = FOLDER_IDS.some((id) => (wins[id].open && !wins[id].min) || wins[id].closing)

  return (
    <div
      className={`dsk${show ? ' on' : ''}${hasVisibleWindow ? ' has-window' : ''}${wallpaperOnly ? ' wallpaper-only' : ''}`}
      aria-hidden={!show || wallpaperOnly}
    >
      <div className="icons">
        {FOLDERS.map((f) => (
          <button key={f.id} type="button" className="reopen" onClick={(e) => go(f.id, undefined, e)} aria-label={`Open ${f.label}`}>
            <FolderIcon hue={f.hue} className="reopen-icon" />
            <span className="reopen-label">{f.label}</span>
          </button>
        ))}
      </div>

      <aside className={`hero${heroExpanded ? '' : ' is-collapsed'}`} aria-label="Introduction">
        {D.STATUS.show && <p className="pill"><i aria-hidden="true" />{D.STATUS.label}</p>}
        <div className="hero-topline">
          <span className="hero-kicker"><i aria-hidden="true">✦</i> PORTFOLIO / 2026</span>
          <span className="hero-card-number">01</span>
        </div>
        <div className="hero-heading">
          <span className="hero-avatar">
            <img src={portfolioLogo} alt="" />
          </span>
          <h2>{D.PERSON.name}</h2>
        </div>
        <button
          type="button"
          className="hero-toggle"
          aria-expanded={heroExpanded}
          aria-controls="hero-details"
          onClick={() => setHeroExpanded((expanded) => !expanded)}
        >
          <span>{heroExpanded ? 'Close details' : 'Open for more details'}</span>
          <span className="hero-toggle-icon" aria-hidden="true">{heroExpanded ? '−' : '↗'}</span>
        </button>
        <div className="hero-details" id="hero-details" aria-hidden={!heroExpanded} inert={!heroExpanded}>
          <div className="hero-details-inner">
            <p className="ident">{D.PERSON.identity}</p>
            <p className="loc">{D.PERSON.location}</p>
            <div className="more">
              <p>{D.PERSON.tagline}</p>
              <div className="pw-links">
                <button type="button" className="act" onClick={(e) => go('projects', undefined, e)}>View My Projects</button>
                <button type="button" className="act" onClick={(e) => go('art', 'Gallery', e)}>Explore My Artwork</button>
                <button type="button" className="act alt" onClick={() => setResumeOpen(true)}>View Resume</button>
                <Act href={D.LINKS.resumePdf} dl="Peque_Resume.pdf" alt label="Download My Resume" hint={NEED.resume} />
                <button type="button" className="act alt" onClick={(e) => go('contact', undefined, e)}>Contact Me</button>
                <Act href={D.LINKS.github} alt label="View GitHub" hint={NEED.github} />
                <Act href={D.LINKS.linkedin} alt label="Connect on LinkedIn" hint={NEED.linkedin} />
                <Act href={D.LINKS.instagram} alt label="Instagram @shlly.i" hint={NEED.instagram} />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {FOLDERS.map((f) => {
        const w = wins[f.id]
        if (f.id === 'projects') {
          return (
            <ProjectsWindow
              key={f.id}
              zIndex={w.z}
              status={!w.seen ? 'idle' : w.open && !w.min ? 'open' : 'closed'}
              onClose={() => close('projects')}
            />
          )
        }
        if (!w.open && !w.closing) return null
        const tabs = TABS[f.id]
        return (
          <Win
            key={f.id}
            title={TITLES[f.id]}
            z={w.z}
            min={w.min}
            closing={w.closing}
            active={top === f.id}
            onFocus={() => focus(f.id)}
            onMin={() => patch(f.id, { min: true })}
            onClose={() => close(f.id)}
          >
            {tabs && (
              <div className="pw-tabs" role="group" aria-label={`${TITLES[f.id]} sections`}>
                {tabs.map((t) => (
                  <button key={t} type="button" className="pw-tab" aria-pressed={w.tab === t} onClick={() => patch(f.id, { tab: t })}>
                    {t}
                  </button>
                ))}
              </div>
            )}
            {renderBody(f.id, w.tab)}
          </Win>
        )
      })}

      <footer className="tb">
        <button type="button" className="tb-welcome" onClick={onWelcome} aria-label="Open welcome window" title="Welcome">
          <span className="tb-welcome-icon" aria-hidden="true">✦</span>
          <span className="tb-welcome-label">welcome.exe</span>
        </button>
        <nav className="tb-nav" aria-label="Portfolio navigation">
          {FOLDERS.map(({ id, label, hue }) => (
            <button
              key={id}
              type="button"
              aria-label={`Open ${label}`}
              title={label}
              aria-current={top === id ? 'true' : undefined}
              onClick={(e) => {
                spark(e)
                if (top === id) {
                  patch(id, { min: true })
                } else {
                  open(id)
                }
              }}
            >
              <FolderIcon hue={hue} className="tb-folder-icon" />
            </button>
          ))}
        </nav>
        <div className="tb-status" aria-label="System status">
          <span className="tb-status-mark" aria-hidden="true">●</span>
          <time className="tb-clock" dateTime={now.toISOString()}>
            <span>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
            <span>{now.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' })}</span>
          </time>
        </div>
      </footer>
      {resumeOpen && (
        <PdfModal
          src={D.LINKS.resumePdf}
          title="Ma. Erica Shelley M. Peque — Resume"
          filename="Peque_Resume.pdf"
          onClose={() => setResumeOpen(false)}
        />
      )}
    </div>
  )
}
