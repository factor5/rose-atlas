import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';

const { When, Then } = createBdd(test);

// The rules the check holds the app to: WCAG 2.1, levels A and AA (docs/specs/polish.md, "Accessibility").
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

Then('екранът минава проверката за достъпност', async ({ page }) => {
  const { violations: wcag } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  // Headings in order is a best-practice rule in axe, not a WCAG one; the spec asks for it too.
  const { violations: headings } = await new AxeBuilder({ page }).withRules(['heading-order']).analyze();
  const violations = [...wcag, ...headings];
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

Then('прозорецът {текст} е затворен, а фокусът е на реда {текст} с {текст}', async ({ page }, title: string, row: string, text: string) => {
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0);
  await expect(page.getByRole('region', { name: row, exact: true }).getByRole('button', { name: text })).toBeFocused();
});
