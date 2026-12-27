import type { InfiniteData } from '@reduxjs/toolkit/query';

import { api } from './api';
import type { IAppDispatch, IRootState } from './store';
import type { ICard, ICardFilters, ICardsPage } from './types';

type ICardsData = InfiniteData<ICardsPage, string | null>;

const matches = ({ title, text, favorite }: ICard, filters: ICardFilters) => {
  const search = filters.search.toLowerCase();

  return (
    (!filters.favorite || favorite) &&
    (title.toLowerCase().includes(search) || text.toLowerCase().includes(search))
  );
};

const changeTotal = ({ pages }: ICardsData, delta: number) => {
  for (const page of pages) page.total += delta;
};

// the cursor is the id of the last card on the page
const findPage = ({ pages }: ICardsData, id: string) =>
  pages.find(({ nextCursor }) => !nextCursor || nextCursor <= id);

export const removeFrom = (data: ICardsData, card: ICard, filters: ICardFilters) => {
  const page = findPage(data, card.id);
  const index = page?.items.findIndex(({ id }) => id === card.id) ?? -1;
  // a card from a page not loaded yet is counted too
  const isCounted = page ? index !== -1 : matches(card, filters);

  if (index !== -1) page?.items.splice(index, 1);

  if (isCounted) changeTotal(data, -1);
};

// keeps the server order: ids grow with time, new cards go first
export const putInto = (
  data: ICardsData,
  card: ICard,
  filters: ICardFilters,
  previous = card,
) => {
  removeFrom(data, previous, filters);
  if (!matches(card, filters)) return;

  changeTotal(data, 1);

  const page = findPage(data, card.id);

  if (!page) return;

  const index = page.items.findIndex(({ id }) => id < card.id);

  page.items.splice(index === -1 ? page.items.length : index, 0, card);
};

const updateLists =
  (update: (data: ICardsData, filters: ICardFilters) => void) =>
    (dispatch: IAppDispatch, getState: () => IRootState) => {
      for (const filters of api.util.selectCachedArgsForQuery(getState(), 'getCards')) {
        const apply = () =>
          dispatch(api.util.updateQueryData('getCards', filters, (data) => update(data, filters)));

        apply();
        // a page that is still loading brings back the list as it was before the change
        void dispatch(api.util.getRunningQueryThunk('getCards', filters))?.then(apply);
      }
    };

export const putCard = (card: ICard, previous?: ICard) =>
  updateLists((data, filters) => putInto(data, card, filters, previous));
export const removeCard = (card: ICard) =>
  updateLists((data, filters) => removeFrom(data, card, filters));
