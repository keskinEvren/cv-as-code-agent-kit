---
name: verification-before-completion
description: Use immediately before claiming work is fixed, working, complete, finished, resolved, ready, or passing.
---

# Verification before completion

1. Identify the exact command or runtime observation that proves each completion
   claim. Build success does not prove UI behavior; unit tests do not prove an E2E
   path.
2. Run focused checks, then `./scripts/verify` (or `scripts/verify.ps1`) from the
   current state. Do not reuse results from before the latest code change.
3. Read the full output and exit status. Treat skipped required tools, unexplained
   warnings, flaky retries, and partial suites as limitations.
4. Inspect the final diff and working tree for accidental files, secrets,
   diagnostic code, disabled checks, and unrequested changes.
5. Reconcile request, spec, plan, tasks, diff, and evidence.
6. Report exact commands/results and any remaining limitation.

If verification fails or cannot run, state that plainly and do not use completion
language. Never change or remove a check merely to make the report green.
