import { useEffect, useRef, useState } from 'react'
import profilePhoto from '../assets/PEQUE.jpg'
import stickerTomato from '../assets/stickers/sticker-tomato.png'
import stickerOrange from '../assets/stickers/sticker-orange.png'
import stickerBanana from '../assets/stickers/sticker-banana.png'
import stickerApple from '../assets/stickers/sticker-apple.png'
import stickerTrio from '../assets/stickers/sticker-trio.png'
import * as D from '../data/portfolio'
import { Act } from './ActionLink'
import { NEED } from '../utils/links'
import type { FolderId } from './FolderDeckSection'

type Props = {
  onOpenResume: () => void
  onNavigate?: (id: FolderId) => void
  onBurst?: (x: number, y: number, count?: number) => void
}

type AboutTab = 'profile' | 'story' | 'learning'

export default function AboutSection({ onOpenResume, onNavigate, onBurst }: Props) {
  const [tab, setTab] = useState<AboutTab>('profile')
  const [visible, setVisible] = useState(false)
  const stageRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(Boolean(entry?.isIntersecting))
      },
      { threshold: 0.03 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const switchTab = (next: AboutTab, e: React.MouseEvent<HTMLButtonElement>) => {
    if (onBurst) {
      const r = e.currentTarget.getBoundingClientRect()
      onBurst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, 7)
    }
    setTab(next)
  }

  return (
    <section
      ref={stageRef}
      className={`about-left-stage${visible ? ' is-visible' : ''}`}
      id="about"
      aria-label="About Erica Peque"
    >
      <div className="about-left-column">
        <div className="about-notebook-tabs" role="tablist" aria-label="About Me sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={`about-tab-pill${tab === 'profile' ? ' is-active' : ''}`}
            onClick={(e) => switchTab('profile', e)}
          >
            <span>01</span> Profile
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'story'}
            className={`about-tab-pill${tab === 'story' ? ' is-active' : ''}`}
            onClick={(e) => switchTab('story', e)}
          >
            <span>02</span> Story &amp; Aim
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'learning'}
            className={`about-tab-pill${tab === 'learning' ? ' is-active' : ''}`}
            onClick={(e) => switchTab('learning', e)}
          >
            <span>03</span> Learning
          </button>
        </div>

        <article className="about-notebook-card">
          <span className="about-backing-paper" aria-hidden="true" />
          <span className="about-washi-tape about-washi-top" aria-hidden="true" />
          <span className="about-washi-tape about-washi-left" aria-hidden="true" />
          <div className="about-punch-rail" aria-hidden="true" />

          {/* Scrapbook stickers arranged around top, left, and bottom (none on right) */}
          <img
            src={stickerTomato}
            alt=""
            aria-hidden="true"
            className="about-sticker about-sticker-tl"
            draggable={false}
          />
          <img
            src={stickerApple}
            alt=""
            aria-hidden="true"
            className="about-sticker about-sticker-tc"
            draggable={false}
          />
          <img
            src={stickerBanana}
            alt=""
            aria-hidden="true"
            className="about-sticker about-sticker-ml"
            draggable={false}
          />
          <img
            src={stickerTrio}
            alt=""
            aria-hidden="true"
            className="about-sticker about-sticker-bl"
            draggable={false}
          />
          <img
            src={stickerOrange}
            alt=""
            aria-hidden="true"
            className="about-sticker about-sticker-bc"
            draggable={false}
          />

          <div className="about-card-content" key={tab}>
            {tab === 'profile' && (
              <>
                <div className="about-head-row">
                  <div className="about-avatar-frame">
                    <img src={profilePhoto} alt={D.PERSON.name} draggable={false} />
                  </div>
                  <div className="about-head-text">
                    <span className="about-kicker">ABOUT ME · PROFILE</span>
                    <h2>{D.PERSON.name}</h2>
                    <p className="about-identity">{D.PERSON.identity}</p>
                    <div className="about-tag-row">
                      <span className="about-badge-pill">{D.PERSON.location}</span>
                      <span className="about-badge-pill">4th Year BSIT · TUP-Taguig</span>
                      <span className="about-badge-pill">Internship Ready</span>
                    </div>
                  </div>
                </div>

                <p className="about-body-copy">{D.PERSON.intro[0]}</p>

                <dl className="about-details-grid">
                  {D.PERSON.details.map(([label, value]) => (
                    <div key={label} className="about-detail-cell">
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="about-action-row">
                  <button type="button" className="about-btn-primary" onClick={onOpenResume}>
                    View Resume ↗
                  </button>
                  <Act href={D.LINKS.resumePdf} dl="Peque_Resume.pdf" alt label="Download PDF" hint={NEED.resume} />
                  {onNavigate && (
                    <button
                      type="button"
                      className="about-btn-ghost"
                      onClick={() => onNavigate('projects')}
                    >
                      Browse Folders ↓
                    </button>
                  )}
                </div>
              </>
            )}

            {tab === 'story' && (
              <>
                <div className="about-subhead">
                  <span className="about-kicker">BEHIND THE WORK · STORY &amp; AIM</span>
                  <h2>Why I Build &amp; Draw</h2>
                </div>

                <p className="about-body-copy">{D.PERSON.intro[1]}</p>

                <div className="about-callout-box">
                  <strong>AIMING FOR ↗</strong>
                  <p>{D.PERSON.objective}</p>
                </div>

                <div className="about-bring-wrap">
                  <span className="about-mini-heading">WHAT I BRING</span>
                  <ul className="about-check-list">
                    {D.PERSON.bring.map((item) => (
                      <li key={item}>
                        <span aria-hidden="true">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="about-action-row">
                  <Act href={D.LINKS.github} label="GitHub ↗" hint={NEED.github} />
                  <Act href={D.LINKS.linkedin} alt label="LinkedIn ↗" hint={NEED.linkedin} />
                  <button type="button" className="about-btn-ghost" onClick={onOpenResume}>
                    Open Resume ↗
                  </button>
                </div>
              </>
            )}

            {tab === 'learning' && (
              <>
                <div className="about-subhead">
                  <span className="about-kicker">GROWTH &amp; EXPLORING · DESK LOG</span>
                  <h2>On My Learning Desk</h2>
                </div>

                <p className="about-body-copy">
                  Outside coursework, I experiment with frontend craft, backend APIs, machine learning integration, and visual storytelling.
                </p>

                <div className="about-two-mini">
                  <div className="about-callout-box">
                    <strong>EXPLORING NOW ✳</strong>
                    <ul className="about-topic-list">
                      {D.PERSON.exploring.map((topic, i) => (
                        <li key={topic}>
                          <span>0{i + 1}</span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="about-callout-box">
                    <strong>CERTIFICATIONS &amp; CERTS</strong>
                    {D.CERTS.length > 0 ? (
                      <ul className="about-cert-list">
                        {D.CERTS.map((c) => (
                          <li key={c.title}>
                            <b>{c.title}</b>
                            <span>
                              {c.issuer} · {c.date}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>Courses and certifications are pinned here as they are completed.</p>
                    )}
                  </div>
                </div>

                <div className="about-action-row">
                  <button type="button" className="about-btn-primary" onClick={onOpenResume}>
                    Open Resume ↗
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      className="about-btn-ghost"
                      onClick={() => onNavigate('skills')}
                    >
                      See Skills Folder ↓
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </article>
      </div>
    </section>
  )
}
