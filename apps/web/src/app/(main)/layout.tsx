import { type ReactNode, ViewTransition } from 'react';

import { Header } from '@/components/Header/Header';
import { requireUser } from '@/lib/server';

export default async function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header user={await requireUser()} />
      <ViewTransition>{children}</ViewTransition>
    </>
  );
}
