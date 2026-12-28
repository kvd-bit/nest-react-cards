import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';

import { config } from '../src/config.js';
import { type IApp, loginAs, registerUser, startApp } from './utils.js';

const { embedContent, create } = vi.hoisted(() => ({ embedContent: vi.fn(), create: vi.fn() }));

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { embedContent };
    interactions = { create };
  },
}));

const words = [ 'password', 'star', 'admin' ];

// texts about the same things get similar vectors
const embed = async ({ contents }: { contents: string }) => {
  const counts = words.map((word) => contents.toLowerCase().split(word).length - 1);
  const length = Math.hypot(...counts) || 1;

  return { embeddings: [ { values: counts.map((count) => count / length) } ] };
};

let app: IApp;

beforeAll(async () => {
  app = await startApp();
});
afterAll(() => app.close());
beforeEach(() => {
  embedContent.mockReset().mockImplementation(embed);
  create.mockReset().mockResolvedValue({ output_text: 'Press the star button' });
});

it('recovers after Gemini fails on the first question', async () => {
  const { agent } = await registerUser(app);

  embedContent.mockRejectedValueOnce(new Error('No connection'));

  const { body } = await agent.post('/api/assistant').send({ question: 'star' }).expect(503);

  expect(body.message).toBe('The assistant is unavailable. Try again in a minute.');
  await agent.post('/api/assistant').send({ question: 'star' }).expect(200);
});

it('answers with the sections closest to the question', async () => {
  const { agent } = await registerUser(app);
  const { body } = await agent
    .post('/api/assistant')
    .send({ question: 'What does the star do?' })
    .expect(200);
  const { input, system_instruction, store } = create.mock.lastCall?.[0] ?? {};

  expect(body).toEqual({ answer: 'Press the star button' });
  expect(input).toContain('## Favorite cards');
  expect(input).toContain('Question: What does the star do?');
  expect(input.match(/^## /gm)).toHaveLength(4);
  expect(system_instruction).toContain('"user" role');
  expect(store).toBe(false);
});

it('indexes the document once', async () => {
  const { agent } = await registerUser(app);

  await agent.post('/api/assistant').send({ question: 'star' }).expect(200);
  embedContent.mockClear();
  await agent.post('/api/assistant').send({ question: 'password' }).expect(200);

  expect(embedContent).toHaveBeenCalledTimes(1);
});

it('tells the model that an admin is asking', async () => {
  const agent = await loginAs(app, 'admin', 'admin12345');

  await agent.post('/api/assistant').send({ question: 'admin' }).expect(200);

  expect(create.mock.lastCall?.[0].system_instruction).toContain('"admin" role');
});

it('rejects guests and wrong questions', async () => {
  const { agent } = await registerUser(app);

  await agent.post('/api/assistant').send({ question: ' ' }).expect(400);
  await agent.post('/api/assistant').send({ question: 'a'.repeat(501) }).expect(400);
  await agent.post('/api/auth/logout').expect(204);
  await agent.post('/api/assistant').send({ question: 'star' }).expect(401);

  expect(create).not.toHaveBeenCalled();
});

it('explains that the key is missing', async () => {
  vi.spyOn(config, 'geminiApiKey', 'get').mockReturnValue(undefined);

  const appWithoutKey = await startApp();
  const { agent } = await registerUser(appWithoutKey);
  const { body } = await agent.post('/api/assistant').send({ question: 'star' }).expect(503);

  expect(body.message).toBe('The assistant is not set up: add GEMINI_API_KEY');
  await appWithoutKey.close();
});
