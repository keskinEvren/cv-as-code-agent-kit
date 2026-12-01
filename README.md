# CV as Code Agent Kit

A local-first, open-source CV-as-Code template: keep **one canonical Master CV** (`data/resume.master.json`) and let your local AI coding agent (Antigravity, Codex, Claude Code, Gemini CLI) generate **zero-hallucination, 1-page ATS-safe A4 CVs, Cover Letters, and 3-sentence LinkedIn DMs** for every job posting.

> Enter facts once. Tailor every application without hallucinating.

## How it works

Instead of maintaining Word/Canva templates or multiple static CV forks:
- **1 Canonical Source (`data/resume.master.json`):** store all roles, projects, skills, education, and visibility rules (`public` / `private` / `confidential`) in one validated JSON file.
- **1 Master CV (`/cv`):** clean public web CV and `1–2` page A4 PDF (`npm run pdf`).
- **N Tailored Applications (`/tailor`):** paste any job description to your local agent (`skills/job-tailor/SKILL.md`) -> get a tailored `applications/<company-role>/` bundle (1-page A4 PDF, Cover Letter, TR/EN LinkedIn DM) validated strictly against canonical IDs.

## Use this template in 2 minutes

1. **Install dependencies & Playwright Chromium:**
   ```bash
   npm install
   npx playwright install chromium
   ```
2. **Import your own career data (kept private & gitignored):**
   Give your LinkedIn profile text or existing PDF CV to your local AI agent using `prompts/CV_UPDATE_PROMPT.md` so it writes your facts into gitignored `data/resume.local.json` + `data/variants.local.json` (and optionally saves a headshot to `public/avatar.jpg` as `basics.photoUrl`). When `data/*.local.json` files are absent, the app falls back to the anonymous `data/resume.master.json` example.
3. **Run locally & tailor applications:**
   ```bash
   npm run dev
   ```
   - Open `/cv` for your **Master CV** (`npm run pdf` exports `<Name>-Master-CV.pdf` to `dist/`).
   - Paste a job posting to your agent (`skills/job-tailor/SKILL.md`) to generate `applications/<company-role>/`, then view, copy, or download everything at `/tailor`.

Personal application folders under `applications/` are gitignored by default (only `applications/example-fullstack/` is tracked as a public example).

## Commands

```bash
npm run validate      # Zod schema & ID/reference checks
npm run lint          # ESLint (--max-warnings=0)
npm run typecheck     # TypeScript strict check
npm test              # Vitest suite (schema, privacy, tailor, ATS smoke)
npm run build         # Production Next.js build
npm run pdf           # Export Master CV A4 PDF to dist/
npm run pdf:check     # Re-verify ATS extraction & page budget
npm run tailor:pdf -- --app example-fullstack
```

Or run the full deterministic harness gate suite at once:

```bash
./scripts/verify        # macOS / Linux
./scripts/verify.ps1    # Windows
```

## Architecture & Repository Map

```text
data/resume.master.json + data/variants.json
  -> Zod validation & pre-render privacy sanitization
  -> /cv/master (Master CV) or /tailor (applications/<slug>/override.json)
  -> Semantic <ResumeDocument /> + IBM Plex Sans + unified A4 print CSS
  -> Playwright PDF + pdfjs-dist ATS smoke verification
```

- `AGENTS.md` & `docs/project-context.md` — agent rules, work modes, and CV-as-Code non-negotiables
- `skills/job-tailor/SKILL.md` & `prompts/JOB_TAILOR_PROMPT.md` — zero-hallucination job-tailoring workflow
- `prompts/CV_UPDATE_PROMPT.md` — workflow for importing/updating `data/resume.master.json`
- `src/lib/resume/` & `src/lib/tailor/` — Zod schemas, resolvers, privacy filters, and disk storage
- `scripts/` — cross-platform harness runner, PDF exporter, and `pdfjs-dist` ATS checker

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS · Zod · Vitest · Playwright · `pdfjs-dist` · `IBM Plex Sans`
