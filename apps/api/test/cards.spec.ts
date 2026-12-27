import { afterAll, beforeAll, expect, it } from 'vitest';

import { type IApp, loginAs, registerUser, startApp } from './utils.js';

let app: IApp;

beforeAll(async () => {
  app = await startApp();
});
afterAll(() => app.close());

const setup = async (...titles: string[]) => {
  const { agent } = await registerUser(app);
  const ids: string[] = [];

  for (const title of titles) {
    const { body } = await agent.post('/api/cards').send({ title, text: `about ${title}` }).expect(201);

    ids.push(body.id);
  }

  const find = async (query: object) => {
    const { body } = await agent.get('/api/cards').query(query).expect(200);

    return body.items.map(({ title }: { title: string }) => title);
  };

  return { agent, ids, find };
};

it('creates, edits, stars and deletes a card', async () => {
  const { agent, ids, find } = await setup('Draft');
  const url = `/api/cards/${ids[0]}`;

  const { body } = await agent.patch(url).send({ title: ' Final ', favorite: true }).expect(200);

  expect(body).toEqual({
    id: ids[0],
    title: 'Final',
    text: 'about Draft',
    favorite: true,
    createdAt: expect.any(String),
  });

  await agent.delete(url).expect(204);
  await agent.delete(url).expect(404);
  expect(await find({})).toEqual([]);
});

it.each([
  [ 'empty title', { title: '  ', text: '' } ],
  [ 'long title', { title: 'a'.repeat(121), text: '' } ],
  [ 'missing text', { title: 'a' } ],
])('rejects a card with %s', async (name, body) => {
  const { agent } = await setup();

  await agent.post('/api/cards').send(body).expect(400);
});

it('rejects null and malformed ids on update', async () => {
  const { agent, ids } = await setup('Card');

  await agent.patch(`/api/cards/${ids[0]}`).send({ title: null }).expect(400);
  await agent.patch('/api/cards/123').send({ title: 'a' }).expect(400);
});

it('does not give access to cards of other users', async () => {
  const { ids } = await setup('Private');
  const { agent, find } = await setup();
  const url = `/api/cards/${ids[0]}`;

  expect(await find({ search: 'Private' })).toEqual([]);
  await agent.patch(url).send({ title: 'Hacked' }).expect(404);
  await agent.delete(url).expect(404);
});

it('searches by any part of the title or text, ignoring case', async () => {
  const { find } = await setup('Buy milk', 'Купити Молоко', '50% off (today)');

  expect(await find({ search: 'MIL' })).toEqual([ 'Buy milk' ]);
  expect(await find({ search: 'молок' })).toEqual([ 'Купити Молоко' ]);
  expect(await find({ search: '% off (' })).toEqual([ '50% off (today)' ]);
  expect(await find({ search: '.*' })).toEqual([]);
  expect(await find({ search: 'about' })).toHaveLength(3);
});

it('combines search with the favorites filter', async () => {
  const { agent, ids, find } = await setup('Tea one', 'Tea two', 'Coffee');

  await agent.patch(`/api/cards/${ids[0]}`).send({ favorite: true }).expect(200);
  await agent.patch(`/api/cards/${ids[2]}`).send({ favorite: true }).expect(200);

  expect(await find({ favorite: true })).toEqual([ 'Coffee', 'Tea one' ]);
  expect(await find({ favorite: true, search: 'tea' })).toEqual([ 'Tea one' ]);
});

it('returns all 48 demo cards in pages without gaps, newest first', async () => {
  const agent = await loginAs(app, 'user', 'user12345');
  const first = (await agent.get('/api/cards').expect(200)).body;
  const second = (await agent.get('/api/cards').query({ cursor: first.nextCursor }).expect(200)).body;

  expect([ first.total, first.items.length, second.items.length ]).toEqual([ 48, 24, 24 ]);
  expect(second.nextCursor).toBeNull();

  const dates = [ ...first.items, ...second.items ].map(({ createdAt }) => createdAt);

  expect(new Set(dates).size).toBe(48);
  expect(dates).toEqual(dates.toSorted().reverse());
});
