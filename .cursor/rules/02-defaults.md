When the UML does NOT specify, apply defaults and list them:

- http.timeoutMs = 5000
- http.retry = { attempts: 2, backoffMs: 200, jitterMs: 200 }
- circuitBreaker = on for outbound HTTP calls
- cache.ttlSec = 900 (if PUT without ttl)
- contentType = application/json
- crypto.algorithm = AES-256-GCM (if unspecified)
- security: follow openapi.json securitySchemes (e.g., JWT) if present; otherwise none
- response codes: implement ONLY those in openapi.json

You MUST output an “Assumptions & Defaults Used” section listing every default applied and where.
