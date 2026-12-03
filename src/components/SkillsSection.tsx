import * as D from '../data/portfolio'
import { SoftwareIcon, TechIcon } from './DesktopIcons'
import ScrapbookSpread from './ScrapbookSpread'
import type { ScrapbookPage } from './ScrapbookSpread'

type Props = {
  onBurst?: (x: number, y: number, count?: number) => void
}

export default function SkillsSection({ onBurst }: Props) {
  const techList = D.TECH['Tech Skills']
  const devTools = D.SOFTWARE.slice(0, 6)
  const creativeTools = D.SOFTWARE.slice(6)

  const pages: ScrapbookPage[] = [
    {
      id: 'skills-tech',
      tabLabel: '01 · Tech Stack',
      items: [
        {
          id: 'skills-p1-sticky',
          kind: 'sticky-note',
          tone: 'pink',
          x: 13,
          y: 4,
          w: 22,
          tilt: -7,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">TECH STACK ⌘</span>
              <p className="sb-hand-line">{techList.length} Technologies</p>
              <p className="sb-hand-small">From Python &amp; PHP to TypeScript &amp; SQL.</p>
            </div>
          ),
        },
        {
          id: 'skills-p1-main',
          kind: 'punched-sheet',
          x: 18,
          y: 23,
          w: 48,
          tilt: 1.5,
          content: (
            <div className="sb-paper-article">
              <span className="sb-paper-kicker">SKILLS &amp; TOOLKIT · PAGE 01</span>
              <h2>What I Code With</h2>
              <ul className="sb-scrap-chip-grid">
                {techList.map((skill) => (
                  <li key={skill.name} className="sb-scrap-chip">
                    <TechIcon name={skill.name} />
                    <div>
                      <b>{skill.name}</b>
                      <small>{skill.level ?? 'Applied'}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'skills-p1-strip',
          kind: 'lined-strip',
          x: 65,
          y: 31,
          w: 27,
          tilt: -3,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">CORE LANGUAGES</div>
              <ul className="sb-strip-checklist">
                {techList
                  .filter((s) => s.level)
                  .map((s) => (
                    <li key={s.name}>
                      <span aria-hidden="true">★</span>
                      <span>
                        <b>{s.name}</b> — {s.level}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'skills-p1-ticket',
          kind: 'ticket-stub',
          x: 56,
          y: 18,
          w: 24,
          tilt: 6,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">FRONTEND + BACKEND</span>
              <p className="sb-hand-small">Databases, Web Apps &amp; Intro ML</p>
            </div>
          ),
        },
      ],
    },
    {
      id: 'skills-software',
      tabLabel: '02 · Tools & Software',
      items: [
        {
          id: 'skills-p2-grid',
          kind: 'grid-card',
          x: 2,
          y: 24,
          w: 32,
          tilt: -3.5,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">DEV WORKBENCH</div>
              <ul className="sb-strip-tools">
                {devTools.map((tool) => (
                  <li key={tool.name}>
                    <SoftwareIcon icon={tool.icon} />
                    <div>
                      <b>{tool.name}</b>
                      <small>{tool.use}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'skills-p2-main',
          kind: 'punched-sheet',
          x: 33,
          y: 8,
          w: 39,
          tilt: 4,
          content: (
            <div className="sb-paper-article">
              <span className="sb-paper-kicker">CREATIVE &amp; DESIGN · PAGE 02</span>
              <h2>Design &amp; Art Software</h2>
              <p className="sb-paper-copy">
                Tools I switch to for UI prototypes, character illustration, and 3D assets.
              </p>
              <ul className="sb-scrap-chip-grid">
                {creativeTools.map((item) => (
                  <li key={item.name} className="sb-scrap-chip">
                    <SoftwareIcon icon={item.icon} />
                    <div>
                      <b>{item.name}</b>
                      <small>{item.use}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'skills-p2-badge',
          kind: 'lanyard-badge',
          x: 70,
          y: 10,
          w: 22,
          tilt: 7,
          badgeTitle: 'TOOLKIT PASS',
          badgeSub: 'CODE · DESIGN · 3D',
          badgeTag: '12+ TOOLS',
          content: null,
        },
        {
          id: 'skills-p2-note',
          kind: 'torn-note',
          x: 52,
          y: 70,
          w: 24,
          tilt: -5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">MY DESK ✎</span>
              <p className="sb-hand-small">Daily software drivers across dev &amp; art.</p>
            </div>
          ),
        },
      ],
    },
    {
      id: 'skills-core',
      tabLabel: '03 · Core Skills',
      items: [
        {
          id: 'skills-p3-strip',
          kind: 'lined-strip',
          x: 13,
          y: 24,
          w: 34,
          tilt: -4.5,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">HARD SKILLS</div>
              <ul className="sb-strip-tags">
                {D.HARD.map((skill, idx) => (
                  <li key={skill}>
                    <span>0{idx + 1}</span>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        {
          id: 'skills-p3-main',
          kind: 'punched-sheet',
          x: 48,
          y: 18,
          w: 40,
          tilt: 3,
          content: (
            <div className="sb-paper-article">
              <span className="sb-paper-kicker">COLLABORATION · PAGE 03</span>
              <h2>Soft Skills &amp; Mindset</h2>
              <p className="sb-paper-copy">How I approach problem solving, visual details, and teamwork.</p>
              <ol className="sb-numbered-notes">
                {D.SOFT.map((skill, idx) => (
                  <li key={skill}>
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <strong>{skill}</strong>
                  </li>
                ))}
              </ol>
            </div>
          ),
        },
        {
          id: 'skills-p3-sticky',
          kind: 'sticky-note',
          tone: 'mint',
          x: 33,
          y: 7,
          w: 21,
          tilt: -5.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">STRENGTHS ✦</span>
              <p className="sb-hand-line">Hard &amp; Soft</p>
              <p className="sb-hand-small">Detail-oriented &amp; adaptable ♥</p>
            </div>
          ),
        },
      ],
    },
  ]

  return <ScrapbookSpread pages={pages} onBurst={onBurst} />
}
