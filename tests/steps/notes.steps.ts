import { deflateSync } from 'node:zlib';
import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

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

// Photos from the phone: PNG files larger than the app keeps (2400 × 1800), so resizing shows.
const PHOTO_WIDTH = 2400;
const PHOTO_HEIGHT = 1800;

/** A plain PNG of one colour, made here so tests need no image files. */
function png(width: number, height: number, [r, g, b]: [number, number, number]): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (bytes: Buffer) => {
    let c = 0xffffffff;
    for (const byte of bytes) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

const editorPhotos = (page: Page) => editor(page).getByRole('list', { name: 'Снимки', exact: true }).getByRole('listitem');
const thumbnails = (page: Page, text: string) => noteItem(page, text).getByRole('button', { name: /^Снимка \d от \d$/ });

When('добавя {int} снимки от телефона', async ({ page }, count: number) => {
  const chooser = page.waitForEvent('filechooser');
  await editor(page).getByRole('button', { name: 'Снимка', exact: true }).click();
  await (await chooser).setFiles(Array.from({ length: count }, (_, i) => ({
    name: `IMG_${i + 1}.png`, mimeType: 'image/png', buffer: png(PHOTO_WIDTH, PHOTO_HEIGHT, [178, 58 + i * 30, 91]),
  })));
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
