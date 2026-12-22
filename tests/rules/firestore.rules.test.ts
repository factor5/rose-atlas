// The Firestore security rules (firestore.rules, docs/specs/accounts-and-lists.md) against the emulator.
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
let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: EMULATOR_PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: EMULATOR_HOST, port: EMULATOR_PORTS.firestore },
  });
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    await context.firestore().doc(`allowed/${ALLOWED}`).set({});
    await context.firestore().doc('users/rose-uid/lists/favourites/entries/peace').set({ roseId: 'peace' });
  });
});

const user = (uid: string, email: string, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();

describe('personal data', () => {
  it('an allowed account reads and writes under its own uid', async () => {
    const db = user('rose-uid', ALLOWED);
    await assertSucceeds(db.doc('users/rose-uid/lists/favourites/entries/peace').get());
    await assertSucceeds(db.doc('users/rose-uid/lists/wish/entries/heidi-klum').set({ roseId: 'heidi-klum' }));
  });

  it("an allowed account cannot touch another uid's data", async () => {
    const db = user('other-uid', ALLOWED);
    await assertFails(db.doc('users/rose-uid/lists/favourites/entries/peace').get());
    await assertFails(db.doc('users/rose-uid/lists/wish/entries/peace').set({ roseId: 'peace' }));
  });

  it('an account without an allow-list document is refused, even under its own uid', async () => {
    const db = user('stranger-uid', STRANGER);
    await assertFails(db.doc('users/stranger-uid/lists/favourites/entries/peace').get());
    await assertFails(db.doc('users/stranger-uid/lists/favourites/entries/peace').set({ roseId: 'peace' }));
  });

  it('an allowed email that is not verified is refused', async () => {
    const db = user('rose-uid', ALLOWED, false);
    await assertFails(db.doc('users/rose-uid/lists/favourites/entries/peace').get());
  });

  it('a signed-out visitor is refused', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(db.doc('users/rose-uid/lists/favourites/entries/peace').get());
  });
});

describe('the allow-list', () => {
  it('an account may read its own allow-list document, present or not', async () => {
    await assertSucceeds(user('rose-uid', ALLOWED).doc(`allowed/${ALLOWED}`).get());
    await assertSucceeds(user('stranger-uid', STRANGER).doc(`allowed/${STRANGER}`).get());
  });

  it("no one reads another account's document or lists the allow-list", async () => {
    await assertFails(user('stranger-uid', STRANGER).doc(`allowed/${ALLOWED}`).get());
    await assertFails(user('rose-uid', ALLOWED).collection('allowed').get());
  });

  it('no one writes the allow-list from the app', async () => {
    await assertFails(user('stranger-uid', STRANGER).doc(`allowed/${STRANGER}`).set({}));
    await assertFails(user('rose-uid', ALLOWED).doc(`allowed/${ALLOWED}`).delete());
  });
});
