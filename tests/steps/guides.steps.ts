import { expect, type Page } from '@playwright/test';
import { createBdd, type DataTable } from 'playwright-bdd';
import { test } from './fixtures';

const { When, Then } = createBdd(test);

const guides = (page: Page) => page.getByRole('list', { name: 'Статии', exact: true }).getByRole('listitem');
const article = (page: Page) => page.getByRole('article');
const names = (text: string) => text.split(', ');

// One title a row: some titles have commas in them.
Then('статиите са:', async ({ page }, titles: DataTable) => {
  await expect(guides(page).getByRole('heading')).toHaveText(titles.raw().map(([title]) => title));
});

// A guide without photos shows the line drawing of a rose in the list (docs/specs/guides-and-calendar.md).
Then('статиите със снимка са {текст}, другите са с рисунка', async ({ page }, titles: string) => {
  const withPhoto = names(titles);
  const items = guides(page);
  await expect(items.first()).toBeVisible();
  for (const item of await items.all()) {
    const title = await item.getByRole('heading').textContent();
    if (withPhoto.includes(title ?? '')) await expect(item.getByRole('img')).toHaveCount(1);
    else {
      await expect(item.getByRole('img')).toHaveCount(0);
      await expect(item.locator('svg')).toBeVisible();
    }
  }
});

When('докосна статията {текст}', async ({ page }, title: string) => {
  await guides(page).filter({ has: page.getByRole('heading', { name: title, exact: true }) }).getByRole('link').click();
});

Then('снимката {текст} е от {текст} с лиценз {текст}', async ({ page }, caption: string, author: string, licence: string) => {
  const figure = article(page).getByRole('figure', { name: caption, exact: true });
  await expect(figure.getByRole('img')).toBeVisible();
  await expect(figure.getByText(author, { exact: true })).toBeVisible();
  await expect(figure.getByRole('link', { name: licence, exact: true })).toBeVisible();
});

Then('в {текст} са розите {текст}', async ({ page }, section: string, roses: string) => {
  const cards = page.getByRole('list', { name: section, exact: true }).getByRole('listitem');
  await expect(cards.getByRole('heading')).toHaveText(names(roses));
});

When('докосна връзката {текст} в статията', async ({ page }, name: string) => {
  await article(page).getByRole('link', { name, exact: true }).click();
});

When('докосна връзката {текст} над статията', async ({ page }, name: string) => {
  await page.getByRole('main').getByRole('link', { name, exact: true }).first().click();
});

When('отворя раздела {текст} на розата', async ({ page }, section: string) => {
  await page.getByRole('main').getByRole('heading', { name: section, exact: true }).click();
});

// The section's first list: on a rose's page, "Този месец" follows the guides with links of its own.
Then('в {текст} са връзките {текст}', async ({ page }, section: string, links: string) => {
  await expect(page.getByRole('region', { name: section, exact: true }).getByRole('list').first().getByRole('link')).toHaveText(names(links));
});

When('докосна връзката {текст} в {текст}', async ({ page }, name: string, section: string) => {
  await page.getByRole('region', { name: section, exact: true }).getByRole('link', { name, exact: true }).first().click();
});
