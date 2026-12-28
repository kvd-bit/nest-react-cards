import { type ReactNode, ViewTransition } from 'react';

import { Assistant } from '@/components/Assistant/Assistant';
import { Header } from '@/components/Header/Header';
import { StoreProvider } from '@/components/StoreProvider/StoreProvider';
import { requireUser } from '@/lib/server';

export default async function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header user={await requireUser()} />
      <ViewTransition>{children}</ViewTransition>
      <StoreProvider>
        <Assistant />
      </StoreProvider>
    </>
  );
}
