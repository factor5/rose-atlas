// The Storage security rules (storage.rules, docs/specs/notes.md) against the emulator: her photos only under
// her own uid, only for an account in the Firestore allow-list, only WebP, at most 2 MB.
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { EMULATOR_HOST, EMULATOR_PORTS, EMULATOR_PROJECT_ID } from '../../src/lib/user/emulator';

const ALLOWED = 'rose@example.com';
const STRANGER = 'stranger@example.com';
const MB = 1024 * 1024;
let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: EMULATOR_PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: EMULATOR_HOST, port: EMULATOR_PORTS.firestore },
    storage: { rules: readFileSync('storage.rules', 'utf8'), host: EMULATOR_HOST, port: EMULATOR_PORTS.storage },
  });
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (context) => {
    await context.firestore().doc(`allowed/${ALLOWED}`).set({});
    await context.storage().ref('users/rose-uid/photos/old.webp').put(new Uint8Array(10), { contentType: 'image/webp' });
  });
});

const user = (uid: string, email: string, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).storage();

/** Puts `bytes` bytes at `path` as one of her photos would be sent. */
const put = async (storage: ReturnType<typeof user>, path: string, bytes = 1000, contentType = 'image/webp') =>
  await storage.ref(path).put(new Uint8Array(bytes), { contentType });

describe('her photos', () => {
  it('an allowed account writes, reads and deletes WebP files under its own uid', async () => {
    const storage = user('rose-uid', ALLOWED);
    await assertSucceeds(put(storage, 'users/rose-uid/photos/new-1.webp'));
    await assertSucceeds(put(storage, 'users/rose-uid/photos/big.webp', 2 * MB));
    await assertSucceeds(storage.ref('users/rose-uid/photos/old.webp').getDownloadURL());
    await assertSucceeds(storage.ref('users/rose-uid/photos/old.webp').delete());
  });

  it("no one touches another uid's photos", async () => {
    const storage = user('other-uid', ALLOWED);
    await assertFails(storage.ref('users/rose-uid/photos/old.webp').getDownloadURL());
    await assertFails(put(storage, 'users/rose-uid/photos/new.webp'));
    await assertFails(storage.ref('users/rose-uid/photos/old.webp').delete());
  });

  it('an account without an allow-list document is refused, even under its own uid', async () => {
    const storage = user('stranger-uid', STRANGER);
    await assertFails(put(storage, 'users/stranger-uid/photos/new.webp'));
    await assertFails(user('rose-uid', STRANGER).ref('users/rose-uid/photos/old.webp').getDownloadURL());
  });

  it('an unverified email and a signed-out visitor are refused', async () => {
    await assertFails(user('rose-uid', ALLOWED, false).ref('users/rose-uid/photos/old.webp').getDownloadURL());
    await assertFails(env.unauthenticatedContext().storage().ref('users/rose-uid/photos/old.webp').getDownloadURL());
  });

  it('only WebP files of at most 2 MB, named as the app names them', async () => {
    const storage = user('rose-uid', ALLOWED);
    await assertFails(put(storage, 'users/rose-uid/photos/new.webp', 2 * MB + 1));
    await assertFails(put(storage, 'users/rose-uid/photos/new.webp', 1000, 'image/jpeg'));
    await assertFails(put(storage, 'users/rose-uid/photos/new.jpg'));
    await assertFails(put(storage, 'users/rose-uid/other/new.webp'));
    await assertFails(put(storage, 'users/rose-uid/new.webp'));
  });
});
