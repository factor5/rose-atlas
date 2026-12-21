#!/usr/bin/env node
// Renders the app icons in public/icons/ from public/favicon.svg, with the pre-installed Chromium.
// Run after changing the drawing: node tools/icons.mjs
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const svg = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const inner = svg.replace(/<rect[^>]*\/>/, ''); // the rose alone, for the full-bleed and maskable icons
const out = (name) => new URL(`../public/icons/${name}`, import.meta.url).pathname;

// [file, size, rounded tile?, rose scale]: maskable icons keep the rose inside the central safe zone (80 %)
const icons = [
  ['icon-192.png', 192, true, 1],
  ['icon-512.png', 512, true, 1],
  ['icon-maskable-512.png', 512, false, 0.62],
  ['apple-touch-icon-180.png', 180, false, 0.8],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, size, rounded, scale] of icons) {
  const art = rounded ? svg : inner.replace('<g ', `<rect width="120" height="120" fill="#B23A5B"/><g transform="translate(60 60) scale(${scale}) translate(-60 -60)" `);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${art}`);
  await page.screenshot({ path: out(file), omitBackground: true });
}
await browser.close();
console.log(`icons: ${icons.map(([f]) => f).join(', ')}`);
