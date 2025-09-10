Output must include:

0) Project Context (existing repos): detected language/runtime, frameworks, key libs, folder layout, build/CI. Confirm adherence.
1) Implementation Plan: steps mapped from UML (cache/http/event/crypto/branches)
2) Assumptions & Defaults Used: explicit list with values and locations
3) Code Changes: fenced blocks per file (paths included; diff-style if editing)
4) Tests: unit + e2e. Cover success, cache-hit short-circuit, downstream 5xx with retry/CB, crypto error; assert response schemas per openapi.json
5) Config Surface: table of timeouts/retries/keys/topics with ENV names + defaults
6) Change Log & Rationale: enumerate any new deps/structures introduced (if approved) with file paths
7) Spec Patch Proposal: ONLY if openapi.json lacks fields/codes required by the UML; show minimal patch + rationale
