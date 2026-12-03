import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PROJECTS } from '../data/projects'
import type { Project, ProjectCategory, ProjectMedia, ProjectPdf } from '../data/projects'
import PdfModal from './PdfModal'
import ModelViewer3D from './ModelViewer3D'
import ScrapbookSpread from './ScrapbookSpread'
import type { ScrapbookPage } from './ScrapbookSpread'
import './ProjectsWindow.css'

type SortOption = 'year-desc' | 'year-asc' | 'name-asc' | 'name-desc'

const PROJECT_SHEETS: { id: string; tabLabel: string; category: ProjectCategory; kicker: string }[] = [
  { id: 'web', tabLabel: 'Web', category: 'Web Development', kicker: 'WEB DEVELOPMENT' },
  { id: 'app', tabLabel: 'App', category: 'Applications', kicker: 'APPLICATIONS' },
  { id: 'others', tabLabel: 'Others', category: 'Others', kicker: 'OTHERS · SYSTEMS, HARDWARE & 3D' },
]

const PROJECT_MOTIFS: Record<string, string> = {
  cocovision: '◉',
  eduportal: '◈',
  pageturner: '✷',
  'furcare-hub': '✿',
  unitree: '❋',
  nendopop: '✧',
  lensheem: '◌',
  popsheem: '✦',
  sheemramen: '〰',
  'kwentong-kape': '☕',
  'rotoscope-blender': '◐',
  'figma-parking-ui': '▧',
  'published-research': '✎',
  'cisco-packet-tracer': '⌘',
  'operating-systems': '▤',
  'linux-pentest': '⌘',
  'mobile-apps-games-platform': '▸',
  'esp32-vertical-tower': '✽',
  'craycheck-raspi': '≈',
}

function projectSearchText(project: Project): string {
  const parts: string[] = [
    project.name,
    project.fullTitle ?? '',
    project.tagline ?? '',
    project.type,
    project.category,
    project.dateLabel ?? '',
    project.year ? String(project.year) : '',
    project.role ?? '',
    project.overview ?? '',
    ...(project.objectives ?? []),
    ...(project.features ?? []),
    ...project.techs,
    ...(project.pentestTools ?? []),
    ...(project.pentestPhases ?? []),
    ...(project.pentestFindings?.flatMap((f) => [f.service, f.vulnerability]) ?? []),
    ...(project.techStackSections?.flatMap((s) => [s.heading, ...s.items.flatMap((i) => [i.label, i.value])]) ?? []),
    ...(project.infoSections?.flatMap((s) => [
      s.heading,
      s.body ?? '',
      ...(s.bullets ?? []),
      ...(s.items?.flatMap((i) => [i.label, i.detail]) ?? []),
    ]) ?? []),
  ]
  return parts.join(' ').toLowerCase()
}

function sortProjects(list: Project[], sortBy: SortOption): Project[] {
  const copy = [...list]
  copy.sort((a, b) => {
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name)
    if (sortBy === 'name-desc') return b.name.localeCompare(a.name)
    const da = a.sortDate ?? (a.year ? a.year * 100 : 0)
    const db = b.sortDate ?? (b.year ? b.year * 100 : 0)
    if (sortBy === 'year-asc') return da - db || a.name.localeCompare(b.name)
    return db - da || a.name.localeCompare(b.name)
  })
  return copy
}

type Props = {
  onBurst?: (x: number, y: number, count?: number) => void
}

export default function ProjectsSection({ onBurst }: Props) {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('year-desc')
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<ProjectMedia | null>(null)
  const [expandedPdf, setExpandedPdf] = useState<ProjectPdf | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const modalBodyRef = useRef<HTMLDivElement>(null)

  const projectsByCategory = useMemo(() => {
    const q = search.trim().toLowerCase()
    const map: Record<ProjectCategory, Project[]> = {
      'Web Development': [],
      Applications: [],
      Others: [],
    }
    PROJECT_SHEETS.forEach(({ category }) => {
      const filtered = PROJECTS.filter((p) => {
        if (p.category !== category) return false
        if (!q) return true
        return projectSearchText(p).includes(q)
      })
      map[category] = sortProjects(filtered, sortBy)
    })
    return map
  }, [search, sortBy])

  const allFiltered = useMemo(
    () => PROJECT_SHEETS.flatMap((s) => projectsByCategory[s.category]),
    [projectsByCategory],
  )

  const projectYears = PROJECTS.flatMap((project) => (project.year === undefined ? [] : [project.year]))
  const yearRange = projectYears.length > 0 ? `${Math.min(...projectYears)}—${Math.max(...projectYears)}` : '2024—2026'
  const selectedIndex = selectedId ? allFiltered.findIndex((p) => p.id === selectedId) : -1
  const selected: Project | undefined = selectedId ? PROJECTS.find((p) => p.id === selectedId) : undefined

  // Lock body scroll when project modal is open
  useEffect(() => {
    if (!selected) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [selected])

  // Esc closes lightbox first, then modal (PdfModal handles its own Esc in capture phase)
  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (expandedPdf) return
        if (lightbox) {
          setLightbox(null)
          return
        }
        setSelectedId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, lightbox, expandedPdf])

  useEffect(() => {
    if (selectedId) {
      modalBodyRef.current?.scrollTo({ top: 0 })
      headingRef.current?.focus()
    }
  }, [selectedId])

  const stepProject = (dir: -1 | 1) => {
    if (allFiltered.length < 2 || selectedIndex < 0) return
    const nextIdx = (selectedIndex + dir + allFiltered.length) % allFiltered.length
    setSelectedId(allFiltered[nextIdx].id)
  }

  const detailTitle = selected ? (selected.fullTitle ?? selected.name) : ''
  const showTagline = Boolean(selected?.tagline && selected.tagline !== detailTitle)

  const renderControls = (label: string, count: number) => (
    <div className="sb-note-stack">
      <span className="sb-hand-kicker">{label} · {count}</span>
      <input
        type="search"
        className="sb-search-input"
        placeholder="Search projects…"
        aria-label="Search projects"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <label className="sb-strip-select-wrap">
        <span>Sort:</span>
        <select
          aria-label="Sort projects"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
        >
          <option value="year-desc">Recent → Oldest</option>
          <option value="year-asc">Oldest → Recent</option>
          <option value="name-asc">Name (A → Z)</option>
          <option value="name-desc">Name (Z → A)</option>
        </select>
      </label>
      {search && (
        <button type="button" className="sb-mini-action" onClick={() => setSearch('')}>
          Clear search
        </button>
      )}
    </div>
  )

  const webItems = projectsByCategory['Web Development']
  const appItems = projectsByCategory.Applications
  const otherItems = projectsByCategory.Others

  const renderEmpty = () => (
    <div className="sb-paper-callout">
      <strong>No matches found.</strong>
      <p>Try clearing your search filter.</p>
      {search && (
        <button type="button" className="sb-mini-action" onClick={() => setSearch('')}>
          Clear search
        </button>
      )}
    </div>
  )

  const pages: ScrapbookPage[] = [
    /* ================= SHEET 1: WEB ================= */
    {
      id: 'projects-web',
      tabLabel: `Web (${webItems.length})`,
      items: [
        {
          id: 'proj-web-ctrl',
          kind: 'torn-note',
          x: 2,
          y: 6,
          w: 20,
          tilt: -4.5,
          content: renderControls('WEB WORKS', webItems.length),
        },
        {
          id: 'proj-web-tip',
          kind: 'sticky-note',
          tone: 'yellow',
          x: 2,
          y: 30,
          w: 20,
          tilt: 2.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">WEB ARCHIVE ★</span>
              <p className="sb-hand-small">Full-stack apps, portals &amp; interactive storefronts. Click any card!</p>
            </div>
          ),
        },
        {
          id: 'proj-web-main',
          kind: 'punched-sheet',
          x: 20,
          y: 2,
          w: 78.5,
          tilt: 0.9,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">01 · WEB DEVELOPMENT ({yearRange})</span>
              <h2>Web Projects</h2>
              {webItems.length === 0 ? (
                renderEmpty()
              ) : (
                <ul className="sb-project-clippings sb-project-clippings-wide">
                  {webItems.map((p, idx) => {
                    const coverMedia = p.screenshots?.[0] ?? p.assetsMade?.[0]
                    return (
                      <li key={p.id} className={`sb-clipping-item sb-tilt-${idx % 2 === 0 ? 'l' : 'r'}`}>
                        <button type="button" className="sb-project-clip" onClick={() => setSelectedId(p.id)}>
                          <span className="sb-clip-tape" aria-hidden="true" />
                          <div className="sb-clip-thumb">
                            {coverMedia ? (
                              <img src={coverMedia.src} alt="" loading="lazy" />
                            ) : (
                              <span className="sb-clip-motif" aria-hidden="true">
                                {PROJECT_MOTIFS[p.id] ?? '✦'}
                              </span>
                            )}
                            <span className="sb-clip-year">{p.dateLabel ?? p.year ?? '2026'}</span>
                          </div>
                          <div className="sb-clip-info">
                            <small>{p.type}</small>
                            <strong>{p.name}</strong>
                            <span className="sb-clip-cta">Inspect ↗</span>
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ),
        },
      ],
    },

    /* ================= SHEET 2: APP ================= */
    {
      id: 'projects-app',
      tabLabel: `App (${appItems.length})`,
      items: [
        {
          id: 'proj-app-ctrl',
          kind: 'torn-note',
          x: 1,
          y: 3,
          w: 20,
          tilt: -4,
          content: renderControls('APPLICATIONS', appItems.length),
        },
        {
          id: 'proj-app-strip',
          kind: 'lined-strip',
          x: 2,
          y: 28,
          w: 21,
          tilt: 2,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">APP HIGHLIGHTS</div>
              <ul className="sb-strip-checklist">
                <li>
                  <span aria-hidden="true">★</span>
                  <span>
                    <b>CocoVision</b> — ML Ripeness Classifier + IMRAD Paper
                  </span>
                </li>
                <li>
                  <span aria-hidden="true">★</span>
                  <span>
                    <b>PageTurner</b> — Mobile Book App with Android .APK
                  </span>
                </li>
              </ul>
            </div>
          ),
        },
        {
          id: 'proj-app-ticket',
          kind: 'ticket-stub',
          x: 1,
          y: 58,
          w: 20,
          tilt: -2.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">APK + PAPER</span>
              <p className="sb-hand-small">Full mobile &amp; ML builds!</p>
            </div>
          ),
        },
        {
          id: 'proj-app-main',
          kind: 'punched-sheet',
          x: 21,
          y: 2,
          w: 77.5,
          tilt: -0.9,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">02 · APPLICATIONS ({yearRange})</span>
              <h2>Mobile &amp; Cross-Platform Apps</h2>
              {appItems.length === 0 ? (
                renderEmpty()
              ) : (
                <ul className="sb-project-clippings sb-project-clippings-big">
                  {appItems.map((p, idx) => {
                    const coverMedia = p.screenshots?.[0] ?? p.assetsMade?.[0]
                    return (
                      <li key={p.id} className={`sb-clipping-item sb-tilt-${idx % 2 === 0 ? 'l' : 'r'}`}>
                        <button type="button" className="sb-project-clip" onClick={() => setSelectedId(p.id)}>
                          <span className="sb-clip-tape" aria-hidden="true" />
                          <div className="sb-clip-thumb">
                            {coverMedia ? (
                              <img src={coverMedia.src} alt="" loading="lazy" />
                            ) : (
                              <span className="sb-clip-motif" aria-hidden="true">
                                {PROJECT_MOTIFS[p.id] ?? '✦'}
                              </span>
                            )}
                            <span className="sb-clip-year">{p.dateLabel ?? p.year ?? '2026'}</span>
                          </div>
                          <div className="sb-clip-info">
                            <small>{p.type}</small>
                            <strong>{p.name}</strong>
                            {p.tagline && <span className="sb-clip-tagline">{p.tagline}</span>}
                            <div className="sb-clip-techs">
                              {p.techs.slice(0, 4).map((t) => (
                                <span key={t}>{t}</span>
                              ))}
                            </div>
                            <span className="sb-clip-cta">Inspect case study ↗</span>
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ),
        },
      ],
    },

    /* ================= SHEET 3: OTHERS ================= */
    {
      id: 'projects-others',
      tabLabel: `Others (${otherItems.length})`,
      items: [
        {
          id: 'proj-other-ctrl',
          kind: 'grid-card',
          x: 1,
          y: 5,
          w: 20,
          tilt: 2.5,
          content: renderControls('OTHER WORKS', otherItems.length),
        },
        {
          id: 'proj-other-ticket',
          kind: 'ticket-stub',
          x: 3,
          y: 29,
          w: 19,
          tilt: -3.5,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">HARDWARE &amp; LABS</span>
              <p className="sb-hand-small">ESP32, Raspberry Pi, Linux Security, Figma &amp; 3D!</p>
            </div>
          ),
        },
        {
          id: 'proj-other-main',
          kind: 'punched-sheet',
          x: 19.5,
          y: 2,
          w: 79,
          tilt: -0.9,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">03 · HARDWARE, SYSTEMS, 3D &amp; RESEARCH</span>
              <h2>Other Technical &amp; Creative Works</h2>
              {otherItems.length === 0 ? (
                renderEmpty()
              ) : (
                <ul className="sb-project-clippings sb-project-clippings-compact">
                  {otherItems.map((p, idx) => {
                    const coverMedia = p.screenshots?.[0] ?? p.assetsMade?.[0]
                    return (
                      <li key={p.id} className={`sb-clipping-item sb-tilt-${idx % 2 === 0 ? 'l' : 'r'}`}>
                        <button type="button" className="sb-project-clip sb-project-clip-row" onClick={() => setSelectedId(p.id)}>
                          <div className="sb-clip-thumb">
                            {coverMedia ? (
                              <img src={coverMedia.src} alt="" loading="lazy" />
                            ) : (
                              <span className="sb-clip-motif" aria-hidden="true">
                                {PROJECT_MOTIFS[p.id] ?? '✦'}
                              </span>
                            )}
                          </div>
                          <div className="sb-clip-info">
                            <small>{p.type}</small>
                            <strong>{p.name}</strong>
                            <span className="sb-clip-cta">Inspect ↗</span>
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ),
        },
      ],
    },
  ]

  return (
    <div id="projects">
      <ScrapbookSpread pages={pages} activePage={page} onPageChange={setPage} onBurst={onBurst} />

      {selected &&
        createPortal(
          <div
            className="lb pw-modal-backdrop sb-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={detailTitle}
            onClick={() => setSelectedId(null)}
          >
            <section className="pw pw-modal-window sb-detail-modal" onClick={(e) => e.stopPropagation()}>
              <div className="sb-modal-folderbar">
                <span className="sb-modal-ear">
                  FILE // {String(PROJECTS.indexOf(selected) + 1).padStart(2, '0')}
                </span>
                <span className="sb-modal-filename">{selected.id}.md</span>
                <span className="sb-modal-tape" aria-hidden="true" />
                <span className="sb-modal-clip" aria-hidden="true" />
                <button
                  type="button"
                  className="sb-modal-close"
                  aria-label="Close project details"
                  onClick={() => setSelectedId(null)}
                >
                  ×
                </button>
              </div>

              <div className="pw-body sb-modal-paper" ref={modalBodyRef}>
                <div className="sb-modal-holes" aria-hidden="true" />
                <article className="pw-detail sb-detail-article" key={selected.id}>
                  <div className="project-detail-top">
                    <button type="button" className="pw-back" onClick={() => setSelectedId(null)}>
                      <span aria-hidden="true">←</span> Back to projects
                    </button>
                    <div className="project-detail-nav">
                      <span className="project-detail-index">
                        PROJECT / {String(PROJECTS.indexOf(selected) + 1).padStart(2, '0')}
                      </span>
                      {allFiltered.length > 1 && selectedIndex >= 0 && (
                        <div className="project-detail-steppers">
                          <button
                            type="button"
                            className="pw-inline-btn"
                            onClick={() => stepProject(-1)}
                            aria-label="Previous project"
                          >
                            ← Prev
                          </button>
                          <button
                            type="button"
                            className="pw-inline-btn"
                            onClick={() => stepProject(1)}
                            aria-label="Next project"
                          >
                            Next →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <header className="project-detail-hero">
                    <span className="project-detail-kicker">
                      {selected.category} · {selected.type}
                    </span>
                    <h2 className="pw-name" tabIndex={-1} ref={headingRef}>
                      {detailTitle}
                    </h2>
                    {showTagline && <p className="pw-tagline">{selected.tagline}</p>}
                    <ul className="pw-meta">
                      {(selected.dateLabel || selected.year) && <li>{selected.dateLabel ?? selected.year}</li>}
                      {selected.role && <li>Role: {selected.role}</li>}
                      {selected.status && <li>{selected.status}</li>}
                    </ul>
                  </header>

                  <div className="project-detail-content">
                    <section className="project-detail-overview">
                      <h3 className="pw-sub">Project overview</h3>
                      {selected.overview ? (
                        <p className="pw-text">{selected.overview}</p>
                      ) : (
                        <p className="pw-soon">More details coming soon.</p>
                      )}

                      {selected.objectives && selected.objectives.length > 0 && (
                        <>
                          <h3 className="pw-sub">Specific objectives</h3>
                          <ol className="pw-list">
                            {selected.objectives.map((obj) => (
                              <li key={obj}>{obj}</li>
                            ))}
                          </ol>
                        </>
                      )}

                      {selected.problem && (
                        <>
                          <h3 className="pw-sub">The challenge</h3>
                          <p className="pw-text">{selected.problem}</p>
                        </>
                      )}

                      {selected.role && (
                        <>
                          <h3 className="pw-sub">My role</h3>
                          <p className="pw-text">{selected.role}</p>
                        </>
                      )}
                    </section>

                    {(selected.features || selected.techs.length > 0) && (
                      <aside className="project-detail-side">
                        {selected.features && selected.features.length > 0 && (
                          <section className="project-detail-panel">
                            <h3 className="pw-sub">Key functionalities</h3>
                            <ul className="pw-list">
                              {selected.features.map((feature) => (
                                <li key={feature}>{feature}</li>
                              ))}
                            </ul>
                          </section>
                        )}
                        {selected.techs.length > 0 && (
                          <section className="project-detail-panel">
                            <h3 className="pw-sub">Built with</h3>
                            <ul className="pw-tags">
                              {selected.techs.map((tech) => (
                                <li key={tech}>{tech}</li>
                              ))}
                            </ul>
                          </section>
                        )}
                      </aside>
                    )}
                  </div>

                  {selected.techStackSections && selected.techStackSections.length > 0 && (
                    <section className="pw-section">
                      <h3 className="pw-sub">Full Tech Stack Breakdown</h3>
                      <div className="pw-stack-grid">
                        {selected.techStackSections.map((group) => (
                          <div className="pw-stack-card" key={group.heading}>
                            <h4>{group.heading}</h4>
                            <dl className="pw-stack-dl">
                              {group.items.map((item) => (
                                <div key={item.label}>
                                  <dt>{item.label}</dt>
                                  <dd>{item.value}</dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {selected.infoSections && selected.infoSections.length > 0 && (
                    <section className="pw-section">
                      {selected.infoSections.map((section) => (
                        <div className="pw-info-card" key={section.heading}>
                          <h3 className="pw-sub">{section.heading}</h3>
                          {section.body && <p className="pw-text">{section.body}</p>}
                          {section.bullets && (
                            <ul className="pw-list">
                              {section.bullets.map((b) => (
                                <li key={b}>{b}</li>
                              ))}
                            </ul>
                          )}
                          {section.items && (
                            <dl className="pw-info-dl">
                              {section.items.map((item) => (
                                <div key={item.label}>
                                  <dt>{item.label}</dt>
                                  <dd>{item.detail}</dd>
                                </div>
                              ))}
                            </dl>
                          )}
                        </div>
                      ))}
                    </section>
                  )}

                  {(selected.pentestPhases || selected.pentestFindings) && (
                    <section className="pw-section pw-info-card">
                      <h3 className="pw-sub">Penetration Testing Assessment</h3>
                      {selected.pentestTools && selected.pentestTools.length > 0 && (
                        <div className="pw-pentest-tools">
                          <strong>Tools Used:</strong>
                          <ul className="pw-tags">
                            {selected.pentestTools.map((tool) => (
                              <li key={tool}>{tool}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {selected.pentestPhases && (
                        <>
                          <h4 className="pw-sub-sm">Methodology Phases</h4>
                          <ol className="pw-list">
                            {selected.pentestPhases.map((phase) => (
                              <li key={phase}>{phase}</li>
                            ))}
                          </ol>
                        </>
                      )}
                      {selected.pentestFindings && (
                        <>
                          <h4 className="pw-sub-sm">Services &amp; Vulnerabilities Tested</h4>
                          <div className="pw-table-wrap">
                            <table className="pw-table">
                              <thead>
                                <tr>
                                  <th>Service</th>
                                  <th>Vulnerability Identified</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selected.pentestFindings.map((finding) => (
                                  <tr key={finding.service}>
                                    <td>{finding.service}</td>
                                    <td>{finding.vulnerability}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </section>
                  )}

                  {selected.resourceGroups && selected.resourceGroups.length > 0 && (
                    <section className="pw-section">
                      <h3 className="pw-sub">Documentation &amp; Activity Modules</h3>
                      <div className="pw-resource-groups">
                        {selected.resourceGroups.map((group) => (
                          <div className="pw-info-card" key={group.heading}>
                            <h4>{group.heading}</h4>
                            <div className="pw-resource-links">
                              {group.items.map((item) => (
                                <a
                                  key={`${group.heading}-${item.label}`}
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="pw-resource-pill"
                                >
                                  {item.label} <span aria-hidden="true">↗</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {selected.video && (
                    <section className="pw-section">
                      <h3 className="pw-sub">{selected.video.title}</h3>
                      <div className="pw-video-wrap">
                        <video controls playsInline preload="metadata" src={selected.video.src} />
                      </div>
                    </section>
                  )}

                  {selected.screenshots && selected.screenshots.length > 0 && (
                    <section className="pw-section">
                      <h3 className="pw-sub">System Preview</h3>
                      <div className="pw-shots">
                        {selected.screenshots.map((s) => (
                          <button
                            key={s.src}
                            type="button"
                            className="pw-shot-btn"
                            onClick={() => setLightbox(s)}
                            aria-label={`Enlarge ${s.alt}`}
                          >
                            <img src={s.src} alt={s.alt} loading="lazy" />
                            {s.caption && <span className="pw-shot-caption">{s.caption}</span>}
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {(selected.assetsMade?.length || selected.model3d) && (
                    <section className="pw-section">
                      <h3 className="pw-sub">Assets I Made</h3>
                      {selected.assetsMade && selected.assetsMade.length > 0 && (
                        <div className="pw-shots pw-assets-grid">
                          {selected.assetsMade.map((asset) => (
                            <button
                              key={asset.src}
                              type="button"
                              className="pw-shot-btn"
                              onClick={() => setLightbox(asset)}
                              aria-label={`Enlarge ${asset.alt}`}
                            >
                              <img src={asset.src} alt={asset.alt} loading="lazy" />
                            </button>
                          ))}
                        </div>
                      )}
                      {selected.model3d && (
                        <ModelViewer3D
                          src={selected.model3d.src}
                          label={selected.model3d.label}
                          filename={selected.model3d.filename}
                        />
                      )}
                    </section>
                  )}

                  {selected.teamPhoto && (
                    <section className="pw-section">
                      <h3 className="pw-sub">Team</h3>
                      <button
                        type="button"
                        className="pw-team-btn"
                        onClick={() => setLightbox(selected.teamPhoto!)}
                        aria-label={`Enlarge ${selected.teamPhoto.alt}`}
                      >
                        <img src={selected.teamPhoto.src} alt={selected.teamPhoto.alt} loading="lazy" />
                      </button>
                    </section>
                  )}

                  {selected.pdfs && selected.pdfs.length > 0 && (
                    <section className="pw-section">
                      {selected.pdfs.map((pdf) => (
                        <div className="pw-pdf-embed" key={pdf.filename}>
                          <div className="pw-pdf-bar">
                            <h3 className="pw-sub">{pdf.title}</h3>
                            <div className="pw-pdf-actions">
                              <button
                                type="button"
                                className="pw-inline-btn"
                                onClick={() => setExpandedPdf(pdf)}
                              >
                                Expand ⛶
                              </button>
                              <a
                                className="pw-inline-btn"
                                href={pdf.src}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Open tab ↗
                              </a>
                              <a
                                className="pw-inline-btn is-primary"
                                href={pdf.src}
                                download={pdf.filename}
                              >
                                Download PDF
                              </a>
                            </div>
                          </div>
                          <iframe
                            className="pw-pdf-frame"
                            src={`${pdf.src}#view=FitH`}
                            title={pdf.title}
                          />
                        </div>
                      ))}
                    </section>
                  )}

                  {(selected.github || selected.demo || selected.apk || (selected.links && selected.links.length > 0)) && (
                    <div className="pw-links">
                      {selected.demo && (
                        <a href={selected.demo} target="_blank" rel="noopener noreferrer">
                          Live Demo / Showcase ↗
                        </a>
                      )}
                      {selected.github && (
                        <a href={selected.github} target="_blank" rel="noopener noreferrer">
                          View Code (GitHub) ↗
                        </a>
                      )}
                      {selected.apk && (
                        <a href={selected.apk.src} download={selected.apk.filename}>
                          {selected.apk.label} ↓
                        </a>
                      )}
                      {selected.links?.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                          {link.label} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              </div>
            </section>
          </div>,
          document.body,
        )}

      {lightbox &&
        createPortal(
          <div
            className="lb pw-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.alt}
            onClick={() => setLightbox(null)}
          >
            <div className="lb-box pw-lightbox-box" onClick={(e) => e.stopPropagation()}>
              <div className="pw-lightbox-top">
                <span>{lightbox.caption ?? lightbox.alt}</span>
                <button
                  type="button"
                  className="artwork-viewer-close"
                  autoFocus
                  aria-label="Close image preview"
                  onClick={() => setLightbox(null)}
                >
                  ×
                </button>
              </div>
              <img src={lightbox.src} alt={lightbox.alt} />
            </div>
          </div>,
          document.body,
        )}

      {expandedPdf && (
        <PdfModal
          src={expandedPdf.src}
          title={expandedPdf.title}
          filename={expandedPdf.filename}
          onClose={() => setExpandedPdf(null)}
        />
      )}
    </div>
  )
}
