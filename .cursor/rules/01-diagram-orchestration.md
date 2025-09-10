Infer orchestration from the sequence diagram:

Participants → behavior:
- CACHE lifeline: “GET key” → cache.get(key); “PUT key ttl=…” → cache.put(key, value, ttl)
- HTTP lifeline: “GET/POST/PUT/PATCH/DELETE /path {timeout=.. retry=.. cb=..}” → outbound call with those policies
- EVENTS lifeline: “emit/publish topic {payload}” → event.emit(topic, payload)
- CRYPTO lifeline: “encrypt/decrypt keyRef=… alg=…”
- alt/opt/else → branching + short-circuit; obey onHit=return if indicated

Add structured logs and traceId propagation at each step. Controllers route shape MUST match openapi.json.
