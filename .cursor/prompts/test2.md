STACK = <your stack, or Auto-detect>
OPENAPI = /ai-context/openapi.json

Task:
For every (method, path) in OPENAPI under /mdip/my/auth/v1/**:
- Generate routes/controllers/services/tests following rules 00–06.
- If a matching UML sequence exists in /ai-context/diagrams/*.puml, use it for orchestration; else create minimal stubs that satisfy the OpenAPI contracts and defaults.
- Register ALL routes in the router.
Deliverables: Implementation Plan, Assumptions & Defaults Used, Code Changes, Tests, Config Surface, (if changes) Change Log & Rationale, (if mismatches) Spec Patch Proposal.
