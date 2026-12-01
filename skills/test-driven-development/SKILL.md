---
name: test-driven-development
description: Use when behavior is testable and a failing test will reduce design or regression risk; skip for mechanical or non-behavioral edits.
---

# Test-driven development

Use RED → GREEN → REFACTOR for observable behavior, bug fixes, parsing, business
rules, APIs, and risky edge cases. Do not force TDD for prose, generated artifacts,
mechanical configuration, or experiments intended to be discarded.

1. Choose the lowest stable public boundary that proves the requirement.
2. Write one focused test and run it. Confirm it fails for the expected reason;
   syntax/setup failure is not RED.
3. Implement the smallest behavior that makes it pass.
4. Run the test and nearby suite. Confirm GREEN with fresh output.
5. Refactor only while tests remain green; avoid test-only production hooks.
6. Cover meaningful boundary/error cases, not implementation trivia.

Prefer deterministic tests. Use fakes at external boundaries, not mocks of every
internal call. A test that never demonstrated failure provides weaker evidence.
