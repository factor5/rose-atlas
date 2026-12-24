import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { Given, When, Then } = createBdd(test);

// The rules the check holds the app to: WCAG 2.1, levels A and AA (docs/specs/polish.md, "Accessibility").
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

Given('телефонът е в {текст} тема', async ({ page }, theme: string) => {
  if (theme !== 'светла' && theme !== 'тъмна') throw new Error(`no such theme: ${theme}`);
  await page.emulateMedia({ colorScheme: theme === 'тъмна' ? 'dark' : 'light' });
});

Then('екранът минава проверката за достъпност', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  // One readable line per problem and place, so a failure says what to fix.
  const problems = violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} — ${n.failureSummary?.split('\n')[1]?.trim() ?? v.help}`));
  expect(problems).toEqual([]);
});

When('натисна Escape', async ({ page }) => {
  await page.keyboard.press('Escape');
});

Then('прозорецът {текст} е затворен, а фокусът е на {текст}', async ({ page }, title: string, button: string) => {
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0);
  await expect(page.getByRole('button', { name: button, exact: true })).toBeFocused();
});

Then('прозорецът {текст} е затворен, а фокусът е на реда {текст}', async ({ page }, title: string, row: string) => {
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0);
  await expect(page.getByRole('region', { name: row, exact: true }).getByRole('button').first()).toBeFocused();
});
