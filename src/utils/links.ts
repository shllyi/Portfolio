import * as D from '../data/portfolio'

export const NEED = {
  email: 'Add your email in LINKS.email (src/data/portfolio.ts)',
  linkedin: 'Add your URL in LINKS.linkedin (src/data/portfolio.ts)',
  github: 'Add your URL in LINKS.github (src/data/portfolio.ts)',
  instagram: 'Add your URL in LINKS.instagram (src/data/portfolio.ts)',
  resume: 'Add your PDF path in LINKS.resumePdf (src/data/portfolio.ts)',
}

export const mail = (subject: string) =>
  D.LINKS.email ? `mailto:${D.LINKS.email}?subject=${encodeURIComponent(subject)}` : ''
