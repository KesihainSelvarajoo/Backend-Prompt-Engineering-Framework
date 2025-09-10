import { Request, Response, NextFunction } from 'express';
import { decryptIfNeeded } from '../services/crypto/passwordCipher.js';
import { validateCredentialsAndFetch } from '../services/ldap/adClient.js';
import { requestTokens } from '../services/http/matsClient.js';
import { getSession, putSession, getUserSession, putUserSession } from '../services/cache/hazelcastClient.js';

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = req.body || {};
    if (!password) throw new Error('password is required');

    // Step 1: decrypt password if configured
    const clearPassword = decryptIfNeeded(password);

    // Step 2a: Cache-hit by username short-circuit
    const cachedByUser = await getUserSession(username);
    if (cachedByUser?.tokens?.access_token && cachedByUser?.tokens?.refresh_token) {
      return res.status(200).json({ access_token: cachedByUser.tokens.access_token, refresh_token: cachedByUser.tokens.refresh_token });
    }

    // Step 2b: Validate credentials with AD and fetch groups
    const ldapUser = await validateCredentialsAndFetch(username, clearPassword);

    // Step 3: Check existing session cache by JTI? We generate after token; here we can skip and rely after tokens
    // Step 4: Request tokens from MATS
    const tokens = await requestTokens(username);

    // Step 5: Create session using token as key surrogate (not exposing JTI, so use access_token as key)
    await putSession(tokens.access_token, { username, dn: ldapUser.dn, groups: ldapUser.groups, tokens });
    await putUserSession(username, { tokens });

    // Step 6: Return access_token and refresh_token per OpenAPI
    res.status(200).json({ access_token: tokens.access_token, refresh_token: tokens.refresh_token });
  } catch (err) {
    next(err);
  }
}

