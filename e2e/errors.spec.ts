import { setTimeout } from 'node:timers/promises';

import { card, confirmDelete, expect, test } from './utils';

test('a repeated Enter does not create a second card', async ({ page, createCards }) => {
  const { promise: pressedTwice, resolve: sendRequest } = Promise.withResolvers<void>();

  await createCards();
  await page.route('**/api/cards', async (route) => {
    await pressedTwice;
    await route.continue();
  });
  await page.getByRole('button', { name: 'New card' }).click();
  await page.getByLabel('Title').fill('Tea');
  await page.getByLabel('Title').press('Enter');
  await expect(page.getByRole('button', { name: 'Add card' })).toContainClass('ant-btn-loading');
  await page.getByLabel('Title').press('Enter');
  sendRequest();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.reload();
  await expect(card(page, 'Tea')).toHaveCount(1);
});

test('a failed search shows an error instead of the previous cards', async ({ page, createCards }) => {
  await createCards('Tea');
  await page.route('**/api/cards?search=*', (route) => route.fulfill({ status: 500 }));
  await page.getByLabel('Search cards').fill('coffee');
  await expect(page.getByText('Could not load cards')).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);

  await page.unroute('**/api/cards?search=*');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByText('No cards match these filters')).toBeVisible();
});

test('logout can be repeated after a network error', async ({ page, createCards }) => {
  await createCards();
  await page.route('**/api/auth/logout', (route) => route.abort());
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByText('Something went wrong')).toBeVisible();

  await page.unroute('**/api/auth/logout');
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL('/login');
});

test('the popup closes at once when a card cannot be deleted', async ({ page, createCards }) => {
  await createCards('Tea');
  await page.route('**/api/cards/*', (route) => route.fulfill({ status: 500 }));
  await page.getByRole('button', { name: 'Delete "Tea"' }).click();
  await confirmDelete(page);
  await expect(page.getByText('Something went wrong')).toBeVisible();
  // the message itself disappears after 3 seconds
  await expect(page.getByText('Delete this card?')).toBeHidden({ timeout: 2500 });
});

test('the keyboard focus is not lost', async ({ page, createCards }) => {
  await createCards('Tea');
  const star = page.getByRole('button', { name: 'Favorite "Tea"' });

  await star.press('Enter');
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await expect(star).toBeFocused();

  await page.getByRole('button', { name: 'Delete "Tea"' }).press('Enter');
  await confirmDelete(page);
  await expect(page.getByText('No cards yet')).toBeVisible();
  await expect(page.getByRole('button', { name: 'New card' })).toBeFocused();
});

test('a deleted card does not come back when the next page loads', async ({ page, createCards }) => {
  // the next page is requested at once, without scrolling
  await page.setViewportSize({ width: 1280, height: 2000 });
  await page.route('**/api/cards?cursor=*', async (route) => {
    await setTimeout(1500);
    await route.continue();
  });
  const nextPage = page.waitForRequest('**/api/cards?cursor=*');

  await createCards(...Array.from({ length: 26 }, (item, index) => `Card ${index}`));
  await nextPage;
  await page.getByRole('button', { name: 'Delete "Card 25"' }).click();
  await confirmDelete(page);
  await expect(card(page, 'Card 25')).toBeHidden();

  await expect(card(page, 'Card 0')).toBeVisible();
  await expect(card(page, 'Card 25')).toBeHidden();
  await expect(page.getByText('25 cards')).toBeVisible();
});

test('the focus moves to "New card" when the focused button disappears', async ({ page, createCards }) => {
  const newCard = page.getByRole('button', { name: 'New card' });
  const star = page.getByRole('button', { name: 'Favorite "Tea"' });

  await createCards();
  await page.getByRole('button', { name: 'Add the first card' }).press('Enter');
  await page.getByLabel('Title').fill('Tea');
  await page.getByLabel('Title').press('Enter');
  await expect(card(page, 'Tea')).toBeVisible();
  await expect(newCard).toBeFocused();

  await star.press('Enter');
  await expect(star).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/?favorite=true');
  await star.press('Enter');
  await expect(card(page, 'Tea')).toBeHidden();
  await expect(newCard).toBeFocused();

  await page.goto('/?search=tea');
  await page.getByRole('button', { name: 'Edit "Tea"' }).press('Enter');
  await page.getByLabel('Title').fill('Coffee');
  await page.getByLabel('Text').fill('');
  await page.getByLabel('Title').press('Enter');
  await expect(page.getByText('No cards match these filters')).toBeVisible();
  await expect(newCard).toBeFocused();
});
