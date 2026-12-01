# CV Update Prompt Template

Use this prompt whenever new experience/project information needs to be added.

---

Update the CV-as-code repository with the information I provide below.

## Rules

1. Read `AGENTS.md` first.
2. When maintaining a personal fork/clone without modifying the tracked template example, write updates to gitignored `data/resume.local.json` and `data/variants.local.json` (copying from `data/resume.master.json` and `data/variants.json` if not yet created). Otherwise update `data/resume.master.json`.
3. Do not invent missing dates, technologies, metrics or achievements.
4. If something is ambiguous, add it to a TODO instead of guessing.
5. Preserve stable IDs for existing records.
6. Create stable kebab-case IDs for new records.
7. Update role variants only when the new item is relevant.
8. Do not duplicate factual text in `variants.json`.
9. Respect visibility/privacy fields.
10. If the user provides a headshot image, save it under `public/avatar.<ext>` (for example `public/avatar.jpg`) and set `basics.photoUrl` to `"/avatar.<ext>"`.
11. Run schema validation, tests, typecheck and PDF checks afterward.
12. Tell me exactly what changed.

## New information

PASTE NEW EXPERIENCE / PROJECT / CERTIFICATION / SKILL HERE
