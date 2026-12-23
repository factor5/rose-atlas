import { expect, type Page } from '@playwright/test';
import { createBdd, type DataTable } from 'playwright-bdd';
import { test } from './fixtures';

const { When, Then } = createBdd(test);

/** The calendar's month: the part of the page with "‹" and "›". */
const month = (page: Page) => page.getByRole('region').filter({ has: page.getByRole('button', { name: 'Следващ месец', exact: true }) });
const tasks = (page: Page) => month(page).getByRole('list').getByRole('listitem');
const task = (page: Page, text: string) => tasks(page).filter({ hasText: text });
const calendarCard = (page: Page, title: string) => page.getByRole('main').getByRole('link').filter({ has: page.getByRole('heading', { name: title, exact: true }) });

Then('картата {текст} показва {текст} и {текст}', async ({ page }, title: string, when: string, text: string) => {
  await expect(calendarCard(page, title)).toContainText(when);
  await expect(calendarCard(page, title)).toContainText(text);
});

When('докосна картата {текст}', async ({ page }, title: string) => {
  await calendarCard(page, title).click();
});

Then('календарът е на месец {текст}', async ({ page }, name: string) => {
  await expect(month(page).getByRole('heading', { level: 2 })).toHaveText(name);
});

// One task a row: tasks have commas in them.
Then('задачите за {текст} са:', async ({ page }, name: string, rows: DataTable) => {
  await expect(month(page).getByRole('heading', { level: 2 })).toHaveText(name);
  const texts = rows.raw().map(([text]) => text);
  await expect(tasks(page)).toHaveCount(texts.length);
  await expect(tasks(page)).toContainText(texts);
});

Then('първата задача е {текст}', async ({ page }, text: string) => {
  await expect(tasks(page).first()).toContainText(text);
});

Then('задачата {текст} е с {текст}', async ({ page }, text: string, label: string) => {
  await expect(task(page, text)).toContainText(label);
});

When('докосна статията {текст} на задачата {текст}', async ({ page }, title: string, text: string) => {
  await task(page, text).getByRole('link', { name: title, exact: true }).click();
});

// A sideways swipe from right to left, as a finger would, moves to the next month.
When('плъзна месеца наляво', async ({ page }) => {
  const box = (await month(page).getByRole('list').boundingBox())!;
  const y = box.y + Math.min(box.height / 2, 40);
  await page.mouse.move(box.x + box.width * 0.8, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, y + 5, { steps: 5 });
  await page.mouse.up();
});

const thisMonth = (page: Page) => page.getByRole('list', { name: 'Този месец', exact: true }).getByRole('listitem');

Then('в „Този месец“ са задачите:', async ({ page }, rows: DataTable) => {
  const texts = rows.raw().map(([text]) => text);
  await expect(thisMonth(page)).toHaveCount(texts.length);
  await expect(thisMonth(page)).toContainText(texts);
});

Then('в „Този месец“ има задача {текст}', async ({ page }, text: string) => {
  await expect(thisMonth(page).filter({ hasText: text })).toHaveCount(1);
});
