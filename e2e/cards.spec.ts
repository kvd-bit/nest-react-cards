import { card, expect, login, test } from './utils';

test('add, edit and delete a card', async ({ page, createCards }) => {
  await createCards();

  await page.getByRole('button', { name: 'New card' }).click();
  await expect(page.getByLabel('Title')).toBeFocused();
  await page.getByLabel('Title').fill('Tea');
  await page.getByLabel('Text').fill('Green');
  await page.getByRole('button', { name: 'Add card' }).click();
  await expect(card(page, 'Tea')).toContainText('Green');
  await expect(page.getByText('1 card', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Edit "Tea"' }).press('Enter');
  await page.getByLabel('Title').fill('Coffee');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(card(page, 'Coffee')).toContainText('Green');
  await expect(page.getByRole('button', { name: 'Edit "Coffee"' })).toBeFocused();

  await page.getByRole('button', { name: 'Delete "Coffee"' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('No cards yet')).toBeVisible();

  await page.reload();
  await expect(page.getByText('No cards yet')).toBeVisible();
});

test('favorites and search are kept in the address', async ({ page, createCards }) => {
  await createCards('Black tea', 'Green tea', 'Coffee');

  await page.getByRole('button', { name: 'Favorite "Green tea"' }).click();
  await expect(page.getByRole('button', { name: 'Favorite "Green tea"' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await page.getByLabel('Search cards').fill('TEA');
  await expect(page).toHaveURL('/?search=TEA');
  await expect(page.getByRole('article')).toHaveCount(2);

  await page.getByText('Favorites').click();
  await expect(page).toHaveURL('/?search=TEA&favorite=true');
  await expect(page.getByRole('article')).toHaveCount(1);

  await page.reload();
  await expect(card(page, 'Green tea')).toBeVisible();
  await expect(page.getByLabel('Search cards')).toHaveValue('TEA');

  await page.getByRole('button', { name: 'Favorite "Green tea"' }).click();
  await expect(page.getByText('No cards match these filters')).toBeVisible();
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.getByRole('article')).toHaveCount(3);
  await expect(page.getByLabel('Search cards')).toHaveValue('');

  await page.goBack();
  await expect(page).toHaveURL('/?search=TEA&favorite=true');
  await expect(page.getByLabel('Search cards')).toHaveValue('TEA');
});

test('demo cards are rendered on the server and loaded on scroll', async ({ page }) => {
  await login(page, 'user', 'user12345');
  const html = await (await page.request.get('/')).text();

  expect(html.match(/<article/g)).toHaveLength(24);

  await expect(page.getByText('48 cards')).toBeVisible();
  await expect(async () => {
    await page.mouse.wheel(0, 2000);
    await expect(page.getByRole('article')).toHaveCount(48, { timeout: 300 });
  }).toPass();
});

test('the counter is right when a found card is not loaded in the full list', async ({ page, createCards }) => {
  await createCards(...Array.from({ length: 26 }, (item, index) => `Card ${index}`));
  // the full list stays with the first page only
  await page.route('**/api/cards?cursor=*', (route) => route.abort());
  await page.reload();
  await expect(page.getByText('26 cards')).toBeVisible();

  const search = page.getByLabel('Search cards');

  await search.fill('Card 0');
  await expect(page).toHaveURL('/?search=Card+0');

  await page.getByRole('button', { name: 'Favorite "Card 0"' }).click();
  await expect(page.getByRole('button', { name: 'Favorite "Card 0"' })).toHaveAttribute('aria-pressed', 'true');
  await search.fill('');
  await expect(page).toHaveURL('/');
  await expect(page.getByText('26 cards')).toBeVisible();

  await search.fill('Card 0');
  await expect(page).toHaveURL('/?search=Card+0');
  await page.getByRole('button', { name: 'Delete "Card 0"' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(card(page, 'Card 0')).toBeHidden();
  await search.fill('');
  await expect(page.getByText('25 cards')).toBeVisible();
});
