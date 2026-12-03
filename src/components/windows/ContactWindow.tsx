import { useState } from 'react'
import * as D from '../../data/portfolio'
import { Act } from '../ActionLink'
import { NEED, mail } from '../../utils/links'
import PdfModal from '../PdfModal'

export default function ContactWindow() {
  const [resumeOpen, setResumeOpen] = useState(false)
  return (
    <div className="contact-page">
      <header className="contact-intro">
        <div className="contact-intro-copy">
          <span className="contact-eyebrow"><i aria-hidden="true" /> CONTACT / SAY HELLO</span>
          <h2>My inbox is open.</h2>
          <p>Have an internship lead, a design question, or just want to chat? Send me a note.</p>
          <a className="contact-email" href={mail('Hello, Erica!')} aria-label={`Email ${D.LINKS.email}`}>
            <span aria-hidden="true">✉</span>
            <span>{D.LINKS.email}</span>
            <span className="contact-email-arrow" aria-hidden="true">↗</span>
          </a>
          <span className="contact-response-note">Email is the easiest way to reach me.</span>
        </div>
        <div className="contact-art" aria-hidden="true">
          <span className="contact-art-sun" />
          <span className="contact-art-orbit" />
          <span className="contact-art-envelope"><span>✉</span></span>
          <span className="contact-art-spark contact-art-spark-one">✦</span>
          <span className="contact-art-spark contact-art-spark-two">✧</span>
          <span className="contact-location"><span>⌖</span>{D.PERSON.location}</span>
        </div>
      </header>

      <div className="contact-grid">
        <section className="contact-note contact-note-career">
          <div className="contact-note-heading">
            <span className="contact-note-number">01</span>
            <div>
              <span className="contact-card-label">CAREER</span>
              <h3>Internships &amp; IT</h3>
            </div>
          </div>
          <p>I’m a fourth-year BSIT student looking for an internship where I can learn, contribute, and get more hands-on experience.</p>
          <div className="contact-actions">
            <Act href={mail('Internship inquiry')} label="Ask about my internship" hint={NEED.email} />
            <button type="button" className="act alt" onClick={() => setResumeOpen(true)}>View my resume</button>
            <Act href={D.LINKS.resumePdf} dl="Peque_Resume.pdf" alt label="Download resume" hint={NEED.resume} />
          </div>
        </section>

        <section className="contact-note contact-note-creative">
          <div className="contact-note-heading">
            <span className="contact-note-number">02</span>
            <div>
              <span className="contact-card-label">CREATIVE WORK</span>
              <h3>Illustration &amp; design</h3>
            </div>
          </div>
          <p>Need an illustration, poster, logo, or other visual? Tell me a little about what you have in mind.</p>
          <div className="contact-actions">
            <Act href={mail('Creative work inquiry')} label="Ask about a project" hint={NEED.email} />
            <Act href={D.LINKS.koFi} alt label="Find me on Ko-fi" hint="" />
          </div>
        </section>
      </div>

      <section className="contact-social">
        <div className="contact-social-copy">
          <span className="contact-card-label">ELSEWHERE</span>
          <h3>Find me around the web.</h3>
          <p>My work, updates, and occasional art live here.</p>
        </div>
        <div className="contact-actions">
          <Act href={D.LINKS.github} alt label="GitHub" hint={NEED.github} />
          <Act href={D.LINKS.linkedin} alt label="LinkedIn" hint={NEED.linkedin} />
          <Act href={D.LINKS.instagram} alt label="Instagram · @shlly.i" hint={NEED.instagram} />
        </div>
      </section>

      {!D.LINKS.email && (
        <p className="contact-note">
          Contact links aren’t set up yet. Add your email and profile URLs in <code>LINKS</code> in src/data/portfolio.ts.
        </p>
      )}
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
