import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { api } from '@/store/api';
import { makeStore } from '@/store/store';

export const createServerStore = async () =>
  makeStore(undefined, { cookie: (await cookies()).toString() });

export const getUser = cache(async () => {
  const store = await createServerStore();
  const { data, error } = await store.dispatch(api.endpoints.getMe.initiate());

  if (error && !('status' in error && error.status === 401)) {
    throw new Error(`API is unavailable: ${JSON.stringify(error)}`);
  }

  return data;
});

export const requireUser = async () => (await getUser()) ?? redirect('/login');
