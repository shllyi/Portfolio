import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import landingBg from './assets/landing_bg.jpg'
import aboutStageBg from './assets/Slide 16_9 - 3.png'
import * as D from './data/portfolio'
import AboutSection from './components/AboutSection'
import EnvelopeSection from './components/EnvelopeSection'
import FolderDeckSection from './components/FolderDeckSection'
import type { FolderId } from './components/FolderDeckSection'
import Navbar from './components/Navbar'
import type { SectionId } from './components/Navbar'
import PdfModal from './components/PdfModal'
import './components/Desktop.css'
import './App.css'

const NAME = 'ERICA'
const WORDS = ['PORT', 'FOLIO']
const LETTER_COUNT = WORDS.join('').length
const WORD_STARTS = WORDS.map((_, i) => WORDS.slice(0, i).join('').length)

const PALETTE = ['#c32f35', '#f28a2e', '#9fbf1b', '#ee5d97', '#3f87d8']
const SPARK_COLORS = ['#f6c437', '#c32f35', '#f28a2e', '#ee5d97', '#3f87d8', '#c4de32']

type Vars = CSSProperties & Record<`--${string}`, string | number>

type Spark = {
  id: number
  x: number
  y: number
  dx: number
  dy: number
  rot: number
  size: number
  color: string
}

const zeros = () => Array.from({ length: LETTER_COUNT }, () => 0)

const CAT = [
  '.#.......#.',
  '###.....###',
  '#.#######.#',
  '#.........#',
  '#..##.##..#',
  '#....#....#',
  '#...#.#...#',
  '.#.......#.',
  '..#######..',
]

function PixelCat({ className = 'cat' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 11 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {CAT.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
        ),
      )}
    </svg>
  )
}

function originOf(e: MouseEvent<HTMLElement>) {
  if (e.detail === 0) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: e.clientX, y: e.clientY }
}

function App() {
  const [playId, setPlayId] = useState(0)
  const [colors, setColors] = useState<number[]>(zeros)
  const [pops, setPops] = useState<number[]>(zeros)
  const [sparks, setSparks] = useState<Spark[]>([])
  const [activeSection, setActiveSection] = useState<SectionId>('top')
  const [activeFolder, setActiveFolder] = useState<FolderId | null>(null)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [aboutInView, setAboutInView] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const aboutStageRef = useRef<HTMLElement>(null)
  const previewRef = useRef<HTMLElement>(null)
  const nextId = useRef(0)

  const burst = useCallback((x: number, y: number, count = 9) => {
    const made: Spark[] = Array.from({ length: count }, (_, k) => {
      const angle = (Math.PI * 2 * k) / count + Math.random() * 0.6
      const dist = 50 + Math.random() * 70
      return {
        id: nextId.current++,
        x,
        y,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        rot: (Math.random() - 0.5) * 360,
        size: 14 + Math.random() * 16,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      }
    })
    setSparks((prev) => [...prev, ...made])
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !made.includes(s)))
    }, 1000)
  }, [])

  useEffect(() => {
    const elements = ['top', 'about', 'folders']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        const id = visible[0]?.target.id
        if (id === 'top') {
          setActiveSection('top')
        } else if (id === 'about') {
          setActiveSection('about')
        } else if (id === 'folders' && activeFolder) {
          setActiveSection(activeFolder)
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.2, 0.45] },
    )

    elements.forEach((el) => observer.observe(el))

    const stageEl = aboutStageRef.current
    const stageObserver = stageEl
      ? new IntersectionObserver(
          ([entry]) => {
            setAboutInView(Boolean(entry?.isIntersecting))
          },
          { threshold: 0.02 },
        )
      : null
    if (stageEl && stageObserver) stageObserver.observe(stageEl)

    return () => {
      observer.disconnect()
      stageObserver?.disconnect()
    }
  }, [activeFolder])

  useEffect(() => {
    let raf = 0
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

    const updateBgClarity = () => {
      raf = 0
      const root = rootRef.current
      const preview = previewRef.current
      if (!root || !preview) return

      const vh = window.innerHeight || 800
      const previewTop = preview.getBoundingClientRect().top
      const envelope = document.getElementById('envelope')
      const pastHero = envelope ? envelope.getBoundingClientRect().top <= vh * 0.5 : false

      const clarity = clamp01((vh * 0.9 - previewTop) / (vh * 0.65))

      const baseBlur = pastHero ? 4 : 2.5
      const blur = baseBlur * (1 - clarity)
      const brightness = 0.91 + 0.09 * clarity
      const scrim = 1 - clarity

      root.style.setProperty('--bg-blur', `${blur.toFixed(2)}px`)
      root.style.setProperty('--bg-brightness', brightness.toFixed(3))
      root.style.setProperty('--bg-scrim-opacity', scrim.toFixed(3))

      const aboutStage = aboutStageRef.current
      if (aboutStage) {
        const ar = aboutStage.getBoundingClientRect()
        const progress = clamp01((vh - ar.top) / Math.max(1, ar.height + vh))
        aboutStage.style.setProperty('--about-scroll', (progress * 2 - 1).toFixed(4))
      }
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateBgClarity)
    }

    updateBgClarity()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const scrollToSection = useCallback((id: SectionId) => {
    setActiveSection(id)
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (id === 'about') {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setActiveFolder(id)
    window.requestAnimationFrame(() => {
      const target = document.getElementById('folders')
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const popLetter = (i: number, e: MouseEvent<HTMLElement>) => {
    const { x, y } = originOf(e)
    setColors((prev) => prev.map((c, k) => (k === i ? (c + 1) % PALETTE.length : c)))
    setPops((prev) => prev.map((p, k) => (k === i ? p + 1 : p)))
    burst(x, y)
  }

  const sparkleAll = (e: MouseEvent<HTMLElement>) => {
    if (e.detail !== 0) return
    const { x, y } = originOf(e)
    setColors((prev) => prev.map((c) => (c + 1) % PALETTE.length))
    setPops((prev) => prev.map((p) => p + 1))
    burst(x, y, 14)
  }

  const replayWelcome = (e: MouseEvent<HTMLElement>) => {
    const { x, y } = originOf(e)
    burst(x, y, 12)
    setPops(zeros())
    setPlayId((n) => n + 1)
  }

  return (
    <div className="onepage-root" ref={rootRef}>
      <img
        className="bg-fixed"
        src={landingBg}
        alt="Illustrated collage of Erica holding a developer ID card. Illustrator and graphic designer, 2026."
      />
      <div className="bg-scrim" aria-hidden="true" />

      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main>
        {/* ================= HERO ================= */}
        <section className="stage hero-stage" id="top" aria-label="Welcome">
          <div className="hero-inner">
            <section className="window is-open" aria-label="Portfolio welcome window">
              <i className="star star-a" aria-hidden="true" />
              <i className="star star-b" aria-hidden="true" />
              <i className="star star-c" aria-hidden="true" />
              <i className="star star-d" aria-hidden="true" />

              <div className="titlebar">
                <span className="dot dot-green" aria-hidden="true" />
                <span className="dot dot-yellow" aria-hidden="true" />
                <button
                  type="button"
                  className="dot dot-red"
                  aria-label="Replay title sparkle"
                  title="Replay title animation"
                  onClick={replayWelcome}
                />
                <span className="window-title">welcome.exe</span>
              </div>

              <div className="sky">
                <div className="clouds" aria-hidden="true">
                  <i className="cloud cloud-a" />
                  <i className="cloud cloud-b" />
                  <i className="cloud cloud-c" />
                </div>

                <div className="banner">
                  <div className="cats" aria-hidden="true">
                    <PixelCat />
                    <PixelCat />
                  </div>

                  <h1 className="title" key={playId}>
                    <button
                      type="button"
                      className="title-btn"
                      aria-label="Portfolio. Click letters for sparkles."
                      onClick={sparkleAll}
                    >
                      {WORDS.map((word, w) => (
                        <span className="word" key={word}>
                          {[...word].map((ch, k) => {
                            const i = WORD_STARTS[w] + k
                            return (
                              <span
                                key={i}
                                className="letter"
                                style={{ '--i': i, color: PALETTE[colors[i]] } as Vars}
                                onClick={(e) => popLetter(i, e)}
                                aria-hidden="true"
                              >
                                <span key={pops[i]} className={pops[i] ? 'glyph is-pop' : 'glyph'}>
                                  {ch}
                                </span>
                              </span>
                            )
                          })}
                        </span>
                      ))}
                    </button>
                  </h1>

                  <div className="cats" aria-hidden="true">
                    <PixelCat />
                    <PixelCat />
                  </div>
                </div>

                <div className="landing-note">
                  <span className="landing-note-pin" aria-hidden="true">
                    EP
                  </span>
                  <div className="landing-note-copy">
                    <span className="landing-note-kicker">HELLO, I’M</span>
                    <strong>{D.PERSON.name}</strong>
                    <span className="landing-note-role">
                      BSIT student · aspiring web developer &amp; freelance creative
                    </span>
                  </div>
                  <span className="landing-note-doodle" aria-hidden="true">
                    ✳
                  </span>
                </div>

                <span className="sky-caption" aria-hidden="true">
                  A MIX OF CODE AND ILLUSTRATION · CLICK LETTERS FOR SPARKLES
                </span>
              </div>

              <div className="ticker" aria-hidden="true">
                <div className="ticker-track">
                  {[0, 1].map((g) => (
                    <div className="ticker-group" key={g}>
                      {Array.from({ length: 6 }, (_, n) => (
                        <span className="ticker-item" key={n}>
                          {NAME}
                          <PixelCat className="cat cat-sm" />
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <div className="hero-cta-bar">
              <button
                type="button"
                className="hero-cta-primary"
                onClick={(e) => {
                  const { x, y } = originOf(e)
                  burst(x, y, 14)
                  scrollToSection('projects')
                }}
              >
                EXPLORE PROJECTS <span aria-hidden="true">↓</span>
              </button>
              <button type="button" className="hero-cta-secondary" onClick={() => scrollToSection('about')}>
                About Me
              </button>
              <button type="button" className="hero-cta-secondary" onClick={() => setResumeOpen(true)}>
                View Resume
              </button>
              <button type="button" className="hero-cta-secondary" onClick={() => scrollToSection('contact')}>
                Contact
              </button>
            </div>
          </div>
        </section>

        {/* ================= ENVELOPE INTERACTIVE UI ================= */}
        <EnvelopeSection
          onNavigate={scrollToSection}
          onOpenResume={() => setResumeOpen(true)}
          onBurst={burst}
        />

        {/* ================= ABOUT ME STAGE (Slide 16_9 - 3.png ABOVE MAIN BG) ================= */}
        <section
          ref={aboutStageRef}
          className={`about-stage-wrapper${aboutInView ? ' is-inview' : ''}`}
          aria-label="About Erica Peque"
        >
          <div className="about-stage-backdrop" aria-hidden="true">
            <img className="about-stage-bg-img" src={aboutStageBg} alt="" />
          </div>
          <div className="about-stage-content">
            <AboutSection
              onOpenResume={() => setResumeOpen(true)}
              onNavigate={(folder) => scrollToSection(folder)}
              onBurst={burst}
            />
          </div>
        </section>

        {/* ================= SECTIONS IN INTERACTIVE FOLDERS ================= */}
        <FolderDeckSection
          activeFolder={activeFolder}
          onSelectFolder={(folder) => {
            setActiveFolder(folder)
            if (folder) setActiveSection(folder)
          }}
          onOpenResume={() => setResumeOpen(true)}
          onBurst={burst}
        />

        {/* ================= BG PREVIEW SPACE ================= */}
        <section
          ref={previewRef}
          className="bg-preview-spacer"
          id="bg-preview"
          aria-label="Background illustration preview"
        />
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="site-footer-brand">
            <strong>{D.PERSON.name}</strong>
            <span>BSIT Student · Web Developer · Digital Illustrator · 2026</span>
          </div>
          <nav className="site-footer-links" aria-label="Footer navigation">
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('about')
              }}
            >
              About
            </a>
            <a
              href="#skills"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('skills')
              }}
            >
              Skills
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('projects')
              }}
            >
              Projects
            </a>
            <a
              href="#art"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('art')
              }}
            >
              Art Studio
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('contact')
              }}
            >
              Contact
            </a>
          </nav>
          <button type="button" className="act alt" onClick={() => scrollToSection('top')}>
            Back to top ↑
          </button>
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

      <div className="sparks" aria-hidden="true">
        {sparks.map((s) => (
          <i
            key={s.id}
            className="spark"
            style={
              {
                '--x': `${s.x}px`,
                '--y': `${s.y}px`,
                '--dx': `${s.dx}px`,
                '--dy': `${s.dy}px`,
                '--rot': `${s.rot}deg`,
                '--size': `${s.size}px`,
                '--c': s.color,
              } as Vars
            }
          />
        ))}
      </div>
    </div>
  )
}

export default App
