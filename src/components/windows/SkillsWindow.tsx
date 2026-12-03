import * as D from '../../data/portfolio'
import { SoftwareIcon, TechIcon } from '../DesktopIcons'

function SkillsTech() {
  return (
    <ul className="software-grid">
      {D.TECH['Tech Skills'].map((skill) => (
        <li key={skill.name} className="software-card">
          <TechIcon name={skill.name} />
          <span className="software-copy">
            <b>{skill.name}</b>
            {skill.level && <small>{skill.level}</small>}
          </span>
        </li>
      ))}
    </ul>
  )
}

function SkillsSoftware() {
  return (
    <ul className="software-grid">
      {D.SOFTWARE.map((item) => (
        <li key={item.name} className="software-card">
          <SoftwareIcon icon={item.icon} />
          <span className="software-copy">
            <b>{item.name}</b>
            <small>{item.use}</small>
          </span>
        </li>
      ))}
    </ul>
  )
}

function SkillGroup({
  title,
  description,
  skills,
  kind,
}: {
  title: string
  description: string
  skills: string[]
  kind: 'hard' | 'soft'
}) {
  return (
    <section className={`skill-group skill-group-${kind}`} aria-labelledby={`skill-group-${kind}`}>
      <header className="skill-group-heading">
        <span className="skill-group-mark" aria-hidden="true">{kind === 'hard' ? '✳' : '✦'}</span>
        <div>
          <h3 id={`skill-group-${kind}`}>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="skill-count">{String(skills.length).padStart(2, '0')}</span>
      </header>
      <ol className="skill-list">
        {skills.map((skill, index) => (
          <li key={skill}>
            <span className="skill-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span>{skill}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function HardAndSoftSkills() {
  return (
    <div className="skills-overview">
      <header className="skills-intro">
        <h2>What I bring to the table</h2>
        <p>A focused mix of practical skills and thoughtful ways of working.</p>
      </header>
      <div className="skill-groups">
        <SkillGroup title="Hard skills" description="Things I can make and do" skills={D.HARD} kind="hard" />
        <SkillGroup title="Soft skills" description="How I think and work with others" skills={D.SOFT} kind="soft" />
      </div>
    </div>
  )
}

export default function SkillsWindow({ tab }: { tab: string }) {
  if (tab === 'Tech Skills') return <SkillsTech />
  if (tab === 'Tools & Software') return <SkillsSoftware />
  if (tab === 'Skills') return <HardAndSoftSkills />
  return (
    <ul className="pw-tags big">
      {D.TECH[tab].map((s) => (
        <li key={s.name}>
          {s.name}
          {s.level && <b> {s.level}</b>}
        </li>
      ))}
    </ul>
  )
}
