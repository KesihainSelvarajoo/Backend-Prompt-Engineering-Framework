import crypto from 'crypto';
import { getConfig } from '../../config/index.js';

export function decryptIfNeeded(encryptedOrPlaintext: string): string {
  const cfg = getConfig();
  if (!cfg.crypto.decryptIncomingPassword) return encryptedOrPlaintext;
  const keyB64 = cfg.crypto.keyB64;
  if (!keyB64) throw new Error('Missing CRYPTO_KEY_B64');
  const key = Buffer.from(keyB64, 'base64');
  if (key.length !== 32) throw new Error('CRYPTO_KEY_B64 must be 32 bytes base64');

  // Expect input as base64(iv:ciphertext) or hex? We accept format iv:ciphertext base64.
  if (!encryptedOrPlaintext.includes(':')) {
    throw new Error('Invalid encrypted payload format');
  }
  const parts = encryptedOrPlaintext.split(':');
  const ivB64 = parts[0];
  const dataB64 = parts[1];
  if (!/^[A-Za-z0-9+/=]+$/.test(ivB64) || !/^[A-Za-z0-9+/=]+$/.test(dataB64)) {
    throw new Error('Invalid encrypted payload base64');
  }
  const iv = Buffer.from(ivB64, 'base64');
  const data = Buffer.from(dataB64, 'base64');

  const decipher = crypto.createDecipheriv(cfg.crypto.algorithm, key, iv);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return decrypted.toString('utf8');
}

