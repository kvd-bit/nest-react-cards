import { inject } from 'vitest';

// parallel test files must not seed the same database
process.env.MONGO_URI = `${inject('mongoServer')}cards-${process.env.VITEST_POOL_ID}`;
process.env.AUTH_RATE_LIMIT = '30';
process.env.GEMINI_API_KEY = 'test';
