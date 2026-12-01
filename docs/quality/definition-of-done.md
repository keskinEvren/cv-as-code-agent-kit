# Definition of Done

A change is complete when every applicable item below is supported by fresh
evidence:

- The request and acceptance criteria are satisfied; non-goals remain excluded.
- Implementation is coherent and preserves unrelated behavior.
- Tests were added or updated where they improve confidence.
- Configured format, lint, typecheck, test, build, security, and architecture
  gates pass.
- Failures and warnings are understood; none are hidden or silently disabled.
- The complete diff was reviewed for correctness, regression, maintainability,
  complexity, security, performance, and accidental changes.
- Documentation and architecture records match the implementation.
- Request, spec, plan, tasks, diff, and evidence converge.
- New dependencies and compatibility changes are justified.
- UI changes include relevant viewport, state, keyboard, and browser evidence.
- Database changes include forward/rollback, constraint, index, lock, backfill,
  and compatibility evidence as applicable.

If an item is not applicable, say why when it would otherwise be expected. If a
required check cannot run, report the limitation and do not claim full completion.
