# Erica Peque — Portfolio

My personal portfolio site. I wanted it to feel more like a desk full of folders, sticky notes, and sketchbook pages than a standard template, so most of the site is interactive—you can open the envelope and pull out the card, flip through tabs in About Me, drag papers around inside each folder, and inspect 3D models and case studies.

Built with React, TypeScript, Vite, and Three.js.

## What's Inside

- **Welcome Window & Envelope (`src/App.tsx`, `src/components/EnvelopeSection.tsx`)** — Pixel-window hero and a red polka-dot envelope you can open to drag, flip, and tuck back my business card.
- **About Me (`src/components/AboutSection.tsx`)** — Left-aligned notebook spread with profile details, background story, learning notes, and cutout stickers over custom artwork.
- **Interactive Folder Cabinet (`src/components/FolderDeckSection.tsx`, `src/components/ScrapbookSpread.tsx`)** — Four folders (`Skills & Toolkit`, `Projects`, `Art Studio`, and `Contact`) that open into A4 kraft spreads with movable sheets, sticky notes, and badges:
  - **Skills & Toolkit (`src/components/SkillsSection.tsx`)** — Tech stack, dev/design software, and hard/soft skills.
  - **Projects (`src/components/ProjectsSection.tsx`)** — Categorized into Web, App, and Others with search/sort, full case study modals, embedded PDFs, and an interactive `.glb` 3D mascot viewer (`src/components/ModelViewer3D.tsx`).
  - **Art Studio (`src/components/ArtSection.tsx`)** — Scrollable gallery filterable by `All Works`, `Illustrations`, and `Graphic / Logo / UI`, plus graphic disciplines and commission info.
  - **Contact (`src/components/ContactSection.tsx`)** — Direct email copy/mail links, socials, and resume viewer (`src/components/PdfModal.tsx`).
- **Data (`src/data/portfolio.ts`, `src/data/projects.ts`)** — Profile info, skills, artwork imports, and project write-ups.

## Running Locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Other scripts:

- `npm run build` — Type-check with `tsc` and build `dist/`
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build locally
