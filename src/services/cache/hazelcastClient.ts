import { Client, ClientConfig, IMap } from 'hazelcast-client';
import { getConfig } from '../../config/index.js';

let hzClient: Client | null = null;

export async function getHazelcastClient(): Promise<Client> {
  if (hzClient) return hzClient;
  const cfg = getConfig();
  const clientCfg: ClientConfig = {
    clusterName: cfg.hazelcast.clusterName || 'dev',
    network: { addresses: (cfg.hazelcast.addresses && cfg.hazelcast.addresses.length > 0) ? cfg.hazelcast.addresses : ['127.0.0.1:5701'] },
  } as any;
  hzClient = await Client.newHazelcastClient(clientCfg);
  return hzClient;
}

export async function putSession(jti: string, value: any, ttlSec?: number) {
  const client = await getHazelcastClient();
  const map = (await client.getMap('sessions')) as IMap<string, any>;
  await map.put(jti, value, ttlSec || getConfig().hazelcast.sessionTtlSec);
}

export async function getSession(jti: string): Promise<any | null> {
  const client = await getHazelcastClient();
  const map = (await client.getMap('sessions')) as IMap<string, any>;
  return map.get(jti);
}

export async function putUserSession(username: string, value: any, ttlSec?: number) {
  const client = await getHazelcastClient();
  const map = (await client.getMap('user_sessions')) as IMap<string, any>;
  await map.put(username, value, ttlSec || getConfig().hazelcast.sessionTtlSec);
}

export async function getUserSession(username: string): Promise<any | null> {
  const client = await getHazelcastClient();
  const map = (await client.getMap('user_sessions')) as IMap<string, any>;
  return map.get(username);
}

