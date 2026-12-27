import { afterAll, beforeAll, expect, it } from 'vitest';

import { type IApp, loginAs, registerUser, startApp } from './utils.js';

let app: IApp;

beforeAll(async () => {
  app = await startApp();
});
afterAll(() => app.close());

it('shows the list of users to an admin', async () => {
  const agent = await loginAs(app, 'admin', 'admin12345');
  const { body } = await agent.get('/api/users').expect(200);

  expect(body.total).toBeGreaterThanOrEqual(2);
  expect(body.items).toContainEqual({
    id: expect.any(String),
    login: 'user',
    role: 'user',
    cardsCount: 48,
    createdAt: expect.any(String),
  });
});

it('counts cards created through the API', async () => {
  const { agent, login } = await registerUser(app);

  await agent.post('/api/cards').send({ title: 'Card', text: '' }).expect(201);

  const admin = await loginAs(app, 'admin', 'admin12345');
  const { body } = await admin.get('/api/users').expect(200);

  expect(body.items).toContainEqual(expect.objectContaining({ login, cardsCount: 1 }));
});

it('forbids the list for a regular user', async () => {
  const { agent } = await registerUser(app);

  await agent.get('/api/users').expect(403);
});
