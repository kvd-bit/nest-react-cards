import { type NextRequest, NextResponse } from 'next/server';

import { API_URL } from './lib/config';

export const config = { matcher: '/api/:path*' };

export const proxy = ({ nextUrl }: NextRequest) =>
  NextResponse.rewrite(new URL(nextUrl.pathname + nextUrl.search, API_URL));
