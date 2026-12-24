import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { Given, When, Then } = createBdd(test);

const DARK_BACKGROUND = 'rgb(26, 21, 23)';
const LIGHT_BACKGROUND = 'rgb(251, 247, 244)';

Given('отварям приложението', async ({ page }) => {
  await page.goto('./');
});

Given('отварям приложението на адрес {текст}', async ({ page }, hash: string) => {
  await page.goto(`./${hash}`);
});

Given('телефонът е с тъмна тема', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
});

Given('телефонът е със светла тема', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
});

// For scenario outlines that run in both themes: „светла“ or „тъмна“.
Given('телефонът е в {текст} тема', async ({ page }, theme: string) => {
  if (theme !== 'светла' && theme !== 'тъмна') throw new Error(`no such theme: ${theme}`);
  await page.emulateMedia({ colorScheme: theme === 'тъмна' ? 'dark' : 'light' });
});

When('докосна раздела {текст}', async ({ page }, tab: string) => {
  await page.getByRole('navigation').getByRole('link', { name: tab }).click();
});

When('избера тема {текст}', async ({ page }, theme: string) => {
  await page.getByRole('radio', { name: theme }).click();
});

When('презаредя приложението', async ({ page }) => {
  await page.reload();
});

Then('виждам екран {текст}', async ({ page }, title: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
});

Then('разделът {текст} е избран', async ({ page }, tab: string) => {
  const nav = page.getByRole('navigation');
  await expect(nav.getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page');
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
});

Then('приложението е в тъмна тема', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND);
});

Then('приложението е в светла тема', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', LIGHT_BACKGROUND);
});

Then('в „Профил“ е избрана тема {текст}', async ({ page }, theme: string) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Профил' }).click();
  await expect(page.getByRole('radio', { name: theme })).toHaveAttribute('aria-checked', 'true');
});

// „Опитай пак“ (docs/specs/polish.md): the page's first request for the data file fails as if offline; the next
// one reaches the app's own file. Only the page's requests are caught, not the service worker's.
Given('{word} не се зарежда/зареждат при първия опит', async ({ page }, what: string) => {
  const file = { каталогът: 'catalogue.json', съветите: 'guides.json' }[what];
  if (!file) throw new Error(`Unknown data: ${what}`);
  await page.route(`**/data/${file}`, (route) => route.abort('internetdisconnected'), { times: 1 });
});

// The scenarios run with "reduce motion" on (playwright.config.ts); this one turns it off, so the animations run.
Given('телефонът не намалява движението', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
});
