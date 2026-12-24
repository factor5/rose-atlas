import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'tests/features/*.feature',
  steps: 'tests/steps/*.ts',
  language: 'bg',
});

export default defineConfig({
  testDir,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/rose-atlas/',
    locale: 'bg-BG',
    timezoneId: 'Europe/Sofia',
    // No scenario waits on an animation (docs/specs/polish.md); one turns motion back on to check the sheets.
    reducedMotion: 'reduce',
    trace: 'off',
  },
  // A phone first (the app is mobile-first), then a desktop window.
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  // The Firebase emulator (never the real project), and the app built to talk to it (--mode emulator).
  webServer: [
    {
      command: 'npx firebase emulators:start --only auth,firestore,storage',
      url: 'http://127.0.0.1:4400/emulators',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      // Let the Firebase CLI stop its emulators, so none is left holding the ports for the next run.
      gracefulShutdown: { signal: 'SIGINT', timeout: 15_000 },
    },
    {
      command: 'npx vite build --mode emulator && npm run preview',
      url: 'http://localhost:4173/rose-atlas/',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
