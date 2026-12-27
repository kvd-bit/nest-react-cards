import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { type IApp, registerUser, startApp } from './utils.js';

let app: IApp;

beforeAll(async () => {
  app = await startApp();
});
afterAll(() => app.close());

const post = (path: string, body: object) =>
  request(app.getHttpServer()).post(`/api/auth/${path}`).send(body);

it('registers a user with the "user" role and starts a session', async () => {
  const { agent, login } = await registerUser(app);
  const { body } = await agent.get('/api/auth/me').expect(200);

  expect(body).toEqual({ id: expect.any(String), login, role: 'user' });
});

it('ignores a role sent on registration', async () => {
  const { body } = await post('register', { login: 'sneaky', password: 'password-1', role: 'admin' });

  expect(body.role).toBe('user');
});

it('sets an httpOnly cookie and never returns the password hash', async () => {
  const response = await post('login', { login: ' USER ', password: 'user12345' }).expect(200);

  expect(response.headers['set-cookie'][0]).toMatch(/^session=.+HttpOnly; SameSite=Lax/);
  expect(response.body).toEqual({ id: expect.any(String), login: 'user', role: 'user' });
});

it.each([
  [ 'wrong password', 'login', { login: 'user', password: 'wrong-password' }, 401 ],
  [ 'unknown login', 'login', { login: 'nobody', password: 'user12345' }, 401 ],
  [ 'query object instead of a login', 'login', { login: { $ne: '' }, password: 'user12345' }, 400 ],
  [ 'taken login', 'register', { login: 'User', password: 'password-1' }, 409 ],
  [ 'short password', 'register', { login: 'someone', password: '1234567' }, 400 ],
  [ 'bad login', 'register', { login: 'a b', password: 'password-1' }, 400 ],
])('rejects %s', async (name, path, body, status) => {
  await post(path, body).expect(status);
});

it('requires a valid session', async () => {
  const server = app.getHttpServer();

  await request(server).get('/api/auth/me').expect(401);
  await request(server).get('/api/cards').set('Cookie', 'session=forged').expect(401);
});

it('ends the session on logout', async () => {
  const { agent } = await registerUser(app);

  await agent.post('/api/auth/logout').expect(204);
  await agent.get('/api/auth/me').expect(401);
});

it('limits login attempts per IP', async () => {
  const attempt = () =>
    post('login', { login: 'user', password: 'nope' }).set('X-Forwarded-For', '203.0.113.7');
  const statuses = await Promise.all(Array.from({ length: 31 }, async () => (await attempt()).status));

  expect(statuses.filter((status) => status === 429)).toHaveLength(1);
});
