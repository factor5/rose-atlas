import { expect, type Page } from '@playwright/test';
import { createBdd, type DataTable } from 'playwright-bdd';
import { test } from './fixtures';
import { KEPT_KEY } from '../../src/lib/weather';

const { Given, Then } = createBdd(test);

// Ruse, her place until she chooses another (src/lib/user/settings.ts, not imported: it reads the texts).
const RUSE = { latitude: 43.85, longitude: 25.97, timezone: 'Europe/Sofia' };

// The forecast's days as the scenarios name them, counted from the scenario's date (15 June 2026 unless a step
// moves it).
const OFFSETS: Record<string, number> = { 'преди 4 дни': -4, 'преди 3 дни': -3, 'преди 2 дни': -2, вчера: -1, днес: 0, утре: 1 };
const today = new WeakMap<Page, { month: number; day: number }>();
const dayOf = (page: Page, name: string) => {
  const { month, day } = today.get(page) ?? { month: 6, day: 15 };
  return new Date(Date.UTC(2026, month - 1, day + OFFSETS[name])).toISOString().slice(0, 10);
};
const FORECAST = /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?/;

/** The table's days (ден | до °C | дъжд мм) as Open-Meteo answers them. */
function answerOf(page: Page, table: DataTable) {
  const rows = table.hashes();
  return {
    daily: {
      time: rows.map((r) => dayOf(page, r['ден'])),
      temperature_2m_max: rows.map((r) => Number(r['до °C'].replace(',', '.'))),
      rain_sum: rows.map((r) => Number(r['дъжд мм'].replace(',', '.'))),
    },
  };
}

/** How many times the app asked for the forecast in this scenario. */
const asked = new WeakMap<Page, number>();

Given('прогнозата за времето в Русе е:', async ({ page }, table: DataTable) => {
  const answer = answerOf(page, table);
  await page.context().route(FORECAST, (route) => {
    const url = new URL(route.request().url());
    const forRuse = url.searchParams.get('latitude') === String(RUSE.latitude) && url.searchParams.get('longitude') === String(RUSE.longitude);
    return forRuse
      ? route.fulfill({ json: answer, headers: { 'access-control-allow-origin': '*' } })
      : route.abort('internetdisconnected');
  });
});

Given('прогнозата за времето не идва', async ({ page }) => {
  asked.set(page, 0);
  await page.context().route(FORECAST, (route) => {
    asked.set(page, (asked.get(page) ?? 0) + 1);
    return route.abort('internetdisconnected');
  });
});

Given('на телефона е запазена прогноза за Русе отпреди {int} часа:', async ({ page }, hours: number, table: DataTable) => {
  const { daily } = answerOf(page, table);
  const kept = {
    place: { latitude: RUSE.latitude, longitude: RUSE.longitude, timezone: RUSE.timezone },
    fetchedAt: Date.parse('2026-06-15T10:00:00+03:00') - hours * 3_600_000,
    days: daily.time.map((date, i) => ({ date, maxTemp: daily.temperature_2m_max[i], rain: daily.rain_sum[i] })),
  };
  await page.context().addInitScript(([key, value]) => localStorage.setItem(key, value), [KEPT_KEY, JSON.stringify(kept)]);
});

Given('днес е {int} януари 2026 г.', async ({ page }, day: number) => {
  today.set(page, { month: 1, day });
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 0, day, 8)));
});

const card = (page: Page) => page.getByRole('region', { name: 'Поливане днес', exact: true });

Then('картата „Поливане днес“ е за {текст} и съветва {текст}', async ({ page }, place: string, advice: string) => {
  await expect(card(page).getByText(advice, { exact: true })).toBeVisible();
  await expect(card(page).getByText(place, { exact: true })).toBeVisible();
  await expect(card(page).getByRole('link', { name: 'Времето: Open-Meteo', exact: true })).toBeVisible();
});

Then('в картата „Поливане днес“ пише {текст}', async ({ page }, text: string) => {
  await expect(card(page).getByText(text, { exact: true })).toBeVisible();
});

Then('в картата „Поливане днес“ не пише {текст}', async ({ page }, text: string) => {
  await expect(card(page)).toBeVisible();
  await expect(card(page).getByText(text)).toHaveCount(0);
});

Then('след опита за прогноза не виждам картата „Поливане днес“', async ({ page }) => {
  await expect.poll(() => asked.get(page) ?? 0).toBeGreaterThan(0);
  await expect(page.getByRole('region', { name: 'Сезонен съвет', exact: true })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
});

Then('не виждам картата „Поливане днес“', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Сезонен съвет', exact: true })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
});
