STACK = <NestJS 10 (Node 20) | Spring Boot 3.3 | .NET 8 | Auto-detect for existing>
OPERATION = POST /mdip/my/auth/v1/user/login
OPENAPI = /ai-context/openapi.json
UML = /ai-context/diagrams/edip-auth.puml

Goal:
- Implement OPERATION per OPENAPI (shapes) + UML (orchestration).
- Existing repo: print Project Context and adhere to it (04-project-context.md).
- New repo: print Standards Proposal and WAIT (05-new-project-standards.md).
- If any change is needed (library/structure), STOP and print Change Proposal (06-change-governance.md).
Deliverables:
- Implementation Plan
- Assumptions & Defaults Used
- Code Changes (diff-style with file paths)
- Tests (unit+e2e) covering success, cache-hit, 5xx→retry/CB, crypto error
- Config Surface table
- Change Log & Rationale (if changes)
- Spec Patch Proposal (ONLY if OPENAPI lacks required fields/codes)
Constraints:
- Do NOT add response codes not present in OPENAPI.
- Use default policies from 02-defaults.md where UML omits specifics.
