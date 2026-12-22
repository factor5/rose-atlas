import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { When, Then } = createBdd(test);

/** The backup each scenario downloaded last: its name and text. */
const downloaded = new WeakMap<Page, { name: string; text: string }>();

const backupSection = (page: Page) => page.getByRole('region', { name: 'Резервно копие' });

/** Picks a file in "Възстанови от копие", as from the phone's files. */
async function pickBackup(page: Page, name: string, text: string) {
  const chooser = page.waitForEvent('filechooser');
  await backupSection(page).getByRole('button', { name: 'Възстанови от копие', exact: true }).click();
  await (await chooser).setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });
}

When('изтегля резервно копие', async ({ page }) => {
  const download = page.waitForEvent('download');
  await backupSection(page).getByRole('button', { name: 'Изтегли копие', exact: true }).click();
  const file = await download;
  downloaded.set(page, { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') });
});

Then('копието се казва {текст} и в него е бележката {текст}', async ({ page }, name: string, note: string) => {
  const file = downloaded.get(page);
  expect(file?.name).toBe(name);
  const backup = JSON.parse(file!.text);
  expect(backup).toMatchObject({ app: 'rozov-atlas', version: 1 });
  expect(backup.notes.map((n: { text: string }) => n.text)).toEqual([note]);
});

When('възстановя изтегленото копие', async ({ page }) => {
  const file = downloaded.get(page);
  expect(file, 'a backup downloaded earlier in the scenario').toBeDefined();
  await pickBackup(page, file!.name, file!.text);
});

When('избера за възстановяване файл {текст} с {текст}', async ({ page }, name: string, text: string) => {
  await pickBackup(page, name, text);
});
