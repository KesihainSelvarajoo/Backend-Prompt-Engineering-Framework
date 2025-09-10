import axios from 'axios';
import { getConfig } from '../../config/index.js';
import { buildResiliencePolicies, applyPolicies } from '../../lib/resilience/policies.js';

export type TokenResponse = { access_token: string; refresh_token: string };

export async function requestTokens(username: string): Promise<TokenResponse> {
  const cfg = getConfig();
  if (!cfg.mats.url || !cfg.mats.clientId || !cfg.mats.clientSecret) throw new Error('MATS not configured');
  const client = axios.create({ baseURL: cfg.mats.url, timeout: cfg.http.timeoutMs, headers: { 'Content-Type': 'application/json' } });

  const policies = buildResiliencePolicies();
  return applyPolicies(async () => {
    const res = await client.post('/token', {
      client_id: cfg.mats.clientId,
      client_secret: cfg.mats.clientSecret,
      username,
      scope: cfg.mats.scope,
    });
    return res.data as TokenResponse;
  }, policies);
}

