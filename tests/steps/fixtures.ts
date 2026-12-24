import { randomUUID } from 'node:crypto';
import type { BrowserContext, Page } from '@playwright/test';
import { test as base } from 'playwright-bdd';
import { EMULATOR_HOST, EMULATOR_PORTS, EMULATOR_PROJECT_ID } from '../../src/lib/user/emulator';

// A stand-in for every Wikimedia Commons photo, so tests never need the network (tests/README.md).
// Commons sends CORS headers, and the app asks for photos with crossorigin, so the stand-in does too.
const PHOTO = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
<rect width="400" height="500" fill="#e8c6cf"/><circle cx="200" cy="230" r="90" fill="#b23a5b"/></svg>`;

/** The Google account a scenario signs in with: made up by the Auth emulator, new for every scenario. */
export interface GoogleAccount {
  email: string;
  name: string;
  /** Lets the account in: the hand-made allow-list document, written past the rules like the console does. */
  allow(): Promise<void>;
}

/** A second device signed in to the same account, for changes that should reach it. */
export interface SecondDevice {
  /** Opens the app there, signed in; the same page on later calls. */
  page(): Promise<Page>;
}

const FIXED_TIME = new Date('2026-06-15T10:00:00+03:00');

const FIRESTORE = `http://${EMULATOR_HOST}:${EMULATOR_PORTS.firestore}/v1/projects/${EMULATOR_PROJECT_ID}/databases/(default)/documents`;

// Every scenario starts with a fresh browser context (no stored theme, no service worker)
// and a fixed clock, so nothing depends on the day the tests run. The welcome screen is passed as if
// "По-късно" had been chosen, except in scenarios tagged @първо-отваряне.
export const test = base.extend<{
  fixedClock: void; commonsPhotos: void; noOpenMeteo: void; welcomeDone: void; googleAccount: GoogleAccount; secondDevice: SecondDevice;
}>({
  fixedClock: [
    async ({ page }, use) => {
      await page.clock.setFixedTime(FIXED_TIME);
      await use();
    },
    { auto: true },
  ],
  commonsPhotos: [
    async ({ context }, use) => {
      await standInPhotos(context);
      await use();
    },
    { auto: true },
  ],
  // Open-Meteo is answered only by the routes a scenario sets (places.steps.ts); anything else fails, as offline.
  noOpenMeteo: [
    async ({ context }, use) => {
      await blockOpenMeteo(context);
      await use();
    },
    { auto: true },
  ],
  welcomeDone: [
    async ({ context, $tags }, use) => {
      if (!$tags.includes('@първо-отваряне')) await passWelcome(context);
      await use();
    },
    { auto: true },
  ],
  // Scenarios run side by side against one emulator, so each gets its own account and never clears the others'.
  googleAccount: [
    async ({ context }, use) => {
      const email = `rose-${randomUUID().slice(0, 8)}@example.com`;
      const account = { email, name: 'Роза Петрова' };
      await useAccount(context, account);
      await use({
        ...account,
        async allow() {
          const response = await fetch(`${FIRESTORE}/allowed/${email}`, {
            method: 'PATCH',
            headers: { Authorization: 'Bearer owner', 'content-type': 'application/json' },
            body: '{"fields":{}}',
          });
          if (!response.ok) throw new Error(`allow-list: ${response.status} ${await response.text()}`);
        },
      });
    },
    { auto: true },
  ],
  // Another browser with the same device settings, its own storage and the same Google account.
  secondDevice: async ({ browser, googleAccount, $testInfo }, use) => {
    let context: BrowserContext | undefined;
    let page: Page | undefined;
    await use({
      async page() {
        if (page) return page;
        const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, timezoneId, baseURL, reducedMotion } = $testInfo.project.use;
        context = await browser.newContext({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, timezoneId, baseURL, reducedMotion });
        await standInPhotos(context);
        await blockOpenMeteo(context);
        await passWelcome(context);
        await useAccount(context, { email: googleAccount.email, name: googleAccount.name });
        page = await context.newPage();
        await page.clock.setFixedTime(FIXED_TIME);
        return page;
      },
    });
    await context?.close();
  },
});

/** As if "По-късно" had been chosen on the welcome screen. */
async function passWelcome(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => localStorage.setItem('welcome', 'done'));
}

/** „Влез с Google“ signs in with this made-up account (src/lib/user/firebase.ts). */
async function useAccount(context: BrowserContext, account: { email: string; name: string }): Promise<void> {
  await context.addInitScript((value) => Object.assign(globalThis, { emulatorGoogleAccount: value }), account);
}

async function standInPhotos(context: BrowserContext): Promise<void> {
  await context.route(/^https:\/\/(upload|thumb)\.wikimedia\.org\//, (route) =>
    route.fulfill({ contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: PHOTO }),
  );
}

/** Open-Meteo's hosts; tests never reach them. */
export const OPEN_METEO = /^https:\/\/[a-z-]+\.open-meteo\.com\//;

async function blockOpenMeteo(context: BrowserContext): Promise<void> {
  await context.route(OPEN_METEO, (route) => route.abort('internetdisconnected'));
}
