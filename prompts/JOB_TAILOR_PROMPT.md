# Job Tailoring & Cover Letter Workflow (Agent-Native)

Use this prompt when adapting the candidate's CV to a specific job description without inventing facts.

---

Tailor the CV in `data/resume.master.json` for the job description I provide below.

## Hard rules (Zero Hallucination)

1. Read `AGENTS.md`, `data/resume.master.json`, and `data/variants.json` first.
2. NEVER invent employers, dates, titles, technologies, metrics, or links absent from `data/resume.master.json`.
3. Choose a kebab-case slug `<company-role>` and create `applications/<company-role>/`:
   - `job.md` — exact pasted job description
   - `override.json` — valid `ApplicationOverride` JSON (validated against `src/lib/tailor/schema.ts` and `validateApplicationOverride`)
   - `cover-letter.md` — tailored cover letter in the requested language (`tr` or `en`), grounded only in selected canonical items
   - `linkedin-dm.md` — 3-sentence max LinkedIn DM in **both** Turkish and English
4. Only reference existing canonical IDs from `data/resume.master.json` in `skillGroupIds`, `work`, and `projects`.
5. Keep CV selection focused so the exported A4 PDF fits on **1 page** without shrinking body font below `9.5pt`.
6. Respect visibility/privacy rules: never expose private repository URLs or `internalNotes`.
7. Export and verify the A4 PDF by running:
   ```bash
   npm run tailor:pdf -- --app <company-role>
   ```
8. Report the generated files, selected IDs, PDF page count, and ATS verification result.

## Target language & job description

- Language: `en` (or `tr`)
- Base variant: `master`

PASTE JOB DESCRIPTION HERE
