import { expect } from '@playwright/test';
import { createBdd, type DataTable } from 'playwright-bdd';
import { test } from './fixtures';

const { When, Then } = createBdd(test);

Then('розата на деня е {текст}, {текст}', async ({ page }, name: string, className: string) => {
  const section = page.getByRole('region', { name: 'Роза на деня', exact: true });
  await expect(section.getByRole('heading', { level: 3 })).toHaveText(name);
  await expect(section.getByText(className, { exact: true })).toBeVisible();
  await expect(section.getByRole('img', { name, exact: true })).toBeVisible();
});

When('докосна розата на деня', async ({ page }) => {
  await page.getByRole('region', { name: 'Роза на деня', exact: true }).getByRole('link').click();
});

Then('сезонният съвет е {текст} със статията {текст}', async ({ page }, text: string, guide: string) => {
  const section = page.getByRole('region', { name: 'Сезонен съвет', exact: true });
  await expect(section).toContainText(text);
  await expect(section.getByRole('link', { name: guide, exact: true })).toBeVisible();
});

// One title a row: some titles have commas in them.
Then('в реда {текст} са статиите:', async ({ page }, row: string, titles: DataTable) => {
  await expect(page.getByRole('list', { name: row, exact: true }).getByRole('heading')).toHaveText(titles.raw().map(([title]) => title));
});
