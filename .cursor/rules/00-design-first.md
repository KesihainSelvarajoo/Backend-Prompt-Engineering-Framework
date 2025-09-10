You MUST implement only what exists in /ai-context/openapi.json (paths, params, bodies, responses).
Use /ai-context/diagrams/*.puml (or .mmd) to derive orchestration (cache, http calls, events, crypto).
If openapi.json and UML conflict: prefer openapi for HTTP shapes, UML for orchestration.
If a mismatch blocks coding, STOP and output a “Spec Patch Proposal” section (YAML/JSON fragment) and no code.
Do NOT add response codes or schema fields not present in openapi.json.
