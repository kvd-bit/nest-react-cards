'use client';

import { Button, Empty, Result } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { CardList } from '@/components/CardList/CardList';
import { CardModal } from '@/components/CardModal/CardModal';
import { CardsToolbar } from '@/components/CardsToolbar/CardsToolbar';
import { animate } from '@/lib/animate';
import { useCardFilters } from '@/lib/useCardFilters';
import { api } from '@/store/api';
import type { ICard } from '@/store/types';

import styles from './CardsBoard.module.css';

export const CardsBoard = () => {
  const { filters, setFilters, isPending } = useCardFilters();
  const {
    data: lastData,
    currentData,
    isError,
    isFetching,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = api.useGetCardsInfiniteQuery(filters);
  // after an error lastData still holds the cards of the previous filters
  const data = isError ? currentData : lastData;
  const [ editor, setEditor ] = useState<ICard | 'new'>();
  const triggerRef = useRef<HTMLElement>(null);
  const createRef = useRef<HTMLButtonElement>(null);
  const focusedRef = useRef<HTMLElement>(null);

  // the modal unmounts at once and cannot return the focus itself
  useEffect(() => {
    if (!editor) triggerRef.current?.focus({ preventScroll: true });
  }, [ editor ]);

  // the focused button may disappear together with its card
  useEffect(() => {
    if (!focusedRef.current || focusedRef.current.isConnected) return;

    focusedRef.current = null;
    if (document.activeElement === document.body) createRef.current?.focus();
  });

  const cards = data?.pages.flatMap(({ items }) => items) ?? [];
  const total = data?.pages[0].total ?? 0;
  const isFiltered = Boolean(filters.search) || filters.favorite;
  const editedCard = editor === 'new' ? undefined : editor;
  const openEditor = (next: ICard | 'new') => {
    triggerRef.current = document.activeElement as HTMLElement;
    animate(() => setEditor(next));
  };

  return (
    <main>
      <h1 className={styles.srOnly}>Cards</h1>
      <CardsToolbar
        filters={filters}
        isPending={isPending}
        createRef={createRef}
        onChange={setFilters}
        onCreate={() => openEditor('new')}
      />
      <div
        className={styles.content}
        onFocus={({ target }) => {
          focusedRef.current = target;
        }}
      >
        {data && (
          <p className={styles.total} role="status">
            {total} {total === 1 ? 'card' : 'cards'}
          </p>
        )}
        {!data && isError && (
          <Result
            status="error"
            title="Could not load cards"
            extra={<Button onClick={() => refetch()}>Retry</Button>}
          />
        )}
        {data && !total && (
          <Empty description={isFiltered ? 'No cards match these filters' : 'No cards yet'}>
            {isFiltered ? (
              <Button onClick={() => setFilters({ search: '', favorite: false })}>Show all</Button>
            ) : (
              <Button onClick={() => openEditor('new')}>Add the first card</Button>
            )}
          </Empty>
        )}
        <CardList
          cards={cards}
          editingId={editedCard?.id}
          hasMore={hasNextPage}
          isFetching={isFetching}
          isError={isError}
          onLoadMore={fetchNextPage}
          onEdit={openEditor}
        />
      </div>
      {editor && <CardModal card={editedCard} onClose={() => setEditor(undefined)} />}
    </main>
  );
};
