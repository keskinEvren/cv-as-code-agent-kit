# Tasks

## Completed
- [x] Bootstrap Next.js app with Zod validation, privacy sanitization, and Playwright A4 PDF export.
- [x] Integrate `my-dev-space` Dev Harness (`AGENTS.md`, `harness.config.json`, `scripts/verify*`, `.agents/`, `.github/workflows/verify.yml`).
- [x] Synchronize canonical data in `data/resume.master.json` with current career facts.
- [x] Simplify architecture to **1 Master CV (`/cv/master`) + N Agent-Tailored Applications (`/tailor`)**.
- [x] Add Agent-First tailoring (`skills/job-tailor/SKILL.md`, `prompts/JOB_TAILOR_PROMPT.md`, `src/lib/tailor/`, `npm run tailor:pdf`).
- [x] Upgrade typography (`IBM Plex Sans`, horizontal contact strip, unified A4 print CSS) and add optional ATS-safe photo slot (`basics.photoUrl` / `showPhoto`).
- [x] Generalize codebase, tests, and docs into an owner-agnostic open-source template.

## Later
- [ ] Deploy public `/cv` showcase (optional).
- [ ] Add live preview screenshots to `README.md`.
