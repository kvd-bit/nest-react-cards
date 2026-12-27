import { describe, expect, it } from 'vitest';

import { putInto, removeFrom } from '@/store/cardsCache';
import type { ICard } from '@/store/types';
import { makeCard } from './utils';

const all = { search: '', favorite: false };

const makeData = (pages: ICard[][], hasMore = false) => ({
  pageParams: pages.map(() => null),
  pages: pages.map((items, index) => ({
    items,
    total: pages.flat().length,
    nextCursor: index < pages.length - 1 || hasMore ? items[items.length - 1].id : null,
  })),
});

const ids = ({ pages }: ReturnType<typeof makeData>) =>
  pages.map(({ items }) => items.map(({ id }) => id));
const totals = ({ pages }: ReturnType<typeof makeData>) => pages.map(({ total }) => total);

describe('putInto', () => {
  it('puts a new card first', () => {
    const data = makeData([ [ makeCard('5'), makeCard('4') ], [ makeCard('2') ] ]);

    putInto(data, makeCard('6'), all);
    expect(ids(data)).toEqual([ [ '6', '5', '4' ], [ '2' ] ]);
    expect(totals(data)).toEqual([ 4, 4 ]);
  });

  it('replaces an edited card in place', () => {
    const data = makeData([ [ makeCard('5'), makeCard('4') ], [ makeCard('2') ] ]);

    putInto(data, makeCard('4', { title: 'New title' }), all);
    expect(ids(data)).toEqual([ [ '5', '4' ], [ '2' ] ]);
    expect(data.pages[0].items[1].title).toBe('New title');
    expect(totals(data)).toEqual([ 3, 3 ]);
  });

  it('keeps the last card of a page when the next page is not loaded', () => {
    const data = makeData([ [ makeCard('5'), makeCard('4') ] ], true);

    putInto(data, makeCard('4', { favorite: true }), all);
    expect(ids(data)).toEqual([ [ '5', '4' ] ]);
  });

  it('puts an old card to its place by date', () => {
    const data = makeData([ [ makeCard('5'), makeCard('2') ] ]);

    putInto(data, makeCard('3'), all);
    putInto(data, makeCard('1'), all);
    expect(ids(data)).toEqual([ [ '5', '3', '2', '1' ] ]);
  });

  it('only counts a card that belongs to a page not loaded yet', () => {
    const data = makeData([ [ makeCard('5'), makeCard('4') ] ], true);
    const starred = makeCard('1', { favorite: true });
    const favorites = { search: '', favorite: true };

    putInto(data, starred, favorites, makeCard('1'));
    expect(ids(data)).toEqual([ [ '5', '4' ] ]);
    expect(totals(data)).toEqual([ 3 ]);

    putInto(data, makeCard('1'), favorites, starred);
    expect(totals(data)).toEqual([ 2 ]);
  });

  it('does not count a card twice when its page is not loaded yet', () => {
    const data = makeData([ [ makeCard('5'), makeCard('4') ] ], true);

    putInto(data, makeCard('1', { favorite: true }), all, makeCard('1'));
    expect(totals(data)).toEqual([ 2 ]);
  });

  it('fills an empty list', () => {
    const data = makeData([ [] ]);

    putInto(data, makeCard('1'), all);
    expect(ids(data)).toEqual([ [ '1' ] ]);
  });

  it('removes a card that no longer matches the filters', () => {
    const favorites = makeData([ [ makeCard('5', { favorite: true }) ] ]);

    putInto(favorites, makeCard('5'), { search: '', favorite: true });
    expect(ids(favorites)).toEqual([ [] ]);
    expect(totals(favorites)).toEqual([ 0 ]);

    const found = makeData([ [ makeCard('5', { text: 'Buy MILK' }) ] ]);

    putInto(found, makeCard('5', { text: 'Milk tea' }), { search: 'milk', favorite: false });
    expect(ids(found)).toEqual([ [ '5' ] ]);
    putInto(found, makeCard('5', { text: 'Tea' }), { search: 'milk', favorite: false });
    expect(ids(found)).toEqual([ [] ]);
  });
});

it('removeFrom ignores an unknown card', () => {
  const data = makeData([ [ makeCard('5') ] ]);

  removeFrom(data, makeCard('1'), all);
  expect(totals(data)).toEqual([ 1 ]);
});

it('removeFrom counts a card from a page not loaded yet', () => {
  const data = makeData([ [ makeCard('5'), makeCard('4') ] ], true);

  removeFrom(data, makeCard('1'), all);
  expect(ids(data)).toEqual([ [ '5', '4' ] ]);
  expect(totals(data)).toEqual([ 1 ]);
});
