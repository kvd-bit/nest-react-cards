import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

export const startApp = async () => {
  const module = await Test.createTestingModule({ imports: [ AppModule ] }).compile();

  return configureApp(module.createNestApplication<NestExpressApplication>()).init();
};

export type IApp = Awaited<ReturnType<typeof startApp>>;

let counter = 0;

export const registerUser = async (app: IApp) => {
  const login = `u${process.pid}-${counter++}`;
  const agent = request.agent(app.getHttpServer());

  await agent.post('/api/auth/register').send({ login, password: 'password-1' }).expect(201);

  return { agent, login };
};

export const loginAs = async (app: IApp, login: string, password: string) => {
  const agent = request.agent(app.getHttpServer());

  await agent.post('/api/auth/login').send({ login, password }).expect(200);

  return agent;
};
