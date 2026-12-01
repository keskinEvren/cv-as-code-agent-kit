---
name: systematic-debugging
description: Use for bugs, failing tests, unexpected behavior, regressions, or incidents; requires evidence before changes.
---

# Systematic debugging

Do not use the guess → edit → run loop.

1. **Reproduce:** capture the smallest reliable reproduction, expected/actual
   result, environment, and last known good state.
2. **Collect evidence:** inspect errors, logs, inputs, state transitions, recent
   changes, and the nearest passing/failing boundary. Do not edit yet.
3. **Locate the cause:** trace bad data or control flow backward. Distinguish root
   cause from downstream symptoms.
4. **Form one falsifiable hypothesis:** state what evidence would confirm or reject
   it. Run the cheapest discriminating experiment.
5. **Fix minimally:** change the root cause without broad cleanup.
6. **Prevent regression:** add a test that fails before the fix and passes after,
   when automation is practical.
7. **Verify:** rerun reproduction, focused tests, and affected full gates. Inspect
   the diff for diagnostic debris and accidental behavior changes.

If the issue cannot be reproduced, report what was tested and what evidence is
missing; do not claim it is fixed.
