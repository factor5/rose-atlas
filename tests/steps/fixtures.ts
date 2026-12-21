import { test as base } from 'playwright-bdd';

// Every scenario starts with a fresh browser context (no stored theme, no service worker)
// and a fixed clock, so nothing depends on the day the tests run.
export const test = base.extend<{ fixedClock: void }>({
  fixedClock: [
    async ({ page }, use) => {
      await page.clock.setFixedTime(new Date('2026-06-15T10:00:00+03:00'));
      await use();
    },
    { auto: true },
  ],
});
