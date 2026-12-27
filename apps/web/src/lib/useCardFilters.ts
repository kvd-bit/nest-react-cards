import { useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';

import { api } from '@/store/api';
import type { ICardFilters } from '@/store/types';
import { useAppDispatch } from '@/store/useAppDispatch';
import { readFilters, toUrl } from './cardFilters';
import { useLeave } from './useLeave';

export const useCardFilters = () => {
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const lastRequest = useRef(0);
  const [ isPending, setPending ] = useState(false);
  const filters = readFilters(Object.fromEntries(searchParams));

  // a late answer would change the address and cancel the navigation
  useLeave(() => {
    lastRequest.current++;
    setPending(false);
  });

  const setFilters = async (next: ICardFilters) => {
    const request = ++lastRequest.current;

    setPending(true);
    // the current list stays on screen until the next one is ready
    await dispatch(api.endpoints.getCards.initiate(next, { subscribe: false }));
    if (request !== lastRequest.current) return;

    setPending(false);
    // unlike router.push, does not render the page on the server again
    const method = next.favorite === filters.favorite ? 'replaceState' : 'pushState';

    window.history[method](null, '', toUrl(next));
    window.scrollTo(0, 0);
  };

  return { filters, setFilters, isPending };
};
