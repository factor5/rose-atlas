import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { When, Then } = createBdd(test);

const roses = (page: Page) => page.getByRole('list', { name: 'Рози' }).getByRole('listitem');
const rose = (page: Page, name: string) => roses(page).filter({ has: page.getByRole('heading', { name, exact: true }) });

Then('виждам {int} рози', async ({ page }, count: number) => {
  await expect(roses(page)).toHaveCount(count);
});

Then('първата роза е {текст}', async ({ page }, name: string) => {
  await expect(roses(page).first().getByRole('heading')).toHaveText(name);
});

Then('всяка роза има снимка', async ({ page }) => {
  for (const card of await roses(page).all()) {
    const name = await card.getByRole('heading').textContent();
    await expect(card.getByRole('img', { name: name!, exact: true })).toHaveCount(1);
  }
});

When('докосна розата {текст}', async ({ page }, name: string) => {
  await rose(page, name).getByRole('link').click();
});

When('се върна назад', async ({ page }) => {
  await page.goBack();
});

Then('розата {текст} се вижда на екрана', async ({ page }, name: string) => {
  await expect(rose(page, name)).toBeInViewport();
});

When('докосна връзката {текст}', async ({ page }, name: string) => {
  await page.getByRole('link', { name, exact: true }).click();
});

When('докосна връзката {текст} над розата', async ({ page }, name: string) => {
  await page.getByRole('main').getByRole('link', { name, exact: true }).click();
});

When('докосна бутона {текст}', async ({ page }, name: string) => {
  await page.getByRole('button', { name, exact: true }).click();
});

Then('виждам {текст}', async ({ page }, text: string) => {
  await expect(page.getByRole('main').getByText(text, { exact: true }).first()).toBeVisible();
});

Then('в {текст} пише {текст}: {текст}', async ({ page }, section: string, label: string, value: string) => {
  const facts = page.getByRole('region', { name: section });
  await expect(facts.locator(`dt:text-is("${label}") + dd`)).toHaveText(value);
});

Then('в {текст} пише {текст}', async ({ page }, section: string, text: string) => {
  await expect(page.getByRole('region', { name: section }).getByText(text).first()).toBeAttached();
});

Then('галерията има {int} снимки', async ({ page }, count: number) => {
  await expect(page.getByRole('region', { name: 'Снимки на розата' }).getByRole('img')).toHaveCount(count);
});

When('докосна първата снимка в галерията', async ({ page }) => {
  await page.getByRole('region', { name: 'Снимки на розата' }).getByRole('button').first().click();
});

Then('виждам снимката на цял екран', async ({ page }) => {
  await expect(page.getByRole('dialog', { name: 'Снимка на цял екран' })).toBeVisible();
});

Then('не виждам снимка на цял екран', async ({ page }) => {
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

Then('бутонът {текст} е неактивен и обяснява {текст}', async ({ page }, name: string, hint: string) => {
  const button = page.getByRole('main').getByRole('button', { name, exact: true });
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toHaveAccessibleDescription(hint);
});

Then('бутонът {текст} на розата {текст} е неактивен и обяснява {текст}', async ({ page }, name: string, roseName: string, hint: string) => {
  const button = rose(page, roseName).getByRole('button', { name, exact: true });
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toHaveAccessibleDescription(hint);
});

// A greyed-out button is tapped anyway (Playwright would otherwise wait for it to be enabled), to show nothing happens.
When('докосна неактивния бутон {текст}', async ({ page }, name: string) => {
  await page.getByRole('main').getByRole('button', { name, exact: true }).click({ force: true });
});

When('докосна неактивния бутон {текст} на розата {текст}', async ({ page }, name: string, roseName: string) => {
  await rose(page, roseName).getByRole('button', { name, exact: true }).click({ force: true });
});

// ---- Search and sort ----

const searchField = (page: Page) => page.getByRole('searchbox', { name: 'Търси роза' });

When('напиша {текст} в търсенето', async ({ page }, text: string) => {
  await searchField(page).fill(text);
});

Then('сред розите е {текст}', async ({ page }, name: string) => {
  await expect(rose(page, name)).toHaveCount(1);
});

Then('търсенето е празно', async ({ page }) => {
  await expect(searchField(page)).toHaveValue('');
});

Then('в търсенето пише {текст}', async ({ page }, text: string) => {
  await expect(searchField(page)).toHaveValue(text);
});

Then('последната роза е {текст}', async ({ page }, name: string) => {
  await expect(roses(page).last().getByRole('heading')).toHaveText(name);
});

// A choice in the filter sheet, tapped by its label as a person does.
When('избера {текст}', async ({ page }, label: string) => {
  await page.getByRole('dialog', { name: 'Филтри' }).getByText(label, { exact: true }).click();
});

// ---- Filters ----

const sheet = (page: Page) => page.getByRole('dialog', { name: 'Филтри' });
const activeFilters = (page: Page) => page.getByRole('list', { name: 'Избрани филтри' });

When('махна избора {текст}', async ({ page }, label: string) => {
  await sheet(page).getByText(label, { exact: true }).click();
});

When('сложа {текст} на {int}', async ({ page }, slider: string, value: number) => {
  await sheet(page).getByRole('slider', { name: slider, exact: true }).fill(String(value));
});

Then('виждам бутона {текст}', async ({ page }, name: string) => {
  await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
});

Then('виждам избран филтър {текст}', async ({ page }, label: string) => {
  await expect(activeFilters(page).getByRole('button', { name: `Махни „${label}“`, exact: true })).toBeVisible();
});

Then('няма избран филтър {текст}', async ({ page }, label: string) => {
  await expect(page.getByRole('button', { name: `Махни „${label}“`, exact: true })).toHaveCount(0);
});

Then('няма избрани филтри', async ({ page }) => {
  await expect(activeFilters(page)).toHaveCount(0);
});

When('махна филтъра {текст}', async ({ page }, label: string) => {
  await activeFilters(page).getByRole('button', { name: `Махни „${label}“`, exact: true }).click();
});

Then('групата {текст} се вижда във филтрите', async ({ page }, legend: string) => {
  await expect(sheet(page).getByRole('group', { name: legend, exact: true })).toBeInViewport();
});
