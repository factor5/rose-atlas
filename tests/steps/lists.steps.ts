import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { Given, When, Then } = createBdd(test);

const card = (page: Page, name: string) =>
  page.getByRole('list', { name: /^Рози/ }).getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });

async function signIn(page: Page) {
  await page.goto('./#/profile');
  await page.getByRole('button', { name: 'Влез с Google', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Изход', exact: true })).toBeVisible();
}

/** Opens a list in Градина and reads its roses' names, in order. */
async function gardenList(page: Page, list: string) {
  await page.getByRole('navigation').getByRole('link', { name: 'Градина' }).click();
  await page.getByRole('radiogroup', { name: 'Списъци' }).getByRole('radio', { name: list, exact: true }).click();
  return page.getByRole('list', { name: 'Рози в списъка' }).getByRole('heading');
}

Given('съм влязла със същия профил и на друго устройство', async ({ secondDevice }) => {
  await signIn(await secondDevice.page());
});

When('докосна {текст} на розата {текст}', async ({ page }, button: string, rose: string) => {
  await card(page, rose).getByRole('button', { name: button, exact: true }).click();
});

When('от менюто {текст} на розата {текст} избера {текст}', async ({ page }, menu: string, rose: string, choice: string) => {
  await card(page, rose).getByRole('button', { name: menu, exact: true }).click();
  await page.getByRole('dialog', { name: rose }).getByRole('button', { name: choice, exact: true }).click();
  await expect(page.getByRole('dialog', { name: rose })).toHaveCount(0);
});

When('избера списъка {текст}', async ({ page }, list: string) => {
  await page.getByRole('radiogroup', { name: 'Списъци' }).getByRole('radio', { name: list, exact: true }).click();
});

When('мрежата се върне', async ({ context }) => {
  await context.setOffline(false);
});

Then('виждам известие {текст}', async ({ page }, text: string) => {
  await expect(page.getByRole('status').getByText(text, { exact: true })).toBeVisible();
});

Then('виждам прозорец {текст}', async ({ page }, title: string) => {
  await expect(page.getByRole('dialog', { name: title })).toBeVisible();
});

Then('виждам въпрос {текст}', async ({ page }, text: string) => {
  await expect(page.getByRole('dialog').filter({ hasText: text })).toBeVisible();
});

Then('сърцето на розата {текст} е пълно', async ({ page }, rose: string) => {
  await expect(card(page, rose).getByRole('button', { name: 'Любими', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

Then('сърцето на розата {текст} е празно', async ({ page }, rose: string) => {
  await expect(card(page, rose).getByRole('button', { name: 'Любими', exact: true })).toHaveAttribute('aria-pressed', 'false');
});

Then('розата {текст} има бутон {текст}', async ({ page }, rose: string, button: string) => {
  await expect(card(page, rose).getByRole('button', { name: button, exact: true })).toBeVisible();
});

Then('бутонът {текст} е натиснат', async ({ page }, name: string) => {
  await expect(page.getByRole('main').getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
});

Then('бутонът {текст} не е натиснат', async ({ page }, name: string) => {
  await expect(page.getByRole('main').getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'false');
});

Then('в „Градина“ в {текст} са розите {текст}', async ({ page }, list: string, names: string) => {
  await expect(await gardenList(page, list)).toHaveText(names.split(', '));
});

Then('в „Градина“ в {текст} няма рози', async ({ page }, list: string) => {
  await gardenList(page, list);
  await expect(page.getByRole('list', { name: 'Рози в списъка' })).toHaveCount(0);
});

Then('в „Градина“ виждам {текст}', async ({ page }, text: string) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Градина' }).click();
  await expect(page.getByRole('main').getByText(text, { exact: true })).toBeVisible();
});

Then('на другото устройство в „Градина“ в {текст} са розите {текст}', async ({ secondDevice }, list: string, names: string) => {
  await expect(await gardenList(await secondDevice.page(), list)).toHaveText(names.split(', '));
});
