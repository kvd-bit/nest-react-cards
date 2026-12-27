import { card, expect, login, test } from './utils';

test('cards appear and the header shrinks on scroll', async ({ page }) => {
  await login(page, 'user', 'user12345');
  const logo = page.getByRole('link', { name: 'Cardfile' });
  const scale = () => logo.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a);
  const opacity = () =>
    page
      .getByRole('article')
      .evaluateAll((cards) => cards.map((element) => Number(getComputedStyle(element).opacity)));

  expect(await scale()).toBeCloseTo(1.7);
  const initial = await opacity();

  expect(initial[0]).toBe(1);
  expect(Math.min(...initial)).toBeLessThan(1);

  await page.mouse.wheel(0, 600);
  await expect.poll(scale).toBeCloseTo(1);
});

test('the edited card turns into the form above other cards', async ({ page, createCards }) => {
  await createCards('Tea');
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);

    document.startViewTransition = (update) => {
      const transition = start(update);

      void transition.ready.then(() => {
        const names = document
          .getAnimations()
          .map(({ effect }) => (effect as KeyframeEffect).pseudoElement);
        const group = names.find((name) => name?.startsWith('::view-transition-group(card-'));

        document.body.dataset.animated = group ?? '';
        document.body.dataset.layer = getComputedStyle(document.documentElement, group).zIndex;
      });

      return transition;
    };
  });

  await page.getByRole('button', { name: 'Edit "Tea"' }).click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-animated',
    /::view-transition-group\(card-\w{24}\)/,
  );
  await expect(page.locator('body')).toHaveAttribute('data-layer', '1');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(card(page, 'Tea')).toBeVisible();
});

test('a deleted card shrinks', async ({ page, createCards }) => {
  await createCards('Tea');
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);

    document.startViewTransition = (update) => {
      const transition = start(update);

      void transition.ready.then(() => {
        const names = document
          .getAnimations()
          .filter(({ effect }) =>
            (effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition-old(card-'),
          )
          .map((animation) => (animation as CSSAnimation).animationName);

        document.body.dataset.animated = names.join(' ');
      });

      return transition;
    };
  });

  await page.getByRole('button', { name: 'Delete "Tea"' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-animated', 'card-in');
});

test('reduced motion turns animations off', async ({ page, createCards }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await createCards('Tea');
  await expect(card(page, 'Tea')).toHaveCSS('animation-name', 'none');
});
