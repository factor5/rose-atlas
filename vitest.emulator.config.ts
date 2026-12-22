import { defineConfig } from 'vitest/config';

// Run inside the Firebase emulator by `npm run test:emulator` (firebase emulators:exec): the security rules
// and the user store against the emulator, never the real project (CLAUDE.md).
export default defineConfig({
  test: {
    include: ['src/**/*.emulator.test.ts', 'tests/rules/*.test.ts'],
    environment: 'node',
    // One emulator for all files; each file clears it, so they take turns.
    fileParallelism: false,
  },
});
