import resumePdf from '../assets/Peque_Resume.pdf?url'
import slideCardFront from '../assets/Slide 16_9 - 1.png'
import slideCardBack from '../assets/Slide 16_9 - 2.png'
import { PROJECTS } from './projects'

/* Everything editable lives here. An empty string means "not provided yet":
   the UI then shows a disabled button with a hint instead of a dead link. */

export const LINKS = {
  email: 'ericapeque98@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ma-erica-shelley-peque-84a62b445?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
  github: 'https://github.com/shllyi',
  instagram: 'https://www.instagram.com/shlly.i/',
  koFi: 'https://ko-fi.com/shell2fu',
  resumePdf,
}

export const STATUS = { show: false, label: 'Open to Internship Opportunities' } // show:false hides it

export const PERSON = {
  name: 'Ma. Erica Shelley M. Peque',
  identity: 'BSIT Student | Aspiring Web Developer | 2D/3D illustrations, logos, UI designs, game and app assets, and graphic artist | Freelance Creatives',
  location: 'Taguig, Philippines',
  tagline: 'A dedicated BSIT student seeking opportunities to enhance technical competencies, gain practical experience, apply acquired knowledge, and contribute to organizational success through continuous learning and professional development.',
  details: [
    ['Degree', 'Bachelor of Science in Information Technology'],
    ['Campus', 'Taguig Campus (TUP-T)'],
    ['Year level', '4th Year'],
    ['Languages', 'Filipino and English'],
    ['Freelance', 'Illustrator, Website and Graphic Artist'],
    ['Career goal', 'To secure an internship where I can apply my IT knowledge, develop practical experience, and contribute to meaningful projects.'],
  ] as [string, string][],
  intro: [
    'I’m a fourth-year Bachelor of Science in Information Technology student at the Technological University of the Philippines – Taguig Campus. I enjoy building interactive and user-friendly applications, exploring web technologies, and bringing creative ideas to life through digital illustration and graphic design.',
    'My main focus is frontend development, but I also have experience with backend technologies, databases, and introductory machine learning. Outside programming, I work on character illustrations, game-inspired artwork, logos, posters, and other visual designs. I’m continuously learning, improving my technical abilities, and looking for an internship where I can contribute to real-world projects, collaborate with a team, and grow as a developer and creative professional.',
  ],
  objective:
    'I’m a fourth-year BSIT student seeking an internship where I can apply my frontend development skills, strengthen my backend knowledge, and contribute to practical software development projects. With additional experience in digital illustration and graphic design, I bring both technical problem-solving and creative thinking to the development process.',
  bring: [
    'A combination of technical and creative skills.',
    'An interest in building functional, user-friendly interfaces.',
    'A willingness to learn new tools and technologies.',
    'Attention to visual details and usability.',
    'An interest in collaborating on real-world projects.',
  ],
  exploring: ['Modern frontend development', 'Backend integration', 'UI/UX design', 'Machine learning', 'Game-related visual design'],
}

type Skill = { name: string; level?: string }
const L = (names: string[]): Skill[] => names.map((name) => ({ name }))

/* Levels only where confirmed. Overlap between categories is intentional. */
export const TECH: Record<string, Skill[]> = {
  'Tech Skills': [
    { name: 'Python', level: 'Intermediate' },
    { name: 'PHP', level: 'Intermediate' },
    { name: 'C++', level: 'Intermediate' },
    { name: 'JavaScript', level: 'Intermediate' },
    ...L(['Visual Basic', 'HTML5', 'CSS3', 'TypeScript', 'SQL', 'MySQL', 'Machine Learning', 'Web & app Development']),
  ],
}

/* Tools and software shown together in the skills section. */
export const SOFTWARE = [
  { name: 'GitHub', use: 'Version control and collaboration', icon: 'github' },
  { name: 'Visual Studio Code', use: 'Programming and web development', icon: 'vscode' },
  { name: 'Firebase', use: 'App development and authentication', icon: 'firebase' },
  { name: 'XAMPP', use: 'Local PHP and MySQL development', icon: 'xampp' },
  { name: 'MySQL Workbench', use: 'Database management', icon: 'mysql' },
  { name: 'MongoDB Compass', use: 'Visual database management', icon: 'mongodb' },
  { name: 'Figma', use: 'UI/UX and interface design', icon: 'figma' },
  { name: 'Canva', use: 'Posters and presentation graphics', icon: 'canva' },
  { name: 'ibis Paint X', use: 'Digital illustration and drawing', icon: 'ibispaint' },
  { name: 'Adobe Illustrator', use: 'Logo and vector design', icon: 'illustrator' },
  { name: 'Adobe Photoshop', use: 'Image editing and graphic design', icon: 'photoshop' },
  { name: 'Blender', use: '3D modeling and digital art', icon: 'blender' },
]

export const HARD = ['Frontend Development', 'Backend Development', 'Database Management', 'UI/UX Design', 'Digital Illustration']
export const SOFT = ['Creative Problem-Solving', 'Attention to Detail', 'Adaptability and Willingness to Learn', 'Team Collaboration', 'Communication']

export const CREATIVE: Record<string, string[]> = {
  'Digital Illustration': ['Digital Drawing and Illustration', 'Character Design', 'Character Concept Art', 'Character Development', 'Visual Storytelling'],
  'Game Art and Environment Design': ['Game Character Design', 'Game Asset Design', 'Game Art', 'Background Illustration', 'Environment Design', 'Visual World-Building', 'Game Concept Design'],
  'Graphic Design and Branding': ['Logo Design', 'Brand Identity Design', 'Graphic Design', 'Poster Design', 'Promotional Graphics', 'Typography and Layout Design', 'Color Theory and Composition', 'Digital Marketing Materials'],
  'UI/UX and Visual Design': ['UI Design', 'Mobile App Interface Design', 'Wireframing and Prototyping', 'Visual Hierarchy', 'Design-to-Code Implementation', 'Basic Usability Testing'],
}

export const SERVICES = ['Digital Illustration', 'Character Design', 'Game Art and Background Design', 'Logo Design', 'Poster Design', 'Graphic Design', 'Branding and Promotional Graphics']

export const ARTWORK_FILTERS = ['All Works', 'Illustrations', 'Graphic / Logo / UI'] as const
export type Artwork = {
  id: string
  title: string
  category: Exclude<(typeof ARTWORK_FILTERS)[number], 'All Works'>
  description: string
  src: string
  alt: string
  imageOnly?: boolean
  galleryImages?: { src: string; alt: string }[]
  modelSrc?: string
  modelFilename?: string
  origin?: 'Personal' | 'School' | 'Freelance'
}

const graphicDesignImages = import.meta.glob<string>(
  '../assets/graphic designs/*.{png,jpg,jpeg,webp}',
  { eager: true, query: '?url', import: 'default' },
)
const illustrationImages = import.meta.glob<string>(
  '../assets/illustrations/*.{png,jpg,jpeg,webp}',
  { eager: true, query: '?url', import: 'default' },
)
const studioNewFolderImages = import.meta.glob<string>(
  '../assets/New folder/*.{png,jpg,jpeg,webp}',
  { eager: true, query: '?url', import: 'default' },
)

const NEW_FOLDER_UIUX_ASSETS: Record<string, { title: string; description: string }> = {
  '4ef7bcae-ebdc-4daa-8359-a5a54f7f4921.jpg': {
    title: 'Circuit Monogram Asset',
    description: 'Custom geometric tech logo and emblem asset.',
  },
  '1129a015-98c6-4614-b751-cda1ad4a7ce5.jpg': {
    title: 'Chibi Student Mascot Asset',
    description: 'Custom 2D chibi mascot illustration asset.',
  },
  'b050e6ce-1d82-488d-a9e3-3b15063edb5d.jpg': {
    title: 'EduPortal Glasses Mascot Concept',
    description: '2D mascot concept illustration created for EduPortal.',
  },
}

const NEW_FOLDER_GRAPHIC_DESIGN = new Set(['0377af6d-cc74-444e-9228-64fc97eefab7.jpg'])

function artworksFromNewFolder(): Artwork[] {
  return Object.entries(studioNewFolderImages)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, src], index) => {
      const filename = path.split('/').pop() ?? ''
      const uiAsset = NEW_FOLDER_UIUX_ASSETS[filename]
      if (uiAsset) {
        return {
          id: `studio-asset-${index + 1}`,
          title: uiAsset.title,
          category: 'Graphic / Logo / UI',
          description: uiAsset.description,
          src,
          alt: uiAsset.title,
        }
      }
      if (NEW_FOLDER_GRAPHIC_DESIGN.has(filename)) {
        return {
          id: `studio-graphic-${index + 1}`,
          title: 'School Uniform Infographic Poster',
          category: 'Graphic / Logo / UI',
          description: 'Graphic layout poster designed for student publication.',
          src,
          alt: 'TUP-Taguig School Uniform Infographic Poster',
        }
      }
      return {
        id: `studio-illustration-${index + 1}`,
        title: `Studio Illustration ${String(index + 1).padStart(2, '0')}`,
        category: 'Illustrations',
        description: 'Digital illustration and character art piece from the studio.',
        src,
        alt: `Studio digital illustration ${index + 1}`,
      }
    })
}

const EXCLUDED_UIUX_PREVIEW_PROJECTS = new Set([
  'unitree',
  'nendopop',
  'rotoscope-blender',
  'linux-pentest',
  'esp32-vertical-tower',
])

function artworksFromProjects(): Artwork[] {
  const seenSrc = new Set<string>()
  const result: Artwork[] = []

  const pushItem = (item: Artwork) => {
    const dedupeKey = item.modelSrc ?? item.src
    if (seenSrc.has(dedupeKey)) return
    seenSrc.add(dedupeKey)
    result.push(item)
  }

  for (const project of PROJECTS) {
    if (project.assetsMade) {
      project.assetsMade.forEach((asset, idx) => {
        pushItem({
          id: `proj-asset-${project.id}-${idx + 1}`,
          title: `${project.name} · Asset ${idx + 1}`,
          category: 'Graphic / Logo / UI',
          description: `${asset.alt} (Created for ${project.name})`,
          src: asset.src,
          alt: asset.alt,
        })
      })
    }

    if (project.model3d) {
      const fallbackThumb = project.assetsMade?.[0]?.src ?? ''
      pushItem({
        id: `proj-model-${project.id}`,
        title: project.model3d.label,
        category: 'Graphic / Logo / UI',
        description: `Interactive 3D mascot model (${project.model3d.filename}) built for ${project.name}.`,
        src: fallbackThumb,
        alt: project.model3d.label,
        modelSrc: project.model3d.src,
        modelFilename: project.model3d.filename,
      })
    }

    if (!EXCLUDED_UIUX_PREVIEW_PROJECTS.has(project.id) && project.screenshots) {
      project.screenshots.forEach((shot, idx) => {
        pushItem({
          id: `proj-ui-${project.id}-${idx + 1}`,
          title: `${project.name} · UI Preview ${idx + 1}`,
          category: 'Graphic / Logo / UI',
          description: shot.caption
            ? `${shot.caption} (${project.name} UI/UX & System Preview)`
            : `${shot.alt} (${project.name} UI/UX & System Preview)`,
          src: shot.src,
          alt: shot.alt,
        })
      })
    }
  }

  return result
}

function artworksFromImages(
  images: Record<string, string>,
  category: 'Graphic / Logo / UI' | 'Illustrations',
): Artwork[] {
  return Object.entries(images)
    .sort(([a], [b]) => a.localeCompare(b))
    .filter(([path]) => !(category === 'Graphic / Logo / UI' && /\/(?:[1-6]\.png|Your paragraph text\.png)$/i.test(path)))
    .map(([path, src], index) => {
      const filename = path.split('/').pop()?.replace(/\.[^.]+$/, '') ?? ''
      const readableName = filename
        .replace(/\s*\(\d+\)$/, '')
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      const title = /^\d+$/.test(readableName)
        ? `${category === 'Illustrations' ? 'Illustration' : 'Graphic Design'} ${readableName.padStart(2, '0')}`
        : category === 'Illustrations'
          ? `Illustration ${String(index + 1).padStart(2, '0')}`
          : readableName || `Graphic Design ${String(index + 1).padStart(2, '0')}`

      return {
        id: `${category === 'Illustrations' ? 'illustrations' : 'graphic-designs'}-${index + 1}`,
        title,
        category,
        description: category === 'Illustrations'
          ? 'A digital illustration from my gallery.'
          : 'A graphic design piece from my gallery.',
        src,
        alt: category === 'Graphic / Logo / UI' && /^\d+$/.test(readableName)
          ? `Graphic design artwork ${readableName}`
          : `${category === 'Illustrations' ? 'Illustration' : 'Graphic design'}: ${title}`,
        imageOnly: category === 'Graphic / Logo / UI' && /^\d+$/.test(readableName),
      }
    })
}

const graphicBundle = Object.entries(graphicDesignImages)
  .filter(([path]) => /\/[1-6]\.png$/i.test(path))
  .sort(([a], [b]) => Number(a.match(/\/(\d)\.png$/i)?.[1]) - Number(b.match(/\/(\d)\.png$/i)?.[1]))
  .map(([path, src]) => ({
    src,
    alt: `Graphic design bundle image ${path.match(/\/(\d)\.png$/i)?.[1]}`,
  }))
const logoDesign = Object.entries(graphicDesignImages).find(([path]) =>
  /\/Your paragraph text\.png$/i.test(path),
)

export const ARTWORKS: Artwork[] = [
  ...(graphicBundle.length > 0
    ? [{
        id: 'graphic-design-bundle-1-6',
        title: 'Graphic design bundle',
        category: 'Graphic / Logo / UI' as const,
        description: 'A set of six related graphic design pieces.',
        src: graphicBundle[0].src,
        alt: 'Preview of a six-piece graphic design bundle',
        imageOnly: true,
        galleryImages: graphicBundle,
      }]
    : []),
  ...(logoDesign
      ? [{
          id: 'logo-design-your-paragraph-text',
          title: 'Logo Design',
          category: 'Graphic / Logo / UI' as const,
          description: 'A logo design from my gallery.',
          src: logoDesign[1],
          alt: 'Logo design artwork',
          imageOnly: true,
        }]
      : []),
  {
    id: 'portfolio-card-slide-1',
    title: 'Portfolio Business Card — Front',
    category: 'Graphic / Logo / UI',
    description: 'Custom character & graphic card front layout design (Slide 16:9 - 1).',
    src: slideCardFront,
    alt: 'Portfolio business card front illustration and graphic design',
  },
  {
    id: 'portfolio-card-slide-2',
    title: 'Portfolio Business Card — Back',
    category: 'Graphic / Logo / UI',
    description: 'Custom contact & QR graphic card back layout design (Slide 16:9 - 2).',
    src: slideCardBack,
    alt: 'Portfolio business card back layout with QR code and contact details',
  },
  ...artworksFromImages(graphicDesignImages, 'Graphic / Logo / UI'),
  ...artworksFromImages(illustrationImages, 'Illustrations'),
  ...artworksFromNewFolder(),
  ...artworksFromProjects(),
]

export type Cert = { title: string; issuer: string; date: string; url?: string; image?: string }
export const CERTS: Cert[] = [] // add real certificates, courses, workshops, seminars