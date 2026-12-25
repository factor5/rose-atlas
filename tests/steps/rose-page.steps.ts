import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { Then } = createBdd(test);

// docs/specs/rose-page-and-own-photos.md: about the rose first, then hers.
Then('разделите на страницата започват с {текст}', async ({ page }, titles: string) => {
  const expected = titles.split(', ');
  await expect.poll(async () => (await page.getByRole('main').getByRole('heading', { level: 2 }).allInnerTexts())
    .map((title) => title.trim()).slice(0, expected.length)).toEqual(expected);
});

// A line between notes only: the last note draws none under itself.
Then('под последната бележка няма линия', async ({ page }) => {
  const last = page.getByRole('list', { name: 'Бележки' }).getByRole('listitem').last();
  await expect(last).toBeVisible();
  expect(await last.evaluate((el) => getComputedStyle(el).borderBottomWidth)).toBe('0px');
});
