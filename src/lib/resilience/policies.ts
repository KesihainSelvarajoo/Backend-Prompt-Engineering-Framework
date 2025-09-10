import { getConfig } from '../../config/index.js';

export type ResiliencePolicies = {
  attempts: number;
  backoffMs: number;
  jitterMs: number;
};

export function buildResiliencePolicies(): ResiliencePolicies {
  const cfg = getConfig();
  return {
    attempts: cfg.http.retry.attempts + 1,
    backoffMs: cfg.http.retry.backoffMs,
    jitterMs: cfg.http.retry.jitterMs,
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function applyPolicies<T>(fn: () => Promise<T>, policies: ResiliencePolicies): Promise<T> {
  let lastErr: any;
  for (let attempt = 1; attempt <= policies.attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === policies.attempts) break;
      const base = policies.backoffMs * Math.pow(2, attempt - 1);
      const jitter = Math.floor(Math.random() * policies.jitterMs);
      await sleep(base + jitter);
    }
  }
  throw lastErr;
}

