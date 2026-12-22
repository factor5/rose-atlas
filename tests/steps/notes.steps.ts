import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';
import { PHOTO_HEIGHT, PHOTO_WIDTH, photoFile } from './photos';

const { Given, When, Then } = createBdd(test);

const editor = (page: Page) => page.getByRole('dialog').filter({ has: page.getByRole('button', { name: 'Запази', exact: true }) });
const roseNotes = (page: Page) => page.getByRole('list', { name: 'Бележки за розата' }).getByRole('listitem');
const noteItem = (page: Page, text: string) => roseNotes(page).filter({ hasText: text });

async function write(page: Page, text: string, date?: string, type?: string) {
  await page.getByRole('button', { name: 'Бележка', exact: true }).click();
  const sheet = editor(page);
  if (date) await sheet.getByLabel('Дата', { exact: true }).fill(date);
  if (type) await sheet.getByText(type, { exact: true }).click();
  await sheet.getByLabel('Текст', { exact: true }).fill(text);
  await sheet.getByRole('button', { name: 'Запази', exact: true }).click();
  await expect(noteItem(page, text)).toBeVisible();
}

Given('съм написала бележка {текст} за тази роза', async ({ page }, text: string) => {
  await write(page, text);
});

Given('съм написала бележка {текст} от {текст} с вид {текст} за тази роза',
  async ({ page }, text: string, date: string, type: string) => {
    await write(page, text, date, type);
  });

When('напиша в бележката {текст}', async ({ page }, text: string) => {
  await editor(page).getByLabel('Текст', { exact: true }).fill(text);
});

When('сложа на бележката дата {текст}', async ({ page }, date: string) => {
  await editor(page).getByLabel('Дата', { exact: true }).fill(date);
});

When('отворя бележката {текст}', async ({ page }, text: string) => {
  await noteItem(page, text).getByRole('button', { name: text }).click();
});

When('отбележа вид {текст}', async ({ page }, type: string) => {
  await page.getByRole('group', { name: 'Вид бележка' }).getByText(type, { exact: true }).click();
});

Then('датата на бележката е {текст}', async ({ page }, date: string) => {
  await expect(editor(page).getByText(date, { exact: true })).toBeVisible();
});

Then('бележките за розата са {текст}', async ({ page }, texts: string) => {
  const notes = texts.split(', ');
  await expect(roseNotes(page)).toHaveCount(notes.length);
  await expect(roseNotes(page)).toContainText(notes);
});

Then('бележката {текст} е от {текст} и е {текст}', async ({ page }, text: string, date: string, type: string) => {
  const item = noteItem(page, text);
  await expect(item.getByText(date, { exact: true })).toBeVisible();
  await expect(item.getByText(type, { exact: true })).toBeVisible();
});

async function monthIs(page: Page, month: string, texts: string) {
  const notes = texts.split(', ');
  const items = page.getByRole('list', { name: month, exact: true }).getByRole('listitem');
  await expect(items).toHaveCount(notes.length);
  await expect(items).toContainText(notes);
}

Then('под {текст} са бележките {текст}', async ({ page }, month: string, texts: string) => {
  await monthIs(page, month, texts);
});

Then('виждам само месеците {текст}', async ({ page }, months: string) => {
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(months.split(', '));
});

Then('на другото устройство в „Дневник“ под {текст} са бележките {текст}',
  async ({ secondDevice }, month: string, texts: string) => {
    const page = await secondDevice.page();
    await page.getByRole('navigation').getByRole('link', { name: 'Градина' }).click();
    await page.getByRole('radiogroup', { name: 'Списъци' }).getByRole('radio', { name: 'Дневник', exact: true }).click();
    await monthIs(page, month, texts);
  });

const editorPhotos = (page: Page) => editor(page).getByRole('list', { name: 'Снимки', exact: true }).getByRole('listitem');
const thumbnails = (page: Page, text: string) => noteItem(page, text).getByRole('button', { name: /^Снимка \d от \d$/ });

When('добавя {int} снимки от телефона', async ({ page }, count: number) => {
  const chooser = page.waitForEvent('filechooser');
  await editor(page).getByRole('button', { name: 'Снимка', exact: true }).click();
  await (await chooser).setFiles(Array.from({ length: count }, (_, i) => photoFile(i)));
  await expect(editorPhotos(page)).toHaveCount(Math.min(count, 4));
  await expect(editor(page).getByRole('button', { name: 'Запази', exact: true })).toBeEnabled();
});

When('махна снимка {int} от бележката', async ({ page }, n: number) => {
  await editor(page).getByRole('button', { name: `Махни снимка ${n}`, exact: true }).click();
});

When('отворя снимка {int} на бележката {текст}', async ({ page }, n: number, text: string) => {
  await thumbnails(page, text).nth(n - 1).click();
});

Then('в бележката има {int} снимки', async ({ page }, count: number) => {
  await expect(editorPhotos(page)).toHaveCount(count);
});

Then('не виждам бутона {текст}', async ({ page }, name: string) => {
  await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
});

Then('бележката {текст} има {int} снимки', async ({ page }, text: string, count: number) => {
  await expect(thumbnails(page, text)).toHaveCount(count);
});

Then('за розата има една бележка с {int} снимки', async ({ page }, count: number) => {
  await expect(roseNotes(page)).toHaveCount(1);
  await expect(roseNotes(page).getByRole('button', { name: /^Снимка \d от \d$/ })).toHaveCount(count);
});

Then('снимката на бележката {текст} чака връзка', async ({ page }, text: string) => {
  await expect(thumbnails(page, text).getByText('чака връзка', { exact: true })).toBeVisible();
});

Then('снимките на бележката {текст} са качени като WebP с най-дълга страна {int} пиксела',
  async ({ page }, text: string, side: number) => {
    const images = thumbnails(page, text).getByRole('img');
    await expect(thumbnails(page, text).getByText('чака връзка')).toHaveCount(0);
    // Shown from Storage (the emulator), no longer from the device.
    for (const image of await images.all()) {
      await expect(image).toHaveAttribute('src', /^http:\/\/127\.0\.0\.1:9199\/v0\/b\//);
      const file = await image.evaluate(async (img: HTMLImageElement) => {
        const blob = await (await fetch(img.src)).blob();
        const bitmap = await createImageBitmap(blob);
        return { type: blob.type, width: bitmap.width, height: bitmap.height };
      });
      expect(file).toEqual({ type: 'image/webp', width: side, height: Math.round((side * PHOTO_HEIGHT) / PHOTO_WIDTH) });
    }
  });

Then('виждам на цял екран {текст}', async ({ page }, alt: string) => {
  await expect(page.getByRole('dialog', { name: 'Снимка на цял екран' }).getByRole('img', { name: alt, exact: true })).toBeVisible();
});
