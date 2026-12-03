import {
  siBlender,
  siCplusplus,
  siCss,
  siFigma,
  siFirebase,
  siGithub,
  siHtml5,
  siJavascript,
  siMongodb,
  siMysql,
  siPhp,
  siPython,
  siTypescript,
  siXampp,
} from 'simple-icons'

export function FolderIcon({ hue = 0, className }: { hue?: number; className?: string }) {
  return (
    <svg
      className={className}
      style={{ filter: `hue-rotate(${hue}deg) drop-shadow(2px 2px 0 var(--ink))` }}
      viewBox="0 0 14 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="6" height="3" fill="#7d9a12" />
      <rect x="0" y="2" width="14" height="9" fill="#5d7410" />
      <rect x="1" y="3" width="12" height="7" fill="#c9de3a" />
      <rect x="1" y="3" width="12" height="1" fill="#eaf59a" />
      <rect x="1" y="9" width="12" height="1" fill="#a4bf22" />
    </svg>
  )
}

export function TerminalIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="3" width="20" height="18" rx="3" fill="#183e32" stroke="var(--ink)" strokeWidth="1.5" />
      <path d="m6 9 3 3-3 3m6 0h5" stroke="#b9ef8b" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  )
}

const BRAND_ICONS = {
  github: siGithub,
  firebase: siFirebase,
  xampp: siXampp,
  mysql: siMysql,
  mongodb: siMongodb,
  figma: siFigma,
  blender: siBlender,
}

const TECH_ICONS = {
  Python: siPython,
  PHP: siPhp,
  'C++': siCplusplus,
  JavaScript: siJavascript,
  HTML5: siHtml5,
  CSS3: siCss,
  TypeScript: siTypescript,
  MySQL: siMysql,
}

const TECH_INITIALS: Record<string, string> = {
  'Visual Basic': 'VB',
  SQL: 'SQL',
  'Machine Learning': 'ML',
  'Web & app Development': 'W/A',
}

export function SoftwareIcon({ icon }: { icon: string }) {
  const brand = BRAND_ICONS[icon as keyof typeof BRAND_ICONS]
  if (brand) {
    return (
      <span className={`software-logo logo-${icon}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d={brand.path} fill={`#${brand.hex}`} />
        </svg>
      </span>
    )
  }

  if (icon === 'vscode') {
    return (
      <span className="software-logo logo-vscode" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M17.6 2.2 9.1 10 4.8 6.7 2 8.2v7.6l2.8 1.5L9.1 14l8.5 7.8L22 20V4l-4.4-1.8ZM4.8 14.6v-5l3 2.5-3 2.5Zm5.8-2.5 7.8-6.4v12.8l-7.8-6.4Z" />
        </svg>
      </span>
    )
  }

  const initials = icon === 'illustrator' ? 'Ai' : icon === 'photoshop' ? 'Ps' : icon === 'ibispaint' ? 'ibis' : 'Canva'
  return <span className={`software-logo logo-${icon}`} aria-hidden="true">{initials}</span>
}

export function TechIcon({ name }: { name: string }) {
  const brand = TECH_ICONS[name as keyof typeof TECH_ICONS]
  const icon = name === 'C++' ? 'cplusplus' : name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  if (!brand) {
    return <span className={`software-logo logo-${icon}`} aria-hidden="true">{TECH_INITIALS[name]}</span>
  }
  return (
    <span className={`software-logo logo-${icon}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d={brand.path} fill={`#${brand.hex}`} />
      </svg>
    </span>
  )
}
