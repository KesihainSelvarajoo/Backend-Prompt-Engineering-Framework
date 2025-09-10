import nock from 'nock';
import { requestTokens } from '../../src/services/http/matsClient';

describe('matsClient resilience', () => {
  const env = { ...process.env };
  beforeEach(() => {
    jest.resetModules();
    process.env.MATS_URL = 'https://mats.example.com';
    process.env.MATS_CLIENT_ID = 'id';
    process.env.MATS_CLIENT_SECRET = 'secret';
  });
  afterEach(() => {
    process.env = { ...env };
    nock.cleanAll();
  });

  test('retries on 5xx and eventually succeeds', async () => {
    const scope = nock('https://mats.example.com')
      .post('/token')
      .reply(500, {})
      .post('/token')
      .reply(200, { access_token: 'a', refresh_token: 'r' });

    const res = await requestTokens('user');
    expect(res).toEqual({ access_token: 'a', refresh_token: 'r' });
    expect(scope.isDone()).toBe(true);
  });
});

