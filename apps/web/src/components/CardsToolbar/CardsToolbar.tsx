import { Button, Input, Segmented, Spin } from 'antd';
import { type ChangeEvent, type Ref, useRef, useState } from 'react';

import { MAX_SEARCH_LENGTH } from '@/lib/cardFilters';
import { useLeave } from '@/lib/useLeave';
import type { ICardFilters } from '@/store/types';

import PlusIcon from '@/icons/plus.svg';
import SearchIcon from '@/icons/search.svg';

import styles from './CardsToolbar.module.css';

const SEARCH_DELAY = 300;

interface ICardsToolbarProps {
  filters: ICardFilters;
  isPending: boolean;
  createRef?: Ref<HTMLButtonElement>;
  onChange: (filters: ICardFilters) => void;
  onCreate: () => void;
}

export const CardsToolbar = ({
  filters,
  isPending,
  createRef,
  onChange,
  onCreate,
}: ICardsToolbarProps) => {
  const { search, favorite } = filters;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [ text, setText ] = useState(search);
  const [ requestedSearch, setRequestedSearch ] = useState(search);
  const [ currentSearch, setCurrentSearch ] = useState(search);

  // the search was changed from outside: by the back button or a link
  if (search !== currentSearch) {
    setCurrentSearch(search);
    if (search !== requestedSearch) {
      setRequestedSearch(search);
      setText(search);
    }
  }

  useLeave(() => {
    clearTimeout(timer.current);
    setText(search);
  });

  const apply = (next: Partial<ICardFilters>) => {
    clearTimeout(timer.current);
    const nextFilters = { search: text.trim(), favorite, ...next };

    setRequestedSearch(nextFilters.search);
    onChange(nextFilters);
  };

  const handleSearch = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply({ search: value.trim() }), SEARCH_DELAY);
  };

  return (
    <div className={styles.toolbar}>
      <Input
        className={styles.search}
        prefix={<SearchIcon />}
        suffix={<Spin size="small" spinning={isPending} />}
        placeholder="Search cards"
        aria-label="Search cards"
        type="search"
        maxLength={MAX_SEARCH_LENGTH}
        value={text}
        onChange={handleSearch}
      />
      <Segmented
        options={[
          { label: 'All', value: false },
          { label: 'Favorites', value: true },
        ]}
        value={favorite}
        onChange={(value) => apply({ favorite: value })}
      />
      <Button ref={createRef} type="primary" icon={<PlusIcon />} onClick={onCreate}>
        New card
      </Button>
    </div>
  );
};
