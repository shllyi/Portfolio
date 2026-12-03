import { useState } from 'react'
import type { CSSProperties } from 'react'
import profilePhoto from '../../assets/PEQUE.jpg'
import * as D from '../../data/portfolio'
import { Act } from '../ActionLink'
import { NEED } from '../../utils/links'
import PdfModal from '../PdfModal'

function Profile() {
  const [resumeOpen, setResumeOpen] = useState(false)
  return (
    <div className="about-profile">
      <header className="about-profile-hero">
        <div className="about-profile-copy">
          <span className="about-kicker">A LITTLE INTRODUCTION · 01</span>
          <h2>{D.PERSON.name}</h2>
          <p className="about-profile-identity">{D.PERSON.identity}</p>
          <span className="about-location"><span aria-hidden="true">⌖</span>{D.PERSON.location}</span>
        </div>
        <div className="about-profile-doodle" aria-hidden="true">
          <span className="about-profile-spark">✳</span>
          <img className="about-profile-photo" src={profilePhoto} alt="" />
          <span className="about-profile-caption">tech<br />&amp; art</span>
        </div>
      </header>

      <nav className="about-profile-links" aria-label="Profile links">
        <button type="button" className="act" onClick={() => setResumeOpen(true)}>View resume</button>
        <Act href={D.LINKS.resumePdf} dl="Peque_Resume.pdf" alt label="Download resume" hint={NEED.resume} />
        <Act href={D.LINKS.github} alt label="GitHub" hint={NEED.github} />
        <Act href={D.LINKS.linkedin} alt label="LinkedIn" hint={NEED.linkedin} />
      </nav>
      {resumeOpen && (
        <PdfModal
          src={D.LINKS.resumePdf}
          title="Ma. Erica Shelley M. Peque — Resume"
          filename="Peque_Resume.pdf"
          onClose={() => setResumeOpen(false)}
        />
      )}

      <section className="about-facts-section" aria-labelledby="about-facts-title">
        <div className="about-section-heading">
          <span className="about-section-index" aria-hidden="true">A</span>
          <div>
            <h3 id="about-facts-title">The little details</h3>
            <p>A few notes from my school and creative life.</p>
          </div>
        </div>
        <dl className="about-facts">
          {D.PERSON.details.map(([label, value]) => (
            <div className="about-fact" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about-story" aria-labelledby="about-story-title">
        <div className="about-section-heading">
          <span className="about-section-index about-story-index" aria-hidden="true">B</span>
          <div>
            <h3 id="about-story-title">About Me</h3>
            <p>A little context behind what I make.</p>
          </div>
        </div>
        <div className="about-story-copy">
          {D.PERSON.intro.map((paragraph, index) => (
            <p key={paragraph}>
              <span aria-hidden="true">0{index + 1}</span>
              {paragraph}
            </p>
          ))}
        </div>
      </section>
    </div>
  )
}

function Journey() {
  return (
    <div className="about-journey">
      <header className="about-subpage-hero">
        <span className="about-kicker">NOTES FROM THE NEXT PAGE · 02</span>
        <h2>Growing, one project at a time.</h2>
        <p>What I hope to contribute, the way I like to work, and a few things I’m curious about.</p>
      </header>

      <section className="about-objective">
        <span className="about-objective-margin" aria-hidden="true">↗</span>
        <div>
          <span className="about-card-eyebrow">AIMING FOR</span>
          <h3>A meaningful first step.</h3>
          <p>{D.PERSON.objective}</p>
        </div>
      </section>

      <div className="about-journey-grid">
        <section className="about-list-card">
          <div className="about-section-heading">
            <span className="about-section-index" aria-hidden="true">01</span>
            <div>
              <h3>What I bring</h3>
              <p>Things I value in the work.</p>
            </div>
          </div>
          <ul className="about-bring-list">
            {D.PERSON.bring.map((item) => (
              <li key={item}>
                <span aria-hidden="true">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="about-exploring-card">
          <div className="about-section-heading">
            <span className="about-section-index about-exploring-index" aria-hidden="true">02</span>
            <div>
              <h3>On my learning list</h3>
              <p>Topics I’m exploring right now.</p>
            </div>
          </div>
          <ul className="about-exploring-list">
            {D.PERSON.exploring.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function Learning() {
  if (D.CERTS.length === 0) {
    return (
      <div className="about-learning">
        <header className="about-subpage-hero about-learning-hero">
          <span className="about-kicker">A WORK IN PROGRESS · 03</span>
          <h2>Still collecting new skills.</h2>
          <p>These are the subjects I’m spending time with as I grow as a developer and creative.</p>
        </header>
        <ul className="about-learning-list">
          {D.PERSON.exploring.map((item, index) => (
            <li key={item} style={{ '--learning-index': index } as CSSProperties}>
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {item}
            </li>
          ))}
        </ul>
        <p className="about-learning-note">Courses and certifications will be added here when available.</p>
      </div>
    )
  }

  return (
    <ul className="pw-grid">
      {D.CERTS.map((c) => (
        <li key={c.title} className="card learning-card">
          {c.image && <img src={c.image} alt={`${c.title} certificate`} loading="lazy" />}
          <span className="about-card-eyebrow">{c.date}</span>
          <b>{c.title}</b>
          <span>{c.issuer}</span>
          {c.url && (
            <a className="act alt" href={c.url} target="_blank" rel="noopener noreferrer">
              Verify credential ↗
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

export default function AboutWindow({ tab }: { tab: string }) {
  if (tab === 'Journey') return <Journey />
  if (tab === 'Learning') return <Learning />
  return <Profile />
}
