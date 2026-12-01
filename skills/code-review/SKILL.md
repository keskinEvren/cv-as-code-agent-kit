---
name: code-review
description: Use for self-review and independent review of substantial diffs before completion or merge.
---

# Code review

Review the request/spec, plan, complete diff, and verification evidence. Do not
regenerate the implementation.

Prioritize correctness, regressions, edge cases, security, data integrity,
compatibility, maintainability, performance, architecture boundaries, and spec
compliance. Trace important paths rather than reviewing style in isolation.

Classify actionable findings:

- BLOCKER: unsafe to ship or destroys/compromises critical data/security.
- HIGH: likely production failure or major requirement gap.
- MEDIUM: real defect or material maintainability/operability risk.
- LOW: limited risk with a concrete improvement.
- NIT: optional polish; never require it without material value.

Each finding includes a precise location, triggering scenario, impact, evidence,
and the smallest reasonable correction. If no findings exist, say so and list
residual risks or testing gaps. Verify proposed fixes; do not accept feedback
merely because it sounds authoritative.
