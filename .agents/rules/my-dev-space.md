# My Dev Space workspace rule

@../../AGENTS.md

The referenced file is the canonical repository guide. Load only the focused
documents and skills it routes for the current task.

## Specialist Subagent Routing (Antigravity)

- **Guardrail (do not overuse):** Never invoke specialist subagents for **Tiny** mode, small bug fixes, routine CRUD, or minor UI tweaks. Only invoke a subagent if it is installed/available in the current session.
- **Large mode — Pre-implementation plan / ADR / spec review:** Before writing code on high-risk or architectural work, run `egm-design` (risks/scalability), `egm-zoom-out` (simplicity/YAGNI), and `egm-implementation-readiness` (unambiguous execution readiness) in parallel (or coordinate via `egm-synthesizer`), then synthesize findings before proceeding.
- **Docs & codebase alignment:** Use `egm-codebase-details` when auditing whether docs/specs match the real codebase, and `egm-bootstrap-orchestrator` when generating directory READMEs across a large tree.
- **Domain specialists (Normal or Large when directly relevant):**
  - AI SDK / agent architecture on Vercel → `ai-architect`
  - Vercel deployments, CI/CD, domains, env vars, rollbacks → `deployment-expert`
  - Core Web Vitals, caching, slow pages, bundle optimization → `performance-optimizer`
- **Human override:** Respect explicit user requests to invoke or skip any subagent.
