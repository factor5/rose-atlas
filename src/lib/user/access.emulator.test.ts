// checkAccess against the Firestore emulator and the real rules (docs/specs/accounts-and-lists.md).
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checkAccess } from './access';
import { EMULATOR_HOST, EMULATOR_PORTS, EMULATOR_PROJECT_ID } from './emulator';

let env: RulesTestEnvironment;
const apps: ReturnType<typeof initializeApp>[] = [];

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: EMULATOR_PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: EMULATOR_HOST, port: EMULATOR_PORTS.firestore },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((context) => context.firestore().doc('allowed/rose@example.com').set({}));
});

afterAll(async () => {
  await Promise.all(apps.map((app) => deleteApp(app)));
  await env.cleanup();
});

function signedInAs(email: string) {
  const app = initializeApp({ projectId: EMULATOR_PROJECT_ID }, `access-${apps.length}`);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORTS.firestore, {
    mockUserToken: { sub: `uid-${apps.length}`, email, email_verified: true },
  });
  return db;
}

describe('checkAccess', () => {
  it('lets in an account with an allow-list document', async () => {
    expect(await checkAccess(signedInAs('rose@example.com'), 'rose@example.com')).toBe('allowed');
  });

  it('refuses an account without one', async () => {
    expect(await checkAccess(signedInAs('stranger@example.com'), 'stranger@example.com')).toBe('denied');
  });

  it('refuses an account without an email', async () => {
    expect(await checkAccess(signedInAs('rose@example.com'), null)).toBe('denied');
  });
});
