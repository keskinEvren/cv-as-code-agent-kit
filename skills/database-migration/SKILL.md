---
name: database-migration
description: Use for schema changes, backfills, index changes, constraints, data migrations, and persistence compatibility.
---

# Database migration

Treat destructive or production-data changes as large mode.

1. Inspect schema, query paths, data volume/shape, deployment topology, and current
   migration conventions.
2. Plan expand → migrate/backfill → verify → contract when old and new versions may
   coexist. Preserve backward compatibility across the rollout window.
3. Analyze locks, transaction duration, index build behavior, defaults, nullability,
   constraints, N+1/query plans, failure recovery, retries, and idempotency.
4. Define rollback. If rollback is unsafe, define roll-forward recovery and obtain
   explicit human approval.
5. Test on representative data and verify forward/rollback or roll-forward paths.
6. Record counts/invariants before and after; monitor errors, latency, locks, and
   saturation during release.

Never run destructive production operations solely because a plan describes them.
