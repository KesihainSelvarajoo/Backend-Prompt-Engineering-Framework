import supertest from 'supertest';
import { createServer } from '../../src/app';
import * as mats from '../../src/services/http/matsClient';
import * as ldap from '../../src/services/ldap/adClient';
import * as cache from '../../src/services/cache/hazelcastClient';

describe('POST /mdip/my/auth/v1/user/login', () => {
  let app: any;
  beforeAll(async () => {
    app = await createServer();
  });

  test('success path returns tokens', async () => {
    jest.spyOn(ldap, 'validateCredentialsAndFetch').mockResolvedValue({ dn: 'dn', groups: [] });
    jest.spyOn(mats, 'requestTokens').mockResolvedValue({ access_token: 'a', refresh_token: 'r' });
    jest.spyOn(cache, 'getUserSession').mockResolvedValue(null);
    jest.spyOn(cache, 'putSession').mockResolvedValue(undefined as any);
    jest.spyOn(cache, 'putUserSession').mockResolvedValue(undefined as any);

    await supertest(app)
      .post('/mdip/my/auth/v1/user/login')
      .set('Content-Type', 'application/json')
      .send({ username: 'u', password: 'p' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({ access_token: 'a', refresh_token: 'r' });
      });
  });

  test('cache-hit short-circuits', async () => {
    jest.spyOn(cache, 'getUserSession').mockResolvedValue({ tokens: { access_token: 'a', refresh_token: 'r' } });

    await supertest(app)
      .post('/mdip/my/auth/v1/user/login')
      .set('Content-Type', 'application/json')
      .send({ username: 'u', password: 'p' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual({ access_token: 'a', refresh_token: 'r' });
      });
  });
});

