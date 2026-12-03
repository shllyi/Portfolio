import { useEffect, useState } from 'react'
import portfolioLogo from '../assets/logo.png'
import './Navbar.css'

export type SectionId = 'top' | 'about' | 'skills' | 'projects' | 'art' | 'contact'

const NAV_ITEMS: { id: Exclude<SectionId, 'top'>; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'art', label: 'Art Studio' },
  { id: 'contact', label: 'Contact' },
]

type Props = {
  activeSection: SectionId
  onNavigate: (id: SectionId) => void
  onOpenResume: () => void
}

export default function Navbar({ activeSection, onNavigate, onOpenResume }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleNav = (id: SectionId) => {
    setMenuOpen(false)
    onNavigate(id)
  }

  return (
    <header className={`site-nav-wrap${scrolled ? ' is-scrolled' : ''}`}>
      <div className="site-nav">
        <a
          href="#top"
          className="nav-brand"
          onClick={(e) => {
            e.preventDefault()
            handleNav('top')
          }}
        >
          <span className="nav-brand-logo">
            <img src={portfolioLogo} alt="" />
          </span>
          <span className="nav-brand-text">
            <strong>ERICA</strong>
            <small>PORTFOLIO</small>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="nav-link"
              aria-current={activeSection === item.id ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault()
                handleNav(item.id)
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-btn nav-btn-resume"
            onClick={() => {
              setMenuOpen(false)
              onOpenResume()
            }}
          >
            Resume
          </button>
          <button
            type="button"
            className="nav-burger"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="nav-mobile-drawer" id="mobile-nav-drawer">
          <nav aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="nav-mobile-link"
                aria-current={activeSection === item.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  handleNav(item.id)
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="nav-mobile-actions">
            <button
              type="button"
              className="act"
              onClick={() => {
                setMenuOpen(false)
                onOpenResume()
              }}
            >
              View Resume
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
