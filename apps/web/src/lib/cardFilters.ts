import type { ICardFilters } from '@/store/types';

export const MAX_SEARCH_LENGTH = 100;

type IQuery = Record<string, string | string[] | undefined>;

export const readFilters = ({ search, favorite }: IQuery): ICardFilters => ({
  search: [ search ].flat()[0]?.trim().slice(0, MAX_SEARCH_LENGTH) ?? '',
  favorite: favorite === 'true',
});

export const toUrl = ({ search, favorite }: ICardFilters) => {
  const params = new URLSearchParams();

  if (search) params.set('search', search);

  if (favorite) params.set('favorite', 'true');

  return params.size ? `/?${params}` : '/';
};
