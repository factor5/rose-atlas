import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';
import { RUSE_SPRING } from '../../src/lib/guides/calendar';

const { Given, When, Then } = createBdd(test);

// The places the made-up geocoding answers know, as Open-Meteo gives them.
const PLACES: Record<string, { admin1: string; latitude: number; longitude: number }> = {
  София: { admin1: 'София-град', latitude: 42.69751, longitude: 23.32415 },
  Варна: { admin1: 'Варна', latitude: 43.21667, longitude: 27.91667 },
};

/** Open-Meteo's geocoding answers `name` (for any search), and its climate API `climate`, or fails. */
async function openMeteo(page: Page, name: string, climate: object | null) {
  const place = PLACES[name];
  await page.context().route(/^https:\/\/geocoding-api\.open-meteo\.com\//, (route) => route.fulfill({
    json: { results: [{ id: 1, name, country: 'България', timezone: 'Europe/Sofia', ...place }] },
    headers: { 'access-control-allow-origin': '*' },
  }));
  await page.context().route(/^https:\/\/climate-api\.open-meteo\.com\//, (route) => (climate
    ? route.fulfill({ json: climate, headers: { 'access-control-allow-origin': '*' } })
    : route.fulfill({ status: 500, body: 'error', headers: { 'access-control-allow-origin': '*' } })));
}

Given('търсенето на места намира {текст}, с пролет {int} °C по-студена от тази в Русе', async ({ page }, name: string, colder: number) => {
  await openMeteo(page, name, { daily: { time: ['1991-03-01', '2020-05-31'], temperature_2m_mean: [RUSE_SPRING - colder, RUSE_SPRING - colder] } });
});

Given('търсенето на места намира {текст}, но не и климата там', async ({ page }, name: string) => {
  await openMeteo(page, name, null);
});

const sheet = (page: Page) => page.getByRole('dialog', { name: 'Място', exact: true });

When('докосна реда {текст}', async ({ page }, name: string) => {
  await page.getByRole('region', { name, exact: true }).getByRole('button').first().click();
});

When('потърся място {текст}', async ({ page }, text: string) => {
  await sheet(page).getByRole('searchbox', { name: 'Търси град или село', exact: true }).fill(text);
});

When('избера мястото {текст}', async ({ page }, name: string) => {
  await sheet(page).getByRole('list', { name: 'Места', exact: true }).getByRole('button').filter({ hasText: name }).first().click();
});

When('избера срок {текст}', async ({ page }, name: string) => {
  await sheet(page).getByRole('radio', { name, exact: true }).click();
});

Then('избраният срок е {текст}', async ({ page }, name: string) => {
  await expect(sheet(page).getByRole('radio', { name, exact: true })).toHaveAttribute('aria-checked', 'true');
});

async function placeIs(page: Page, place: string, shift: string) {
  const section = page.getByRole('region', { name: 'Място', exact: true });
  await expect(section.getByText(place, { exact: true })).toBeVisible();
  await expect(section.getByText(shift, { exact: true })).toBeVisible();
}

Then('мястото в „Профил“ е {текст} с {текст}', async ({ page }, place: string, shift: string) => placeIs(page, place, shift));
Then('мястото в „Профил“ е {текст} със {текст}', async ({ page }, place: string, shift: string) => placeIs(page, place, shift));

Then('на другото устройство мястото в „Профил“ е {текст} с {текст}', async ({ secondDevice }, place: string, shift: string) => {
  const page = await secondDevice.page();
  await page.goto('./#/profile');
  await placeIs(page, place, shift);
});
