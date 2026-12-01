# Adding My Dev Space to an existing repository

1. Start from a clean branch and record the existing verification commands.
2. Run `harness.py init --target <repo>` without `--force`. The bootstrap copies a
   fixed allow-list, including Antigravity's `.agents` adapters, and skips every
   collision.
3. Review every added file before enabling CI.
4. Merge project-specific instructions into the generated `AGENTS.md`; keep
   existing architecture and safety constraints authoritative.
5. Replace sample config commands with executable argument arrays for the real
   lint, typecheck, test, build, E2E, security, and architecture checks. If the
   project uses Node.js/TypeScript, adopt `templates/workflows/verify-node.yml`
   as `.github/workflows/verify.yml` so CI installs Node dependencies before
   running gates.
6. Run `scripts/verify --profile fast`, then the full profile.
7. Add architecture/project context and only the skills that fit the repository.
8. Commit the integration separately from product changes.

## Updating an existing harness installation

To pull harness improvements (scripts, schemas, skills, Antigravity rules/hooks)
without touching project-owned files (`harness.config.json`, `AGENTS.md`,
`ARCHITECTURE.md`, `docs/project-context.md`, `specs/active/`, `specs/completed/`):

```bash
python scripts/harness.py sync --target ../existing-project --dry-run
python scripts/harness.py sync --target ../existing-project
```

Use `--force` with `init` only after diffing collisions and backing them up.
Bootstrap and `sync` do not modify Git history, install packages, or execute
target-project commands.
