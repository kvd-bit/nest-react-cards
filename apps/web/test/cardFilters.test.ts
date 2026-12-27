import { expect, it } from 'vitest';

import { readFilters, toUrl } from '@/lib/cardFilters';

it('reads filters from the address', () => {
  expect(readFilters({})).toEqual({ search: '', favorite: false });
  expect(readFilters({ search: ' tea ', favorite: 'true' })).toEqual({
    search: 'tea',
    favorite: true,
  });
  expect(readFilters({ search: [ 'a', 'b' ], favorite: '1' })).toEqual({
    search: 'a',
    favorite: false,
  });
  expect(readFilters({ search: 'a'.repeat(150) }).search).toHaveLength(100);
});

it('leaves default values out of the address', () => {
  expect(toUrl({ search: '', favorite: false })).toBe('/');
  expect(toUrl({ search: 'a&b', favorite: true })).toBe('/?search=a%26b&favorite=true');
});
