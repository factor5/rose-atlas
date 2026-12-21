import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { Given, When, Then } = createBdd(test);

type Manifest = { name: string; lang: string; icons: { sizes: string; purpose?: string }[] };

async function manifest(page: import('@playwright/test').Page): Promise<Manifest> {
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href, 'the page links a manifest').toBeTruthy();
  const response = await page.request.get(new URL(href!, page.url()).href);
  expect(response.ok()).toBe(true);
  return response.json();
}

Then('манифестът се казва {текст} и е на български', async ({ page }, name: string) => {
  const m = await manifest(page);
  expect(m.name).toBe(name);
  expect(m.lang).toBe('bg');
});

Then('манифестът има икони 192 и 512 пиксела, и икона за адаптивна форма', async ({ page }) => {
  const m = await manifest(page);
  const sizes = m.icons.map((icon) => icon.sizes);
  expect(sizes).toContain('192x192');
  expect(sizes).toContain('512x512');
  expect(m.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
});

Given('приложението е готово за работа без мрежа', async ({ page }) => {
  // The service worker has installed (the app shell is cached) and controls the page.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
});

When('мрежата изчезне', async ({ context }) => {
  await context.setOffline(true);
});
