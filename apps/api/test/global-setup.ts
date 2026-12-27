import { MongoMemoryServer } from 'mongodb-memory-server';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    mongoServer: string;
  }
}

export default async ({ provide }: TestProject) => {
  const mongo = await MongoMemoryServer.create();

  provide('mongoServer', mongo.getUri());

  return () => mongo.stop();
};
