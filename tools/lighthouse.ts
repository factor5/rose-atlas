// npm run lighthouse: Lighthouse, with its phone settings, on Открий, Каталог and a rose page of the built app
// (docs/specs/polish.md, "Lighthouse"). Needs `npm run build:data && npm run build` first; serves dist/ with
// `vite preview` itself. Fails when a score on any page is under its target (`targets` below), and writes each page's HTML and JSON report to lighthouse-reports/. Run by
// .github/workflows/lighthouse.yml, not by tools/check.sh.
//
// - Chromium is Playwright's, so CI needs only `npx playwright install chromium`, as for the browser tests.
// - Each page starts cold: no service worker, caches or stored data, but with the welcome screen passed (as
//   after "По-късно"), so the report is about the screen itself.
// - Open-Meteo, Commons and Firebase are blocked, so the scores depend only on the app.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import { STORAGE_KEY as WELCOME_KEY } from '../src/lib/user/welcome.ts';

const root = path.resolve(import.meta.dirname, '..');
// vite preview's port, from `npm run preview` in package.json.
const origin = 'http://localhost:4173';
const app = `${origin}/rose-atlas/`;
const pages = [
  { name: 'discover', url: `${app}#/discover` },
  { name: 'catalogue', url: `${app}#/catalogue` },
  { name: 'rose', url: `${app}#/catalogue/peace` },
];
// Performance is 75, not 90: the web fonts hold it at 80-88, and the author kept them (docs/specs/polish.md).
const targets = { performance: 75, accessibility: 90, 'best-practices': 90 } as const;
const categories = Object.keys(targets) as (keyof typeof targets)[];
const blocked = ['*open-meteo.com*', '*wikimedia.org*', '*googleapis.com*', '*firebaseapp.com*', '*google.com*'];
// Where Lighthouse reaches the browser that Playwright starts.
const cdpPort = 9333;
const reports = path.join(root, 'lighthouse-reports');

const preview = spawn('npm', ['run', '--silent', 'preview'], { cwd: root, stdio: 'ignore', detached: true });
const stopPreview = () => { try { process.kill(-preview.pid!); } catch { /* already gone */ } };

async function waitForPreview(): Promise<void> {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(app)).ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`vite preview did not answer at ${app}`);
}

const failures: string[] = [];
// A persistent context is the browser's default one, where Lighthouse opens its tab, so the stored welcome
// flag below is seen there.
const profile = mkdtempSync(path.join(tmpdir(), 'rose-atlas-lighthouse-'));
const context = await chromium.launchPersistentContext(profile, { channel: 'chromium', args: [`--remote-debugging-port=${cdpPort}`] });
try {
  await waitForPreview();
  mkdirSync(reports, { recursive: true });
  const page = context.pages()[0] ?? await context.newPage();
  const cdp = await context.newCDPSession(page);
  for (const { name, url } of pages) {
    // A cold start, then the welcome screen passed: Lighthouse's own reset would clear that too. The icon is
    // opened, not the app, so no service worker registers again after the clearing.
    await page.goto(`${app}favicon.svg`);
    await cdp.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
    await cdp.send('Network.clearBrowserCache');
    await page.evaluate((key) => localStorage.setItem(key, 'done'), WELCOME_KEY);
    await page.goto('about:blank');

    const result = await lighthouse(url, {
      port: cdpPort,
      output: ['html', 'json'],
      logLevel: 'error',
      onlyCategories: [...categories],
      disableStorageReset: true,
      blockedUrlPatterns: blocked,
    });
    if (!result) throw new Error(`Lighthouse returned nothing for ${url}`);
    const [html, json] = result.report as string[];
    writeFileSync(path.join(reports, `${name}.html`), html);
    writeFileSync(path.join(reports, `${name}.json`), json);

    const scores = categories.map((id) => ({ id, score: Math.round((result.lhr.categories[id]?.score ?? 0) * 100) }));
    console.log(`${name}: ${scores.map((s) => `${s.id} ${s.score}`).join(', ')}`);
    for (const s of scores) if (s.score < targets[s.id]) failures.push(`${name}: ${s.id} ${s.score} < ${targets[s.id]}`);
  }
} finally {
  await context.close();
  rmSync(profile, { recursive: true, force: true });
  stopPreview();
}

if (failures.length) {
  console.error(`lighthouse: ${failures.length} score(s) under target:`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error(`Reports: ${path.relative(root, reports)}/`);
  process.exit(1);
}
console.log(`lighthouse: every score meets its target (${categories.map((id) => `${id} ${targets[id]}`).join(', ')}). Reports: ${path.relative(root, reports)}/`);
