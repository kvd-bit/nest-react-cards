import { expect, test } from './utils';

test('the assistant answers a question', async ({ page, createCards }) => {
  await createCards();
  await page.route('**/api/assistant', (route) =>
    route.fulfill({ json: { answer: 'Press the star button.' } }),
  );
  await page.getByRole('button', { name: 'Ask the assistant' }).click();

  const field = page.getByLabel('Question');

  await expect(field).toBeFocused();
  await field.fill('How do I mark a card?');
  await field.press('Enter');
  await expect(page.getByRole('log')).toContainText('How do I mark a card?');
  await expect(page.getByRole('log')).toContainText('Press the star button.');
  await expect(field).toHaveValue('');
});

test('without a key the assistant says that it is not set up', async ({ page, createCards }) => {
  await createCards();
  await page.getByRole('button', { name: 'Ask the assistant' }).click();
  await page.getByLabel('Question').fill('What is this site for?');
  await page.getByRole('button', { name: 'Ask', exact: true }).click();
  await expect(page.getByText('The assistant is not set up: add GEMINI_API_KEY')).toBeVisible();
});

test('guests do not see the assistant', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ask the assistant' })).toHaveCount(0);
});
