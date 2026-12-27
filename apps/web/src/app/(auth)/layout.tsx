import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { StoreProvider } from '@/components/StoreProvider/StoreProvider';
import { getUser } from '@/lib/server';

export default async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getUser()) redirect('/');

  return <StoreProvider>{children}</StoreProvider>;
}
