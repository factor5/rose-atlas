import { test as base } from 'playwright-bdd';

// A stand-in for every Wikimedia Commons photo, so tests never need the network (tests/README.md).
// Commons sends CORS headers, and the app asks for photos with crossorigin, so the stand-in does too.
const PHOTO = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
<rect width="400" height="500" fill="#e8c6cf"/><circle cx="200" cy="230" r="90" fill="#b23a5b"/></svg>`;

// Every scenario starts with a fresh browser context (no stored theme, no service worker)
// and a fixed clock, so nothing depends on the day the tests run.
export const test = base.extend<{ fixedClock: void; commonsPhotos: void }>({
  fixedClock: [
    async ({ page }, use) => {
      await page.clock.setFixedTime(new Date('2026-06-15T10:00:00+03:00'));
      await use();
    },
    { auto: true },
  ],
  commonsPhotos: [
    async ({ context }, use) => {
      await context.route(/^https:\/\/(upload|thumb)\.wikimedia\.org\//, (route) =>
        route.fulfill({ contentType: 'image/svg+xml', headers: { 'access-control-allow-origin': '*' }, body: PHOTO }),
      );
      await use();
    },
    { auto: true },
  ],
});
