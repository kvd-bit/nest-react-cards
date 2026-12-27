import type { CookieOptions } from 'express';

import { isProduction } from '../config.js';

export const SESSION_COOKIE = 'session';
// 7 days
export const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
};
