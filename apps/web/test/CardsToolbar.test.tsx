import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { CardsToolbar } from '@/components/CardsToolbar/CardsToolbar';

const props = { isPending: false, onChange: vi.fn(), onCreate: vi.fn() };
const all = { search: '', favorite: false };

const getInput = () => screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search cards' });
const type = (value: string) => fireEvent.change(getInput(), { target: { value } });

beforeEach(() => {
  vi.useFakeTimers();
  props.onChange.mockClear();
});
afterEach(() => vi.useRealTimers());

it('searches once after typing stops', () => {
  render(<CardsToolbar {...props} filters={all} />);
  type('te');
  act(() => vi.advanceTimersByTime(200));
  type('tea ');
  act(() => vi.advanceTimersByTime(300));

  expect(props.onChange).toHaveBeenCalledTimes(1);
  expect(props.onChange).toHaveBeenCalledWith({ search: 'tea', favorite: false });
});

it('keeps the text typed while the previous search was loading', () => {
  const { rerender } = render(<CardsToolbar {...props} filters={all} />);

  type('tea');
  act(() => vi.advanceTimersByTime(300));
  type('tea p');
  rerender(<CardsToolbar {...props} filters={{ search: 'tea', favorite: false }} />);
  expect(getInput().value).toBe('tea p');
});

it('follows the address when it changes from outside', () => {
  const { rerender } = render(<CardsToolbar {...props} filters={{ search: 'tea', favorite: false }} />);

  rerender(<CardsToolbar {...props} filters={all} />);
  expect(getInput().value).toBe('');
});

it('applies the typed text together with the favorites filter', () => {
  render(<CardsToolbar {...props} filters={all} />);
  type('tea');
  fireEvent.click(screen.getByRole('radio', { name: 'Favorites' }));
  act(() => vi.runAllTimers());

  expect(props.onChange).toHaveBeenCalledTimes(1);
  expect(props.onChange).toHaveBeenCalledWith({ search: 'tea', favorite: true });
});

it('does not search after the user leaves the page', () => {
  const { unmount } = render(<CardsToolbar {...props} filters={all} />);

  type('tea');
  unmount();
  act(() => vi.runAllTimers());

  expect(props.onChange).not.toHaveBeenCalled();
});
