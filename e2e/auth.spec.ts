import { randomUUID } from 'node:crypto';

import { expect, login, loginAsAdmin, test, waitForScripts } from './utils';

test('guests are sent to the login page', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/login');
  await expect(page).toHaveTitle('Log in - Cardfile');
});

test('sign up, log out, log in with a wrong password', async ({ page }) => {
  const name = randomUUID().slice(0, 18);

  await page.goto('/login');
  await page.getByRole('link', { name: 'Sign up' }).click();
  await page.waitForURL('/register');
  await waitForScripts(page);

  await page.getByLabel('Login').fill(name);
  await page.getByLabel('Password').fill('short');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('At least 8 characters')).toBeVisible();

  await page.getByLabel('Password').fill('password-1');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('No cards yet')).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await page.waitForURL('/login');
  await waitForScripts(page);

  await page.getByLabel('Login').fill(name);
  await page.getByLabel('Password').fill('password-2');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Wrong login or password')).toBeVisible();
});

test('only an admin sees the list of users', async ({ page }) => {
  await login(page, 'user', 'user12345');
  await expect(page.getByRole('link', { name: 'Users' })).toBeHidden();
  const response = await page.goto('/admin/users');

  expect(response?.status()).toBe(403);
  await expect(page.getByText('You have no access to this page')).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await page.waitForURL('/login');
  await loginAsAdmin(page);
  await page.getByRole('link', { name: 'Users' }).click();
  await expect(page.getByRole('row', { name: /^user user 48/ })).toBeVisible();
});
