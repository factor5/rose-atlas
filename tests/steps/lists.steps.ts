import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type SecondDevice } from './fixtures';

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

// ---- Градина: a rose's fields, search and sort ----

const gardenRoses = (page: Page) => page.getByRole('list', { name: 'Рози в списъка' }).getByRole('heading');
const sortField = (page: Page) => page.getByRole('main').getByLabel('Подреди', { exact: true });
// Prices show with a no-break space before "€"; the scenarios write an ordinary one.
const plain = (text: string) => text.replace(/\u00a0/g, ' ');

When('отворя розата {текст} в „Градина“ в {текст}', async ({ page }, rose: string, list: string) => {
  await (await gardenList(page, list)).getByText(rose, { exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(rose);
});

// The list's card on a rose's page: „Редактирай“ opens its sheet (docs/specs/rose-page-and-own-photos.md).
When('редактирам {текст}', async ({ page }, card: string) => {
  await page.getByRole('button', { name: `Редактирай „${card}“`, exact: true }).click();
  await expect(page.getByRole('dialog', { name: card })).toBeVisible();
});

Then('прозорецът {текст} е затворен', async ({ page }, title: string) => {
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0);
});

// Fills a field, then moves on from it, as a person does.
When('попълня {текст} с {текст}', async ({ page }, label: string, value: string) => {
  const field = page.getByRole('main').getByLabel(label, { exact: true });
  await field.fill(value);
  await field.blur();
});

async function fieldIs(page: Page, label: string, value: string) {
  const field = page.getByRole('main').getByLabel(label, { exact: true });
  await expect.poll(async () => plain(await field.inputValue())).toBe(value);
}

/** A field in the list's card: its value as shown, or the address of its link. */
async function shownFieldIs(page: Page, label: string, value: string) {
  const shown = page.getByRole('main').locator(`dt:text-is("${label}") + dd`);
  if (/^https?:/.test(value)) await expect(shown.getByRole('link')).toHaveAttribute('href', value);
  else await expect.poll(async () => plain(await shown.innerText())).toBe(value);
}

/** The priority in Искам я's card, as stars. */
async function priorityIs(page: Page, stars: string) {
  await expect(page.getByRole('main').locator('dt:text-is("Приоритет") + dd').getByRole('img', { name: stars, exact: true }))
    .toBeVisible();
}

/** The other device, on a rose's page in Градина. */
async function otherDeviceAt(secondDevice: SecondDevice, rose: string, list: string) {
  const page = await secondDevice.page();
  await (await gardenList(page, list)).getByText(rose, { exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(rose);
  return page;
}

Then('полето {текст} е {текст}', async ({ page }, label: string, value: string) => {
  await fieldIs(page, label, value);
});

Then('на другото устройство при розата {текст} в {текст} полето {текст} е {текст}',
  async ({ secondDevice }, rose: string, list: string, label: string, value: string) => {
    await shownFieldIs(await otherDeviceAt(secondDevice, rose, list), label, value);
  });

Then('на другото устройство при розата {текст} в {текст} приоритетът е {текст}',
  async ({ secondDevice }, rose: string, list: string, stars: string) => {
    await priorityIs(await otherDeviceAt(secondDevice, rose, list), stars);
  });

When('избера приоритет {текст}', async ({ page }, stars: string) => {
  await page.getByRole('radiogroup', { name: 'Приоритет' }).getByRole('radio', { name: stars, exact: true }).click();
});

Then('приоритетът е {текст}', async ({ page }, stars: string) => {
  await priorityIs(page, stars);
});

Then('виждам връзката {текст}', async ({ page }, name: string) => {
  await expect(page.getByRole('main').getByRole('link', { name, exact: true })).toBeVisible();
});

Then('не виждам {текст}', async ({ page }, text: string) => {
  await expect(page.getByRole('main').getByText(text, { exact: true })).toHaveCount(0);
});

When('потърся в списъка {текст}', async ({ page }, text: string) => {
  await page.getByRole('searchbox', { name: 'Търси в списъка' }).fill(text);
});

When('подредя списъка {текст}', async ({ page }, sort: string) => {
  await sortField(page).selectOption({ label: sort });
});

Then('в списъка са розите {текст}', async ({ page }, names: string) => {
  await expect(gardenRoses(page)).toHaveText(names.split(', '));
});

Then('подреждането предлага {текст}', async ({ page }, sorts: string) => {
  await expect(sortField(page).locator('option')).toHaveText(sorts.split(', '));
});

// ---- Her own roses ----

const openSheet = (page: Page) => page.getByRole('dialog');

When('избера клас {текст}', async ({ page }, name: string) => {
  await openSheet(page).getByLabel('Клас', { exact: true }).selectOption({ label: name });
});

// A colour or a list in the sheet, tapped by its label as a person does.
When('отбележа {текст}', async ({ page }, label: string) => {
  await openSheet(page).getByText(label, { exact: true }).click();
});

When('добавя своя роза {текст} в {текст}', async ({ page }, name: string, list: string) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Градина' }).click();
  await page.getByRole('button', { name: 'Добави роза', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Нова роза' });
  await sheet.getByLabel('Име', { exact: true }).fill(name);
  await sheet.getByText(list, { exact: true }).click();
  await sheet.getByRole('button', { name: 'Запази', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
});

Then('търсенето в списъка е празно', async ({ page }) => {
  await expect(page.getByRole('searchbox', { name: 'Търси в списъка' })).toHaveValue('');
});
