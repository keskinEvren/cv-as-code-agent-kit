# Proportional delivery workflow

## Mode selection

Choose the highest applicable mode. The human may override it.

| Signal | Tiny | Normal | Large |
|---|---|---|---|
| Scope | One local concern | Several related changes | Cross-cutting/system-wide |
| Reversibility | Easy | Moderate | Hard or destructive |
| Risk | Low | Ordinary product risk | Security, money, auth, production data, migration |
| Artifacts | None by default | Spec + compact plan/tasks | Research + spec + options/ADR + risk docs |
| Review | Self-review | Independent review preferred | Independent/specialist review + human gate |

If uncertain between tiny and normal, choose normal. If a change affects trust
boundaries, authorization, payments, destructive schema operations, or a public
contract, choose large.

## Tiny

1. Confirm the intended local behavior.
2. Inspect the affected code and nearby conventions.
3. Make the smallest coherent change.
4. Run focused checks, then the applicable fast gates.
5. Review the diff and report evidence.

Do not create specs or ADRs unless the investigation exposes larger scope.

## Normal (default)

1. **Understand:** inspect current behavior, constraints, and related decisions.
2. **Specify:** create `specs/active/<change-id>/spec.md` with requirements,
   non-goals, acceptance examples, and unresolved material questions.
3. **Plan:** record affected areas, sequence, risk, and verification strategy.
4. **Tasks:** split work by dependency; identify independence, not merely quantity.
5. **Isolate:** use a feature branch or worktree when Git is available.
6. **Implement:** follow existing patterns; use TDD where it reduces risk.
7. **Verify:** run focused tests and `./scripts/verify`.
8. **Review:** self-review, then request an independent pass for substantial diffs.
9. **Converge:** compare request, spec, plan, tasks, diff, and test evidence. Fix the
   implementation or intentionally update the spec.
10. **Finish:** move the artifact to `specs/completed/` and prepare a PR.

## Large / architectural

Perform the normal workflow plus:

1. Research the current system and relevant primary sources.
2. Write product/engineering requirements and explicit non-goals.
3. Compare at least two viable architecture options when a real choice exists.
4. Record the selected hard-to-reverse decision in `docs/decisions/`.
5. Add a threat model for trust-boundary or security-sensitive changes.
6. Model task dependencies and parallelize only independent ownership areas.
7. Plan migration, rollback, observability, compatibility, and release evidence.
8. Run integration/E2E plus relevant security and performance checks.
9. Obtain independent review and explicit human approval before destructive or
   production-impacting actions.

## Evidence record

Completion reports and PRs state the exact command, result, and relevant scope.
“Tests pass” without a recent command result is not evidence. A stale run is not
evidence after code changes.
