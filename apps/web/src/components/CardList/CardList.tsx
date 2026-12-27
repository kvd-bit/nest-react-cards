import { Button } from 'antd';
import { useEffect, useRef } from 'react';

import type { ICard } from '@/store/types';
import { CardItem } from '@/components/CardItem/CardItem';

import styles from './CardList.module.css';

interface ICardListProps {
  cards: ICard[];
  editingId?: string;
  hasMore: boolean;
  isFetching: boolean;
  isError: boolean;
  onLoadMore: () => void;
  onEdit: (card: ICard) => void;
}

export const CardList = ({
  cards,
  editingId,
  hasMore,
  isFetching,
  isError,
  onLoadMore,
  onEdit,
}: ICardListProps) => {
  const moreRef = useRef<HTMLButtonElement>(null);
  const canAutoLoad = hasMore && !isFetching && !isError;

  useEffect(() => {
    if (!canAutoLoad || !moreRef.current) return;

    const observer = new IntersectionObserver(([ entry ]) => entry.isIntersecting && onLoadMore(), {
      rootMargin: '600px',
    });

    observer.observe(moreRef.current);

    return () => observer.disconnect();
  }, [ canAutoLoad, onLoadMore ]);

  return (
    <>
      <div className={styles.grid}>
        {cards.map((card) => (
          <CardItem
            key={card.id}
            card={card}
            isEditing={card.id === editingId}
            onEdit={() => onEdit(card)}
          />
        ))}
      </div>
      {hasMore && (
        <Button ref={moreRef} className={styles.more} loading={isFetching} onClick={onLoadMore}>
          {isError ? 'Could not load more. Retry' : 'Load more'}
        </Button>
      )}
    </>
  );
};
