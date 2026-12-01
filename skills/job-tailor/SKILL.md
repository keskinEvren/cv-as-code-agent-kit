---
name: job-tailor
description: Use when the user pastes a job description or asks to tailor their CV, cover letter, or LinkedIn DM for a specific role.
---

# Job Tailoring & Cover Letter Workflow

Produce a zero-hallucination, ATS-safe, 1-page A4 tailored application package using the local agent directly.

## Procedure

1. **Read canonical sources first:**
   - `data/resume.local.json` & `data/variants.local.json` (when present, otherwise `data/resume.master.json` & `data/variants.json`)
   - `src/lib/tailor/schema.ts`

2. **Choose slug and language:**
   - Derive a clean lowercase kebab-case slug `<company-role>` (e.g., `acme-fullstack`).
   - Match the job posting language (`tr` or `en`) for `summaryOverride` and `coverLetter`, unless the user specifies otherwise.

3. **Create `applications/<company-role>/` with 4 files:**
   - `job.md`: the exact pasted job description.
   - `override.json`: valid `ApplicationOverride` JSON (`schemaVersion: 1`, `slug`, `company`, `role`, `language`, `baseVariantId: "master"`, `headlineOverride?`, `summaryOverride`, `sections?`, `skillGroupIds?`, `work`, `projects`, `coverLetter`, `linkedinDm`).
     - **Zero-hallucination rule:** ONLY reference existing IDs from `data/resume.master.json`. Never invent employers, dates, titles, metrics, tools, or links.
     - **Privacy rule:** Respect `public`/`private`/`confidential` visibility and never expose private repository URLs or `internalNotes`.
     - **Photo rule:** If `basics.photoUrl` is set in master data, keep it by default or set `"showPhoto": false` in `override.json` for US/UK or photo-free roles.
     - **LinkedIn DM rule:** Keep both `linkedinDm.tr` and `linkedinDm.en` at most 3 sentences each.
   - `cover-letter.md`: formatted cover letter matching `override.json`.
   - `linkedin-dm.md`: formatted TR and EN LinkedIn DMs matching `override.json`.

4. **Generate and verify the 1-page A4 PDF:**
   ```bash
   npm run tailor:pdf -- --app <company-role>
   ```
   - If the PDF overflows onto page 2, trim less-relevant bullets or items in `override.json` (never shrink body font below `9.5pt`) and re-run `npm run tailor:pdf -- --app <company-role>` until it passes on 1 page.

5. **Report back concisely:**
   - Generated file paths (`applications/<company-role>/<company-role>-cv.pdf`, `override.json`, `cover-letter.md`, `linkedin-dm.md`)
   - Preview URL (`/tailor?app=<company-role>`)
   - Ready-to-send TR and EN LinkedIn DM text.
