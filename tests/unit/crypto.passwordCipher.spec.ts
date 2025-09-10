import { decryptIfNeeded } from '../../src/services/crypto/passwordCipher';
import { reloadConfig } from '../../src/config';

describe('passwordCipher', () => {
  const originalEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...originalEnv };
    reloadConfig();
  });

  test('returns plaintext when decryption disabled', () => {
    process.env.DECRYPT_INCOMING_PASSWORD = 'false';
    const res = decryptIfNeeded('plain');
    expect(res).toBe('plain');
  });

  test('throws on invalid format when enabled', () => {
    process.env.DECRYPT_INCOMING_PASSWORD = 'true';
    process.env.CRYPTO_KEY_B64 = Buffer.alloc(32).toString('base64');
    expect(() => decryptIfNeeded('not:base64')).toThrow();
  });
});

