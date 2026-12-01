---
name: feature-development
description: Use for normal product features that need a specification, plan, implementation, verification, review, and convergence.
---

# Feature development

1. Inspect current behavior, nearby patterns, architecture, and relevant decisions.
2. Classify the work using `docs/workflow.md`; default to normal.
3. Write a compact spec with requirements, acceptance examples, non-goals, risks,
   and only material open decisions. Obtain a human answer when a decision changes
   scope, security, data safety, or a hard-to-reverse boundary.
4. Plan affected paths, dependency order, migration/rollback, and exact checks.
5. Use a focused branch/worktree when Git is available.
6. Implement the smallest coherent slice. Preserve unrelated behavior and avoid
   speculative abstractions or unrelated refactors.
7. Add tests at the most useful boundary. Use the TDD skill when uncertainty or
   regression risk makes a failing test valuable.
8. Run focused checks and the configured verification profile.
9. Review the whole diff, then obtain a fresh review for substantial changes.
10. Compare request, spec, plan, tasks, diff, and evidence. Fix divergence or
    intentionally update the durable artifact before completion.
