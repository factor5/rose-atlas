import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { Given, Then } = createBdd(test);

Given('имам профил в Google с достъп до приложението', async ({ googleAccount }) => {
  await googleAccount.allow();
});

Given('имам профил в Google без достъп до приложението', async () => {
  // No allow-list document: the account is new and the emulator knows nothing about it.
});

Given('съм влязла с профила си в Google', async ({ page, googleAccount }) => {
  await googleAccount.allow();
  await page.goto('./#/profile');
  await page.getByRole('button', { name: 'Влез с Google', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Изход', exact: true })).toBeVisible();
});

Then('виждам поздрава с бутон {текст}', async ({ page }, name: string) => {
  await expect(page.getByRole('main').getByText('Влез, за да пазиш любимите си рози', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
});

Then('не виждам поздрава', async ({ page }) => {
  await expect(page.getByRole('navigation')).toBeVisible();
  await expect(page.getByRole('button', { name: 'По-късно', exact: true })).toHaveCount(0);
});

Then('в „Профил“ виждам името и имейла си', async ({ page, googleAccount }) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Профил' }).click();
  await expect(page.getByRole('main').getByText(googleAccount.name, { exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByText(googleAccount.email, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Изход', exact: true })).toBeVisible();
});

Then('не съм влязла', async ({ page, googleAccount }) => {
  await expect(page.getByRole('button', { name: 'Влез с Google', exact: true })).toBeVisible();
  await expect(page.getByText(googleAccount.email, { exact: true })).toHaveCount(0);
});

Then('виждам съобщение {текст}', async ({ page }, text: string) => {
  await expect(page.getByRole('alert')).toHaveText(text);
});
