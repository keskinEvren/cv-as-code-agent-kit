# Contributing

Use `docs/workflow.md` to select a work mode. Normal and large changes should have
a focused branch/worktree and an active spec or executable plan. Keep pull
requests small enough to review and separate unrelated refactors.

Before opening a pull request:

```bash
./scripts/verify
```

Then inspect the full diff, compare it with the request/spec, and record exact
verification evidence in the pull request. New dependencies require a written
justification. New or changed architecture boundaries require an ADR.

Changes to vendored guidance must update `docs/upstream/sources.md` with the
source revision, adopted idea, local modifications, and reason.
