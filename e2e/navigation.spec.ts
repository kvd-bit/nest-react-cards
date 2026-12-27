import { randomUUID } from 'node:crypto';
import { setTimeout } from 'node:timers/promises';

import { card, expect, loginAsAdmin, test } from './utils';

test('the back button does not bring a deleted card back', async ({ page }) => {
  const title = randomUUID();

  await loginAsAdmin(page);
  await page.getByRole('button', { name: 'New card' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'Add card' }).click();
  await expect(card(page, title)).toBeVisible();
  await page.reload();

  await page.getByRole('button', { name: `Delete "${title}"` }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(card(page, title)).toBeHidden();

  await page.getByRole('link', { name: 'Users' }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.goBack();
  await expect(card(page, 'Welcome to your cards')).toBeVisible();
  await expect(card(page, title)).toBeHidden();
});

test('a search does not cancel a slower navigation', async ({ page }) => {
  await loginAsAdmin(page);
  const delay = (url: string, time: number) =>
    page.route(url, async (route) => {
      await setTimeout(time);
      await route.continue();
    });

  await delay('**/api/cards?search=tea', 500);
  await delay('**/admin/users*', 1200);

  const search = page.waitForRequest('**/api/cards?search=tea');

  await page.getByLabel('Search cards').fill('tea');
  await search;
  await page.getByRole('link', { name: 'Users' }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page).toHaveURL('/admin/users');
});

test('an unknown address leads back to the cards', async ({ page, createCards }) => {
  await createCards('Tea');
  const response = await page.goto('/unknown');

  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'Go to cards' }).click();
  await expect(card(page, 'Tea')).toBeVisible();
});

for (const width of [ 320, 375, 768 ]) {
  test(`everything fits a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await loginAsAdmin(page);
    await expect(page.getByRole('article').first()).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);

    expect(scrollWidth).toBeLessThanOrEqual(width);

    const logo = await page.getByRole('link', { name: 'Cardfile' }).boundingBox();
    const firstLink = await page.getByRole('navigation').boundingBox();

    expect(logo!.x + logo!.width).toBeLessThanOrEqual(firstLink!.x);
  });
}
