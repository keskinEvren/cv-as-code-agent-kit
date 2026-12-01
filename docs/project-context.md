# CV as Code Agent Kit — project context

## Purpose

Build and maintain a public, developer-friendly single-source CV system and open-source starter kit that makes CV maintenance boring:
- career facts are entered once in canonical JSON,
- visual templates are separate from content,
- one clean Master CV and unlimited agent-tailored job applications are generated from the same source,
- web and A4 PDF outputs stay consistent,
- ATS readability is preserved,
- private/non-public work can be described without exposing confidential repositories or client details.

## Technology and commands

- **Framework & runtime**: Next.js (`16.3.3`, Node.js `22+` / `20.9+`), React (`19.2.8`), TypeScript (`6.x`), Tailwind CSS (`4.x`), Zod (`4.x`)
- **Testing & PDF**: Vitest (`4.x`), Playwright (`1.x`), `pdfjs-dist`, browser print CSS for deterministic A4 PDF output
- **Harness**: Python `3.12+` via `scripts/harness.py` and `harness.config.json`

### Configured verification gates (`harness.config.json`)

- `structure` (`python scripts/harness.py validate`, `fast` + `full`): verifies required harness files, `AGENTS.md` bounds, `.agents/` rule/skill pointers, and config schema.
- `validate-data` (`npm run validate`, `fast` + `full`): validates `data/resume.master.json` and `data/variants.json` with Zod, unique IDs, and variant reference resolution.
- `lint` (`npm run lint`, `fast` + `full`): runs ESLint with `--max-warnings=0`.
- `typecheck` (`npm run typecheck`, `fast` + `full`): runs `tsc --noEmit`.
- `test` (`npm test`, `fast` + `full`): runs Vitest unit and privacy/schema/variant tests.
- `build` (`npm run build`, `full`): verifies Next.js static/production build.

### Separate PDF & ATS smoke workflow

`npm run pdf -- --variant <name>`, `npm run pdf:check`, and `npm run tailor:pdf -- --app <slug>` are intentionally **not** part of `harness.config.json` default gates because `dist/` PDFs and personal `applications/*` PDFs are gitignored and require Playwright Chromium (`npx playwright install chromium`). Run them explicitly whenever layout, print CSS, CV content, or tailored applications change.

### Job tailoring & Cover Letter workflow (`/tailor` & `skills/job-tailor/SKILL.md`)

- **Zero-hallucination guardrail (`src/lib/tailor/resolve.ts`):** `validateApplicationOverride` rejects any `work.id`, `project.id`, `bulletId`, or `skillGroupId` absent from `data/resume.master.json`, and `resolveTailoredResume` reuses `buildViewModel` so `public`/`private`/`confidential` sanitization is always enforced.
- **Agent-first architecture:** The local coding agent (`skills/job-tailor/SKILL.md` / `prompts/JOB_TAILOR_PROMPT.md`) writes `applications/<slug>/` (`job.md`, `override.json`, `cover-letter.md`, `linkedin-dm.md`) and runs `npm run tailor:pdf -- --app <slug>`. `/tailor` reads `applications/` directly from disk as a clean viewer/exporter (with `/api/tailor/pdf` for one-click A4 PDF download).
- **Privacy in Git:** `applications/*` is gitignored except `applications/example-fullstack/` so private job applications are never committed accidentally.

## Product goals and non-goals (v1)

### Goals
1. One canonical career data source (`data/resume.master.json`).
2. One clean public **Master CV** (`/cv/master`) plus N agent-tailored job applications (`/tailor`).
3. Repeatable A4 PDF generation (`npm run pdf` for Master, `npm run tailor:pdf -- --app <slug>` for applications).
4. ATS-safe output and clean, typography-first layout (`IBM Plex Sans`).
5. Support `public`, `private`, and `confidential` visibility without leaking protected repositories or client details.
6. Preserve factual accuracy and keep the single Next.js app simple enough for anyone to clone and maintain.

### Non-goals for v1
- No user accounts, authentication, database, CMS, drag-and-drop editor, AI rewriting inside the web app, analytics dashboard, multi-tenant architecture, or WYSIWYG PDF editor.

## Architecture and constraints

See `docs/ARCHITECTURE.md` and `docs/DATA_MODEL.md` for the full system and schema specs.

### Source of truth & data rules
- `data/resume.master.json` is the canonical content source; never hard-code career facts into JSX components.
- `data/variants.json` references canonical, stable `id`s from `resume.master.json` (never array indexes).
- The user-provided baseline CV / LinkedIn profile (plus user-approved updates) is the authoritative career source. Never invent roles, dates, titles, employers, bullets, technologies, metrics, or links absent from that source unless the user supplies and approves them.
- Optional headshot: `basics.photoUrl` accepts a safe root-relative path (`/avatar.<ext>`) or `https://` URL, and tailored applications can omit it per role via `"showPhoto": false`.
- Allowed variant behavior: choose/reorder items, choose bullet subsets, choose a shorter summary, set section visibility.
- Disallowed variant behavior: invent achievements, change dates/employers, fabricate metrics, or claim tools absent from master data.

### Visibility rules
- `public`: safe for public website/PDF.
- `private`: usable in private CVs without exposing protected details (a private repo may be described without a repository URL).
- `confidential`: only a generic description may be shown; sanitized before render, not CSS-hidden.

### ATS & design requirements
- Selectable text, single logical reading order, standard section headings, no text in images, no column layouts that scramble extraction, plain-text contact details (never icons alone), no essential info only in headers/footers, clean A4 rendering with no clipping.
- Page targets: 1 page for focused role variants when realistic; max 2 pages for master/general CV. Never shrink body text below `9.5pt` merely to force one page.
- Visual direction: restrained, typography-first, grayscale-printable, no skill progress bars/ratings, no oversized photo, no decorative charts. Use CSS variables/tokens for typography, spacing, margins, line height, and section gaps.

### Content editing policy
1. Edit canonical data first (`data/resume.master.json` / `data/variants.json`).
2. Validate against schema (`npm run validate`).
3. Check every variant resolves and run tests (`npm test`).
4. Run full gates (`./scripts/verify.ps1` or `./scripts/verify`).
5. Generate affected PDF(s) (`npm run pdf -- --variant ...`), run `npm run pdf:check`, and visually inspect for overflow/clipping.
6. Summarize exactly which facts changed. Never silently rewrite factual bullets; preserve meaning and flag any claim needing user confirmation.

### Agent Do / Do Not
- **Do**: inspect existing files first; keep content and layout decoupled; preserve stable IDs; add schema/variant tests; update docs when architecture changes; follow `docs/IMPLEMENTATION_PLAN.md` and `docs/QUALITY_GATES.md`.
- **Do not**: replace the stack without concrete reason; add a DB or auth for v1; copy career text into components; invent facts; expose private repo URLs; add unnecessary dependencies; rely on arbitrary pixel offsets; shrink font sizes indiscriminately to fix overflow.

### Definition of done for v1
A user can: (1) edit one JSON file with a new career item, (2) validate it, (3) open multiple role-specific CV pages, (4) generate PDFs, (5) get visually consistent and ATS-readable documents, and (6) share a public URL without exposing private projects/repositories.
