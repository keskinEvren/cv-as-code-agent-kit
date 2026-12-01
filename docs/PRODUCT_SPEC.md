# Product Specification

## Product name

CV as Code Agent Kit

## Problem

Maintaining several CV versions manually causes:
- duplicated content,
- inconsistent dates and wording,
- layout breakage,
- unnecessary time spent reformatting,
- difficulty tailoring a CV to different roles,
- accidental disclosure of private work.

## Primary user

Any developer or product engineer who wants to maintain one canonical CV and let local AI coding agents tailor role-specific applications without hallucinating facts.

## Primary use cases

### UC-1 — Maintain one canonical career source
The user adds or updates career items once in `data/resume.master.json` (either directly or by passing their LinkedIn/PDF CV to their local agent).

### UC-2 — Share a clean public Master CV
The user shares `/cv` (`/cv/master`) and exports a 1–2 page ATS-safe A4 PDF (`npm run pdf`).

### UC-3 — Tailor an application for a specific job posting
The user pastes a job description to their local agent (`skills/job-tailor/SKILL.md`). The agent selects only existing canonical IDs into `applications/<company-role>/override.json`, writes a grounded Cover Letter and 3-sentence TR/EN LinkedIn DMs, and exports a verified 1-page A4 PDF (`npm run tailor:pdf -- --app <company-role>`).

### UC-4 — Preview, copy, and download in `/tailor`
The user opens `/tailor` to switch between generated applications, inspect the live A4 CV, copy the Cover Letter or LinkedIn DM, and download the A4 PDF.

### UC-5 — Describe private work safely
A project can appear as a generic project description even when its code/repository/client details are not public.

### UC-6 — Optional headshot per application
The user can set `basics.photoUrl` once in master data and hide it on photo-free applications (`"showPhoto": false`).

---

## Functional requirements

### FR-1 Canonical resume data
All career facts must live in `data/resume.master.json`.

### FR-2 Selection overrides (master & tailored)
`data/variants.json` and `applications/<slug>/override.json` can:
- select sections,
- select items,
- order items,
- select bullet IDs,
- choose summary/headline wording grounded in master facts,
- toggle optional photo visibility,
- hide private links.

### FR-3 Validation & zero-hallucination guardrail
Invalid or broken data must fail at build/test time:
- duplicate IDs,
- unknown selected work/project/skill/bullet ID,
- invalid date format or unsafe `photoUrl`,
- LinkedIn DM exceeding 3 sentences,
- private URL exposed in a public variant.

### FR-4 Web rendering
`/cv/master` and `/tailor` share a clean, responsive layout and semantic `<ResumeDocument />`.

### FR-5 Print rendering & PDF generation
Unified web/print CSS renders clean A4 PDFs with `IBM Plex Sans`, body text `>= 9.5pt`, and `npm run pdf` / `npm run tailor:pdf -- --app <slug>` verifying page counts and ATS text order via `pdfjs-dist`.

### FR-6 Privacy
Public outputs must never render:
- private repository URLs,
- internal-only notes,
- confidential client names when marked confidential.

### FR-7 Metadata
Web pages dynamically derive title and description from `resume.basics.name`, with `noindex` on `/tailor` and `/tailor/print`.

---

## Non-functional requirements

### NFR-1 Maintainability
A normal CV update requires editing only `data/resume.master.json`.

### NFR-2 Determinism
The same data + code produces the same A4 PDF layout.

### NFR-3 Performance & local-first simplicity
No database, no auth, no CMS, no cloud lock-in.

### NFR-4 Accessibility & ATS compatibility
Semantic headings, selectable text, plain-text contact details, and preserved reading order.
