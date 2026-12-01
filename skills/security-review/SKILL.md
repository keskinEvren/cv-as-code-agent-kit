---
name: security-review
description: Use selectively for authentication, authorization, secrets, untrusted input, public exposure, dependencies, and other trust-boundary changes.
---

# Security review

1. Identify assets, actors, entry points, trust boundaries, data sensitivity, and
   attacker-controlled inputs.
2. Trace authentication and authorization independently. Verify deny-by-default,
   ownership/tenant boundaries, privilege transitions, and server-side enforcement.
3. Check validation, injection, output encoding, request forgery, path handling,
   secret exposure, logging, rate limits, replay/idempotency, dependency risk, and
   failure behavior as relevant.
4. For large changes, write a compact threat model with abuse cases, mitigations,
   residual risk, and verification.
5. Use deterministic scanners/tests where available, then inspect what they cannot
   prove.
6. Require human approval for consequential tradeoffs, public exposure, credential
   handling, or accepted high residual risk.

Do not paste secrets or sensitive production data into review artifacts.
