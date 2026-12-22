// "Мои снимки" (docs/specs/notes.md): her own photos of a rose in Имам я, and the last one on its card in Градина.
import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';
import { photoColour, photoFile } from './photos';

const { When, Then } = createBdd(test);

const gallery = (page: Page) => page.getByRole('main').getByRole('region', { name: 'Мои снимки', exact: true });
const thumbnails = (page: Page) => gallery(page).getByRole('button', { name: /^Моя снимка \d+ от \d+$/ });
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
});

/**
 * The colour in the middle of an image as shown, to tell which photo it is; null when it could not be read,
 * as when the photo has just uploaded and shows from Storage instead of the device.
 */
async function colourOf(page: Page, name: string) {
  const image = page.getByRole('list', { name: 'Рози в списъка' }).getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name, exact: true }) }).getByRole('img', { name, exact: true });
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
  const want = photoColour(n - 1);
  // WebP keeps colours only nearly.
  await expect.poll(async () => (await colourOf(page, name))?.every((c, i) => Math.abs(c - want[i]) <= 8)).toBe(true);
});
