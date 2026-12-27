import { screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, type MockInstance, vi } from 'vitest';

import { CardItem } from '@/components/CardItem/CardItem';
import { makeCard, renderWithStore } from './utils';

const card = makeCard('1', { title: 'Tea', text: 'Green' });

const mockFetch = (response: Response) => vi.spyOn(global, 'fetch').mockResolvedValue(response);

const getRequest = async (fetchMock: MockInstance<typeof fetch>) => {
  const request = fetchMock.mock.calls[0][0] as Request;

  return [ request.method, new URL(request.url).pathname, await request.text() ];
};

const renderCard = () =>
  renderWithStore(<CardItem card={card} isEditing={false} onEdit={vi.fn()} />);

afterEach(() => vi.restoreAllMocks());

it('toggles the favorite mark', async () => {
  const fetchMock = mockFetch(Response.json({ ...card, favorite: true }));
  const { user } = renderCard();

  const star = screen.getByRole('button', { name: 'Favorite "Tea"' });

  expect(star.ariaPressed).toBe('false');
  await user.click(star);

  expect(await getRequest(fetchMock)).toEqual([ 'PATCH', '/api/cards/1', '{"favorite":true}' ]);
});

it('deletes a card only after confirmation', async () => {
  const fetchMock = mockFetch(new Response(null, { status: 204 }));
  const { user } = renderCard();

  await user.click(screen.getByRole('button', { name: 'Delete "Tea"' }));
  expect(fetchMock).not.toHaveBeenCalled();

  await user.click(await screen.findByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  expect(await getRequest(fetchMock)).toEqual([ 'DELETE', '/api/cards/1', '' ]);
});

it('shows the server error', async () => {
  mockFetch(Response.json({ message: 'Card not found' }, { status: 404 }));
  const { user } = renderCard();

  await user.click(screen.getByRole('button', { name: 'Favorite "Tea"' }));
  await screen.findByText('Card not found');
});
