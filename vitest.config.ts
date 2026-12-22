import { defineConfig } from 'vitest/config';

// Tests that need the Firebase emulator (*.emulator.test.ts, tests/rules/) run with vitest.emulator.config.ts.
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], exclude: ['**/*.emulator.test.ts', '**/node_modules/**'], environment: 'node' },
});
