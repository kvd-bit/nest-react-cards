const { env } = process;

export const isProduction = env.NODE_ENV === 'production';

if (isProduction && !env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production');
}

export const config = {
  port: Number(env.PORT ?? 4000),
  mongoUri: env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/cards',
  jwtSecret: env.JWT_SECRET ?? 'local-dev-secret',
  // login and registration attempts per minute from one IP
  authRateLimit: Number(env.AUTH_RATE_LIMIT ?? 10),
};
