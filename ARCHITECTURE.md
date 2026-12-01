# Architecture

## Purpose

My Dev Space supplies a small control plane for AI-assisted development. It owns
workflow guidance and verification orchestration, not the product architecture
of projects initialized from it.

## Sources of truth

Dependency direction is one-way:

```text
vendor adapters -> AGENTS.md -> focused docs/skills -> project source
                                      |
                                      v
                            harness.config.json
                                      |
                                      v
                           scripts/harness.py -> tools
```

- `AGENTS.md` routes context and holds global invariants.
- `docs/`, `specs/`, and `skills/` hold detailed, durable guidance.
- `harness.config.json` declares commands; it contains no executable shell text.
- `scripts/harness.py` validates structure and runs configured command arrays.
- Adapter files may link to canonical content but must not fork its rules.
  Antigravity's `.agents/rules` and `.agents/skills` entries are versioned shims;
  structural validation enforces a one-to-one mapping back to canonical files.

## Lifecycle

A normal change creates one directory under `specs/active/<change-id>/` containing
the smallest useful combination of spec, plan, and tasks. On completion it moves
to `specs/completed/`. Large work may add an ADR, threat model, or executable plan.
Tiny work normally creates no artifact.

## Boundaries

The harness runner may:

- read the JSON configuration and repository files;
- invoke explicit argument arrays as child processes;
- copy a fixed allow-list of harness files during initialization;
- create missing project-context files.

It must not evaluate config as a shell program, download dependencies, modify Git
history, push, merge, deploy, or overwrite target files without an explicit force
flag. GitHub workflows detect upstream versions but never merge upstream code.

## Extension points

Projects extend verification by adding command objects to
`harness.config.json`. Project-specific architecture rules should be executable
tools (lint/import-boundary checks) and registered as an `architecture` gate.
New skills are appropriate only for recurring procedures with distinct triggers.

## Prohibited coupling

- Product code must not import or depend on harness Python code.
- Canonical policy must not live only in `.claude/`, `.codex/`, `.gemini/`,
  `.agents/`, `.cursor/`, or another vendor directory.
- Verification commands must not depend on an agent interpreting prose.
- Upstream update detection must not mutate local skills or policy.

## Product architecture

This file defines the harness control plane. For the **CV as Code** application architecture (static-first Next.js 16 + React 19 + TypeScript, Zod validation of `data/resume.master.json` and `data/variants.json`, pre-render privacy sanitization, shared web/print view model, and Playwright A4 PDF export), see:

- `docs/ARCHITECTURE.md` — rendering flow, folder layout, and Playwright A4 PDF strategy
- `docs/DATA_MODEL.md` — canonical JSON schemas, stable IDs, visibility levels, and variant resolution
- `docs/project-context.md` — runtime versions, configured gates, and CV content rules
