// "Мои снимки" (docs/specs/notes.md, docs/specs/rose-page-and-own-photos.md): her own photos of a rose, and her
// main one on its card in Градина; her own rose's photos in the sheet and at the top of its page.
import { expect, type Locator, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';
import { photoColour, photoFile } from './photos';

const { When, Then } = createBdd(test);

const gallery = (page: Page) => page.getByRole('main').getByRole('region', { name: 'Мои снимки', exact: true });
const thumbnails = (page: Page) =>
  gallery(page).getByRole('button', { name: /^Моя снимка \d+ от \d+(, основна снимка)?(, чака връзка)?$/ });
/** How many photos each page has picked so far, so each new one has a colour of its own. */
const picked = new WeakMap<Page, number>();

When('добавя {int} снимки в „Мои снимки“', async ({ page }, count: number) => {
  const before = await thumbnails(page).count();
  const first = picked.get(page) ?? 0;
  picked.set(page, first + count);
  const chooser = page.waitForEvent('filechooser');
  await gallery(page).getByRole('button', { name: 'Снимка', exact: true }).click();
  await (await chooser).setFiles(Array.from({ length: count }, (_, i) => photoFile(first + i)));
  await expect(thumbnails(page)).toHaveCount(before + count);
});

When('отворя моя снимка {int}', async ({ page }, n: number) => {
  await thumbnails(page).nth(n - 1).click();
});

Then('в „Мои снимки“ има {int} снимки', async ({ page }, count: number) => {
  await expect(thumbnails(page)).toHaveCount(count);
});

Then('в „Мои снимки“ не мога да добавям', async ({ page }) => {
  await expect(gallery(page)).toBeVisible();
  await expect(gallery(page).getByRole('button', { name: 'Снимка', exact: true })).toHaveCount(0);
  await expect(gallery(page).getByRole('button', { name: 'Махни снимката', exact: true })).toHaveCount(0);
});

Then('моя снимка {int} е основната', async ({ page }, n: number) => {
  await expect(thumbnails(page).nth(n - 1)).toHaveAccessibleName(/, основна снимка/);
  await expect(gallery(page).getByRole('button', { name: /, основна снимка/ })).toHaveCount(1);
});

// Her photos stand by when she added them, which the server settles a moment after each is added: this waits for
// that before a step picks one by its place.
Then('моя снимка {int} е снимката ми {int}', async ({ page }, place: number, n: number) => {
  await shows(thumbnails(page).nth(place - 1).getByRole('img'), n);
});

/** A rose's card image in Градина. */
const cardImage = (page: Page, name: string) => page.getByRole('list', { name: 'Рози в списъка' }).getByRole('listitem')
  .filter({ has: page.getByRole('heading', { name, exact: true }) }).getByRole('img', { name, exact: true });

/** Whether an image shows the `n`-th photo picked (from 1); WebP keeps colours only nearly. */
async function shows(image: Locator, n: number) {
  const want = photoColour(n - 1);
  await expect.poll(async () => (await colourOf(image))?.every((c, i) => Math.abs(c - want[i]) <= 8)).toBe(true);
}

/**
 * The colour in the middle of an image as shown, to tell which photo it is; null when it could not be read,
 * as when the photo has just uploaded and shows from Storage instead of the device.
 */
async function colourOf(image: Locator) {
  await expect(image).toBeVisible();
  return image.evaluate(async (img: HTMLImageElement) => {
    try {
      const bitmap = await createImageBitmap(await (await fetch(img.src)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      return [...context.getImageData(bitmap.width >> 1, bitmap.height >> 1, 1, 1).data.slice(0, 3)];
    } catch {
      return null;
    }
  });
}

Then('на картата на {текст} е снимката ми {int}', async ({ page }, name: string, n: number) => {
  await shows(cardImage(page, name), n);
});

const openDialog = (page: Page) => page.getByRole('dialog');
const dialogPhotos = (page: Page) => openDialog(page).getByRole('img', { name: /^Снимка \d+ от \d+$/ });

When('в прозореца избера {int} снимки', async ({ page }, count: number) => {
  await pickInDialog(page, count, (await dialogPhotos(page).count()) + count);
});

// The sheet takes up to 10 at a time: the rest of a larger pick is left out.
When('в прозореца избера {int} снимки наведнъж', async ({ page }, count: number) => {
  await pickInDialog(page, count, Math.min(10, (await dialogPhotos(page).count()) + count));
});

Then('в прозореца има {int} снимки', async ({ page }, count: number) => {
  await expect(dialogPhotos(page)).toHaveCount(count);
});

Then('в прозореца не може да се добавят още снимки', async ({ page }) => {
  await expect(openDialog(page).getByRole('button', { name: 'Снимка', exact: true })).toHaveCount(0);
});

async function pickInDialog(page: Page, count: number, expected: number) {
  const first = picked.get(page) ?? 0;
  picked.set(page, first + count);
  const chooser = page.waitForEvent('filechooser');
  await openDialog(page).getByRole('button', { name: 'Снимка', exact: true }).click();
  await (await chooser).setFiles(Array.from({ length: count }, (_, i) => photoFile(first + i)));
  await expect(dialogPhotos(page)).toHaveCount(expected);
}

When('махна снимка {int} в прозореца', async ({ page }, n: number) => {
  const before = await dialogPhotos(page).count();
  await openDialog(page).getByRole('button', { name: 'Махни снимката', exact: true }).nth(n - 1).click();
  await expect(dialogPhotos(page)).toHaveCount(before - 1);
});

When('махна моя снимка {int}', async ({ page }, n: number) => {
  await gallery(page).getByRole('button', { name: 'Махни снимката', exact: true }).nth(n - 1).click();
});

const pageTop = (page: Page) => page.getByRole('main').getByRole('region', { name: 'Снимки на розата', exact: true });

Then('горе на страницата има {int} снимки', async ({ page }, count: number) => {
  await expect(pageTop(page).getByRole('button')).toHaveCount(count);
});

Then('горе на страницата първа е снимката ми {int}', async ({ page }, n: number) => {
  await shows(pageTop(page).getByRole('img').first(), n);
});

When('в прозореца направя снимка {int} основна', async ({ page }, n: number) => {
  const star = openDialog(page).getByRole('button', { name: `Основна снимка ${n}`, exact: true });
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
});

Then('в прозореца снимка {int} е основната', async ({ page }, n: number) => {
  await expect(openDialog(page).getByRole('button', { name: `Основна снимка ${n}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(openDialog(page).getByRole('button', { name: /^Основна снимка \d+$/, pressed: true })).toHaveCount(1);
});

Then('в прозореца снимка {int} не е основната', async ({ page }, n: number) => {
  await expect(openDialog(page).getByRole('button', { name: `Основна снимка ${n}`, exact: true })).toHaveAttribute('aria-pressed', 'false');
});

Then('горе на страницата няма снимки', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(pageTop(page)).toHaveCount(0);
});

Then('на картата на {текст} има моя снимка', async ({ page }, name: string) => {
  await expect.poll(async () => (await colourOf(cardImage(page, name))) !== null).toBe(true);
});
