import { randomUUID } from 'node:crypto';
import { type Page, test as base } from '@playwright/test';

export { expect } from '@playwright/test';

export const card = (page: Page, title: string) =>
  page.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });

export const waitForScripts = (page: Page) =>
  page.waitForFunction(() =>
    [ ...document.querySelectorAll('button, input') ].every((element) =>
      Object.keys(element).some((key) => key.startsWith('__reactProps')),
    ),
  );

// the popup moves while it opens, so a mouse click may miss the button
export const confirmDelete = (page: Page) =>
  page.getByRole('button', { name: 'Delete', exact: true }).press('Enter');

export const login = async (page: Page, name: string, password: string) => {
  await page.goto('/login');
  await page.getByLabel('Login').fill(name);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForURL('/');
};

export const loginAsAdmin = (page: Page) => login(page, 'admin', 'admin12345');

// every test gets its own user, so the tests can run in parallel
export const test = base.extend<{ createCards: (...titles: string[]) => Promise<void> }>({
  page: async ({ page }, use) => {
    const errors: string[] = [];

    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);

    page.goto = async (...params) => {
      const response = await goto(...params);

      await waitForScripts(page);

      return response;
    };
    page.reload = async (...params) => {
      const response = await reload(...params);

      await waitForScripts(page);

      return response;
    };
    page.on('pageerror', (error) => errors.push(error.message));
    await use(page);
    base.expect(errors).toEqual([]);
  },
  createCards: async ({ page }, use) => {
    const data = { login: randomUUID().slice(0, 18), password: 'password-1' };

    await page.request.post('/api/auth/register', { data });
    await use(async (...titles) => {
      for (const title of titles) {
        await page.request.post('/api/cards', { data: { title, text: `About ${title}` } });
      }

      await page.goto('/');
    });
  },
});
