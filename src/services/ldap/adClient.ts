// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import ldap from 'ldapjs';
import { getConfig } from '../../config/index.js';

export type LdapUser = { dn: string; groups: string[] };

export async function validateCredentialsAndFetch(username: string, password: string): Promise<LdapUser> {
  const cfg = getConfig();
  if (!cfg.ldap.url || !cfg.ldap.baseDn) throw new Error('LDAP not configured');
  const client = ldap.createClient({ url: cfg.ldap.url, timeout: cfg.ldap.timeoutMs, tlsOptions: { rejectUnauthorized: cfg.ldap.tlsRejectUnauthorized } });

  const userDn = `uid=${username},${cfg.ldap.baseDn}`;

  await new Promise<void>((resolve, reject) => {
    client.bind(userDn, password, (err: any) => (err ? reject(err) : resolve()));
  });

  const groups: string[] = [];
  await new Promise<void>((resolve, reject) => {
    const opts = { filter: `(uid=${username})`, scope: 'sub', attributes: ['memberOf'] } as any;
    client.search(cfg.ldap.baseDn!, opts, (err: any, res: any) => {
      if (err) return reject(err);
      res.on('searchEntry', (entry: any) => {
        const memberOf: string[] = entry.attributes?.find((a: any) => a.type === 'memberOf')?.vals || [];
        groups.push(...memberOf);
      });
      res.on('error', reject);
      res.on('end', () => resolve());
    });
  });

  client.unbind();
  return { dn: userDn, groups };
}

