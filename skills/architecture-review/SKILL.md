---
name: architecture-review
description: Use when a change creates, removes, or crosses component boundaries, introduces infrastructure, or risks architectural drift.
---

# Architecture review

Read `ARCHITECTURE.md`, relevant ADRs, and the actual dependency graph. Identify
changed ownership, dependency direction, data flow, contracts, failure domains,
and operational responsibility.

Prefer existing boundaries and the smallest design that satisfies current needs.
Reject speculative layers, cycles, duplicated sources of truth, hidden coupling,
and abstractions with only one hypothetical consumer. If a hard-to-reverse choice
is real, compare viable options and write an ADR.

Turn important rules into deterministic lint/import-boundary/contract checks when
practical, then register them in `harness.config.json`. Update architecture docs
to describe the resulting system, not the aspiration.
