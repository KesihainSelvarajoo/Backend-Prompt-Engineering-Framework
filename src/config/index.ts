export type AppConfig = {
  port: number;
  logLevel: string;
  openapiSpecPath: string;
  http: {
    timeoutMs: number;
    retry: { attempts: number; backoffMs: number; jitterMs: number };
    circuitBreakerEnabled: boolean;
    cb: { failureRateThreshold: number; windowMs: number; halfOpenAfterMs: number };
  };
  hazelcast: {
    clusterName?: string;
    addresses?: string[];
    sessionTtlSec: number;
  };
  ldap: {
    url?: string;
    baseDn?: string;
    timeoutMs: number;
    tlsRejectUnauthorized: boolean;
  };
  mats: {
    url?: string;
    clientId?: string;
    clientSecret?: string;
    scope: string;
  };
  crypto: {
    algorithm: 'AES-256-CBC' | string;
    keyB64?: string;
    ivLength: number;
    decryptIncomingPassword: boolean;
  };
};

let cached: AppConfig | null = null;

export function reloadConfig(): void {
  cached = null;
}

export function getConfig(): AppConfig {
  if (cached) return cached;
  const port = Number(process.env.PORT || 3001);
  const logLevel = process.env.LOG_LEVEL || 'info';
  const openapiSpecPath = process.env.OPENAPI_SPEC_PATH || 'ai-context/openapi.json';

  const http = {
    timeoutMs: Number(process.env.HTTP_TIMEOUT_MS || 5000),
    retry: {
      attempts: Number(process.env.HTTP_RETRY_ATTEMPTS || 2),
      backoffMs: Number(process.env.HTTP_RETRY_BACKOFF_MS || 200),
      jitterMs: Number(process.env.HTTP_RETRY_JITTER_MS || 200),
    },
    circuitBreakerEnabled: process.env.CB_ENABLED !== 'false',
    cb: {
      failureRateThreshold: Number(process.env.CB_FAILURE_RATE_THRESHOLD || 0.5),
      windowMs: Number(process.env.CB_WINDOW_MS || 10000),
      halfOpenAfterMs: Number(process.env.CB_HALF_OPEN_AFTER_MS || 5000),
    },
  } as const;

  const hazelcast = {
    clusterName: process.env.HZ_CLUSTER_NAME,
    addresses: process.env.HZ_ADDRESSES?.split(',').map((s) => s.trim()),
    sessionTtlSec: Number(process.env.SESSION_TTL_SEC || 900),
  } as const;

  const ldap = {
    url: process.env.LDAP_URL,
    baseDn: process.env.LDAP_BASE_DN,
    timeoutMs: Number(process.env.LDAP_TIMEOUT_MS || 5000),
    tlsRejectUnauthorized: (process.env.LDAP_TLS_REJECT_UNAUTHORIZED || 'true') !== 'false',
  } as const;

  const mats = {
    url: process.env.MATS_URL,
    clientId: process.env.MATS_CLIENT_ID,
    clientSecret: process.env.MATS_CLIENT_SECRET,
    scope: process.env.MATS_SCOPE || 'openid profile',
  } as const;

  const crypto = {
    algorithm: (process.env.CRYPTO_ALGO || 'AES-256-CBC') as any,
    keyB64: process.env.CRYPTO_KEY_B64,
    ivLength: Number(process.env.CRYPTO_IV_LENGTH || 16),
    decryptIncomingPassword: (process.env.DECRYPT_INCOMING_PASSWORD || 'false') === 'true',
  } as const;

  cached = { port, logLevel, openapiSpecPath, http, hazelcast, ldap, mats, crypto };
  return cached;
}

