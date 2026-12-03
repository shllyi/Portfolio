import { useState } from 'react'
import * as D from '../data/portfolio'
import { Act } from './ActionLink'
import { NEED, mail } from '../utils/links'
import ScrapbookSpread from './ScrapbookSpread'
import type { ScrapbookPage } from './ScrapbookSpread'

type Props = {
  onOpenResume: () => void
  onBurst?: (x: number, y: number, count?: number) => void
}

export default function ContactSection({ onOpenResume, onBurst }: Props) {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    if (!D.LINKS.email) return
    try {
      await navigator.clipboard.writeText(D.LINKS.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard API may be restricted in non-HTTPS contexts
    }
  }

  const pages: ScrapbookPage[] = [
    {
      id: 'contact-single',
      tabLabel: '01 · Contact & Socials',
      items: [
        {
          id: 'contact-p1-main',
          kind: 'punched-sheet',
          x: 3,
          y: 3,
          w: 53,
          tilt: 0.7,
          fill: true,
          content: (
            <div className="sb-paper-article sb-article-fill">
              <span className="sb-paper-kicker">CONTACT · DIRECT INBOX &amp; LINKS</span>
              <h2>My Inbox Is Open.</h2>
              <p className="sb-paper-copy">
                Have an internship opportunity, a freelance design idea, or just want to connect? Drop me a note anytime!
              </p>
              <div className="sb-contact-box">
                <a className="sb-email-pill" href={mail('Hello, Erica!')}>
                  <span>✉</span>
                  <strong>{D.LINKS.email}</strong>
                  <span>↗</span>
                </a>
                <button type="button" className="sb-mini-action" onClick={copyEmail}>
                  {copied ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
              <div className="sb-paper-actions">
                <Act href={mail('Internship inquiry')} label="Internship inquiry ↗" hint={NEED.email} />
                <Act href={mail('Creative work inquiry')} alt label="Creative inquiry ↗" hint={NEED.email} />
              </div>
              <div className="sb-paper-callout">
                <strong>Around The Web · Quick Links</strong>
                <div className="sb-paper-actions">
                  <Act href={D.LINKS.github} label="GitHub ↗" hint={NEED.github} />
                  <Act href={D.LINKS.linkedin} label="LinkedIn ↗" hint={NEED.linkedin} />
                  <Act href={D.LINKS.instagram} alt label="Instagram · @shlly.i ↗" hint={NEED.instagram} />
                  <Act href={D.LINKS.koFi} alt label="Ko-fi Commissions ↗" hint="" />
                </div>
              </div>
            </div>
          ),
        },
        {
          id: 'contact-p1-grid',
          kind: 'grid-card',
          x: 18,
          y: 57,
          w: 24,
          tilt: 1,
          content: (
            <div className="sb-strip-stack">
              <div className="sb-strip-band">DIRECT CHANNELS</div>
              <ul className="sb-strip-tags">
                <li>
                  <span>01</span>GitHub (@shllyi)
                </li>
                <li>
                  <span>02</span>LinkedIn Profile
                </li>
                <li>
                  <span>03</span>Instagram (@shlly.i)
                </li>
                <li>
                  <span>04</span>Ko-fi (@shell2fu)
                </li>
              </ul>
            </div>
          ),
        },
        {
          id: 'contact-p1-badge',
          kind: 'lanyard-badge',
          x: 66,
          y: 19,
          w: 21,
          tilt: 3.5,
          badgeTitle: 'CONTACT CARD',
          badgeSub: 'TAGUIG · PH',
          badgeTag: 'INBOX OPEN',
          content: (
            <>
              <button type="button" className="sb-badge-btn" onClick={onOpenResume}>
                View Resume
              </button>
              <Act href={D.LINKS.resumePdf} dl="Peque_Resume.pdf" alt label="Download PDF" hint={NEED.resume} />
            </>
          ),
        },
        {
          id: 'contact-p1-ticket',
          kind: 'ticket-stub',
          x: 71,
          y: 65,
          w: 20,
          tilt: -3,
          content: (
            <div className="sb-note-stack">
              <span className="sb-hand-kicker">OPEN FOR</span>
              <p className="sb-hand-small">Internships, IT &amp; Freelance Design ★</p>
            </div>
          ),
        },
      ],
    },
  ]

  return <ScrapbookSpread pages={pages} onBurst={onBurst} />
}
