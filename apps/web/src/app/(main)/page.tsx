import type { Metadata } from 'next';

import { CardsBoard } from '@/components/CardsBoard/CardsBoard';
import { StoreProvider } from '@/components/StoreProvider/StoreProvider';
import { readFilters } from '@/lib/cardFilters';
import { createServerStore, requireUser } from '@/lib/server';
import { api } from '@/store/api';

export const metadata: Metadata = { title: 'Cards' };

export default async function Page({ searchParams }: PageProps<'/'>) {
  await requireUser();
  const store = await createServerStore();

  await store.dispatch(api.endpoints.getCards.initiate(readFilters(await searchParams)));

  return (
    <StoreProvider initialState={store.getState()}>
      <CardsBoard />
    </StoreProvider>
  );
}
