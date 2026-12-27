import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();

process.env.MONGO_URI = mongo.getUri('cards');

await import('../apps/api/dist/main.js');
