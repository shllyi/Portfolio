import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects'
import type { Project, ProjectMedia, ProjectPdf } from '../data/projects'
import PdfModal from './PdfModal'
import './ProjectsWindow.css'

export type WindowStatus = 'idle' | 'open' | 'closed'
type SortOption = 'year-desc' | 'year-asc' | 'name-asc' | 'name-desc'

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

type Props = {
  status: WindowStatus
  onClose: () => void
  zIndex?: number // lets the desktop control stacking order against other windows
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

function ProjectsWindow({ status, onClose, zIndex }: Props) {
  const [category, setCategory] = useState<(typeof PROJECT_CATEGORIES)[number]>('All')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('year-desc')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<ProjectMedia | null>(null)
  const [expandedPdf, setExpandedPdf] = useState<ProjectPdf | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    const filtered = PROJECTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false
      if (!q) return true
      return projectSearchText(p).includes(q)
    })
    return sortProjects(filtered, sortBy)
  }, [category, search, sortBy])

  const projectYears = PROJECTS.flatMap((project) => (project.year === undefined ? [] : [project.year]))
  const yearRange = projectYears.length > 0 ? `${Math.min(...projectYears)}—${Math.max(...projectYears)}` : '2024—2026'
  const selected: Project | undefined = PROJECTS.find((p) => p.id === selectedId)

  // Esc closes lightbox first, then window (PdfModal handles its own Esc)
  useEffect(() => {
    if (status !== 'open') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (expandedPdf) return
        if (lightbox) {
          setLightbox(null)
          return
        }
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status, onClose, lightbox, expandedPdf])

  // move focus to the project title when a card opens & scroll to top
  useEffect(() => {
    if (selectedId) {
      bodyRef.current?.scrollTo({ top: 0 })
      headingRef.current?.focus()
    }
  }, [selectedId])

  const detailTitle = selected ? (selected.fullTitle ?? selected.name) : ''
  const showTagline = Boolean(selected?.tagline && selected.tagline !== detailTitle)

  return (
    <div className="pw-layer" style={{ zIndex }}>
      <section
        className={`pw is-${status}`}
        aria-label="Projects window"
        aria-hidden={status !== 'open'}
      >
        <div className="titlebar">
          <span className="dot dot-green" aria-hidden="true" />
          <span className="dot dot-yellow" aria-hidden="true" />
          <button type="button" className="dot dot-red" aria-label="Close projects window" onClick={onClose} />
          <span className="pw-title" aria-hidden="true">
            projects.exe
          </span>
        </div>

        <div className="pw-body" ref={bodyRef}>
          {selected ? (
            <article className="pw-detail">
              <div className="project-detail-top">
                <button type="button" className="pw-back" onClick={() => setSelectedId(null)}>
                  <span aria-hidden="true">←</span> All projects
                </button>
                <span className="project-detail-index">
                  PROJECT / {String(PROJECTS.indexOf(selected) + 1).padStart(2, '0')}
                </span>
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
                    <div className="pw-model-card">
                      <span>📦 {selected.model3d.label}</span>
                      <a
                        className="pw-inline-btn"
                        href={selected.model3d.src}
                        download={selected.model3d.filename}
                      >
                        Download 3D Model (.glb)
                      </a>
                    </div>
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
          ) : (
            <>
              <header className="projects-intro">
                <div className="projects-intro-copy">
                  <span className="projects-eyebrow">PROJECTS / {yearRange}</span>
                  <h2>Academic &amp; Technical Works</h2>
                  <p>Web, Mobile Applications, Systems, Hardware, and Research.</p>
                </div>
                <div className="projects-count" aria-live="polite">
                  <strong>{String(visible.length).padStart(2, '0')}</strong>
                  <span>
                    {visible.length === 1 ? 'PROJECT' : 'PROJECTS'}
                    <br />
                    {category === 'All' ? 'IN THE FOLDER' : `IN ${category.toUpperCase()}`}
                  </span>
                </div>
                <span className="projects-intro-spark" aria-hidden="true">✦</span>
              </header>

              <div className="pw-toolbar">
                <div className="pw-tabs" role="group" aria-label="Filter projects by category">
                  {PROJECT_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="pw-tab"
                      aria-pressed={category === c}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className="pw-controls">
                  <label className="pw-search-wrap">
                    <span className="pw-search-icon" aria-hidden="true">⌕</span>
                    <input
                      type="search"
                      className="pw-search"
                      placeholder="Search projects, tech stack, or topics…"
                      aria-label="Search projects"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button
                        type="button"
                        className="pw-search-clear"
                        aria-label="Clear search"
                        onClick={() => setSearch('')}
                      >
                        ×
                      </button>
                    )}
                  </label>

                  <label className="pw-sort-wrap">
                    <span className="pw-sort-label">Sort:</span>
                    <select
                      className="pw-sort"
                      aria-label="Sort projects"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                    >
                      <option value="year-desc">By Year (Recent → Oldest)</option>
                      <option value="year-asc">By Year (Oldest → Recent)</option>
                      <option value="name-asc">By Name (A → Z)</option>
                      <option value="name-desc">By Name (Z → A)</option>
                    </select>
                  </label>
                </div>
              </div>

              <ul className="pw-grid">
                {visible.map((p) => {
                  const shownTechs = p.techs.slice(0, 5)
                  const extraTechs = p.techs.length - shownTechs.length
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        className="pw-card"
                        data-project={p.id}
                        onClick={() => setSelectedId(p.id)}
                      >
                        <span className="pw-card-motif" aria-hidden="true">
                          {PROJECT_MOTIFS[p.id] ?? '✦'}
                        </span>
                        <span className="pw-card-top">
                          <span className="pw-type">{p.type}</span>
                          {(p.dateLabel || p.year) && (
                            <span className="pw-year">{p.dateLabel ?? p.year}</span>
                          )}
                        </span>
                        <span className="pw-card-name">{p.name}</span>
                        {p.tagline && <span className="pw-card-tag">{p.tagline}</span>}
                        {shownTechs.length > 0 && (
                          <span className="pw-tags pw-tags-sm">
                            {shownTechs.map((t) => (
                              <span key={t}>{t}</span>
                            ))}
                            {extraTechs > 0 && <span>+{extraTechs}</span>}
                          </span>
                        )}
                        <span className="pw-card-open">
                          <span>Open notebook entry</span>
                          <span aria-hidden="true">↗</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              {visible.length === 0 && (
                <div className="pw-empty">
                  <p className="pw-soon">No projects match your current search or filter.</p>
                  {search && (
                    <button type="button" className="pw-back" onClick={() => setSearch('')}>
                      Clear search
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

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

export default ProjectsWindow
