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

/** A list entry as the app writes it: the rose and when it was added. */
const entry = (roseId: string, fields: Record<string, unknown> = {}) => ({ roseId, addedAt: new Date(), ...fields });

const user = (uid: string, email: string, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified }).firestore();

describe('personal data', () => {
  it('an allowed account reads and writes under its own uid', async () => {
    const db = user('rose-uid', ALLOWED);
    await assertSucceeds(db.doc('users/rose-uid/lists/favourites/entries/peace').get());
    await assertSucceeds(db.doc('users/rose-uid/lists/wish/entries/heidi-klum').set(entry('heidi-klum')));
  });

  it("an allowed account cannot touch another uid's data", async () => {
    const db = user('other-uid', ALLOWED);
    await assertFails(db.doc('users/rose-uid/lists/favourites/entries/peace').get());
    await assertFails(db.doc('users/rose-uid/lists/wish/entries/peace').set(entry('peace')));
  });

  it('an account without an allow-list document is refused, even under its own uid', async () => {
    const db = user('stranger-uid', STRANGER);
    await assertFails(db.doc('users/stranger-uid/lists/favourites/entries/peace').get());
    await assertFails(db.doc('users/stranger-uid/lists/favourites/entries/peace').set(entry('peace')));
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

describe('list entries', () => {
  const rose = () => user('rose-uid', ALLOWED);
  const at = (list: string, id = 'peace') => rose().doc(`users/rose-uid/lists/${list}/entries/${id}`);

  it('the three lists take a catalogue rose and remove it again', async () => {
    for (const list of ['favourites', 'wish', 'mine']) {
      await assertSucceeds(at(list).set(entry('peace')));
      await assertSucceeds(at(list).delete());
    }
  });

  it('there are no other lists', async () => {
    await assertFails(at('maybe').set(entry('peace')));
  });

  it('an entry is filed under its own rose', async () => {
    await assertFails(at('favourites', 'heidi-klum').set(entry('peace')));
    await assertSucceeds(at('favourites', 'custom-abc').set({ customRoseId: 'abc', addedAt: new Date() }));
    await assertFails(at('favourites', 'custom-xyz').set({ customRoseId: 'abc', addedAt: new Date() }));
  });

  it('an entry needs the time it was added', async () => {
    await assertFails(at('favourites').set({ roseId: 'peace' }));
    await assertFails(at('favourites').set({ roseId: 'peace', addedAt: 'today' }));
  });

  it('takes the wish list fields on the wish list only', async () => {
    const wish = { priority: 3, shop: 'Розариум Русе', price: 18.5, note: 'в саксия' };
    await assertSucceeds(at('wish').set(entry('peace', wish)));
    await assertFails(at('mine').set(entry('peace', wish)));
    await assertFails(at('favourites').set(entry('peace', { note: 'хубава' })));
  });

  it('takes the My roses fields on My roses only', async () => {
    const mine = { plantedAt: '2026-04-12', location: 'до оградата', source: 'разсадник' };
    await assertSucceeds(at('mine').set(entry('peace', mine)));
    await assertFails(at('wish').set(entry('peace', mine)));
  });

  it('refuses bad values', async () => {
    for (const bad of [{ priority: 0 }, { priority: 4 }, { priority: 2.5 }, { price: -1 }, { price: '18' }, { note: 'x'.repeat(1001) }, { other: 1 }]) {
      await assertFails(at('wish').set(entry('peace', bad)));
    }
    for (const bad of [{ plantedAt: '12.04.2026' }, { location: 'x'.repeat(201) }]) {
      await assertFails(at('mine').set(entry('peace', bad)));
    }
  });
});

describe('her own roses', () => {
  const rose = () => user('rose-uid', ALLOWED);
  const at = (id = 'abc') => rose().doc(`users/rose-uid/customRoses/${id}`);
  const custom = (fields: Record<string, unknown> = {}) => ({ name: 'Бабината роза', colors: [], createdAt: new Date(), updatedAt: new Date(), ...fields });

  it('take a name and optional class, colours and description, and are deleted again', async () => {
    await assertSucceeds(at().set(custom()));
    await assertSucceeds(at().set(custom({ classId: 'shrub', colors: ['red', 'pink'], description: 'От село.' })));
    await assertSucceeds(at().delete());
  });

  it('are only under her own uid', async () => {
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/customRoses/abc').set(custom()));
    await assertFails(user('stranger-uid', STRANGER).doc('users/stranger-uid/customRoses/abc').set(custom()));
  });

  it('refuse bad values', async () => {
    for (const bad of [
      { name: '' }, { name: 'x'.repeat(101) }, { name: 7 }, { classId: 3 }, { colors: 'red' }, { colors: Array(21).fill('red') },
      { description: 'x'.repeat(1001) }, { createdAt: 'today' }, { photo: 'x' },
    ]) {
      await assertFails(at().set(custom(bad)));
    }
    await assertFails(at().set({ colors: [], createdAt: new Date(), updatedAt: new Date() }));
  });
});

describe('notes', () => {
  const rose = () => user('rose-uid', ALLOWED);
  const at = (id = 'n1') => rose().doc(`users/rose-uid/notes/${id}`);
  // A note as the app writes it; a field set to null is left out.
  const note = (fields: Record<string, unknown> = {}) => Object.fromEntries(Object.entries(
    { roseId: 'peace', date: '2026-03-20', type: 'pruned', text: 'Резитба.', createdAt: new Date(), updatedAt: new Date(), ...fields },
  ).filter(([, value]) => value !== null));

  it('are written on a catalogue rose or her own, edited and deleted again', async () => {
    await assertSucceeds(at().set(note()));
    await assertSucceeds(at().set(note({ type: 'fed', date: '2027-01-05', text: 'x'.repeat(5000) })));
    await assertSucceeds(at('n2').set(note({ roseId: null, customRoseId: 'abc' })));
    await assertSucceeds(at().delete());
  });

  it('take up to 4 photos under her own folder', async () => {
    const photo = (id: string) => ({ path: `users/rose-uid/photos/${id}.webp`, width: 1600, height: 1200 });
    await assertSucceeds(at().set(note({ photos: [photo('a')] })));
    await assertSucceeds(at().set(note({ text: '', photos: ['a', 'b', 'c', 'd'].map(photo) })));
    await assertSucceeds(at().set(note({ photos: [] })));
  });

  it('refuse bad photos', async () => {
    const photo = { path: 'users/rose-uid/photos/a.webp', width: 800, height: 600 };
    for (const bad of [
      { ...photo, path: 'users/other-uid/photos/a.webp' }, { ...photo, path: 'users/rose-uid/photos/a.jpg' },
      { ...photo, path: 'users/rose-uid/photos/../a.webp' }, { ...photo, width: 1601 }, { ...photo, height: 0 },
      { ...photo, width: 10.5 }, { path: photo.path, width: 800 }, { ...photo, other: 1 }, 'users/rose-uid/photos/a.webp',
    ]) {
      await assertFails(at().set(note({ photos: [photo, bad] })));
    }
    await assertFails(at().set(note({ photos: Array(5).fill(photo) })));
  });

  it('are only under her own uid', async () => {
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/notes/n1').set(note()));
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/notes/n1').get());
    await assertFails(user('stranger-uid', STRANGER).doc('users/stranger-uid/notes/n1').set(note()));
  });

  it('refuse bad values', async () => {
    for (const bad of [
      { type: 'watered' }, { date: '20.03.2026' }, { text: 'x'.repeat(5001) }, { text: 3 }, { photos: Array(5).fill({}) },
      { createdAt: 'today' }, { other: 1 }, { roseId: null }, { customRoseId: 'abc' },
    ]) {
      await assertFails(at().set(note(bad)));
    }
  });
});

describe('gallery photos', () => {
  const at = (id = 'p1') => user('rose-uid', ALLOWED).doc(`users/rose-uid/photos/${id}`);
  // A gallery record as the app writes it; a field set to null is left out.
  const photo = (fields: Record<string, unknown> = {}) => Object.fromEntries(Object.entries(
    { roseId: 'peace', path: 'users/rose-uid/photos/a.webp', width: 1600, height: 1200, addedAt: new Date(), ...fields },
  ).filter(([, value]) => value !== null));

  it('are added on a catalogue rose or her own, and deleted again', async () => {
    await assertSucceeds(at().set(photo()));
    await assertSucceeds(at('p2').set(photo({ roseId: null, customRoseId: 'abc' })));
    await assertSucceeds(at().get());
    await assertSucceeds(at().delete());
  });

  it('are only under her own uid', async () => {
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/photos/p1').set(photo()));
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/photos/p1').get());
    await assertFails(user('stranger-uid', STRANGER).doc('users/stranger-uid/photos/p1')
      .set(photo({ path: 'users/stranger-uid/photos/a.webp' })));
  });

  it('refuse bad values', async () => {
    for (const bad of [
      { path: 'users/other-uid/photos/a.webp' }, { path: 'users/rose-uid/photos/a.jpg' }, { path: null },
      { width: 1601 }, { height: 0 }, { width: 10.5 }, { addedAt: 'today' }, { addedAt: null }, { other: 1 },
      { roseId: null }, { customRoseId: 'abc' }, { main: 'yes' }, { main: 1 },
    ]) {
      await assertFails(at().set(photo(bad)));
    }
  });

  it('take her main photo, and lose it again', async () => {
    await assertSucceeds(at().set(photo({ main: true })));
    await assertSucceeds(at().set(photo()));
    await assertSucceeds(at('p2').set(photo({ roseId: null, customRoseId: 'abc', main: true })));
  });
});

describe('settings', () => {
  const at = (id = 'main') => user('rose-uid', ALLOWED).doc(`users/rose-uid/settings/${id}`);
  const sofia = { name: 'София', region: 'София-град', country: 'България', latitude: 42.69751, longitude: 23.32415, timezone: 'Europe/Sofia' };
  // The settings document as the app writes it; a field set to null is left out.
  const settings = (fields: Record<string, unknown> = {}, place: Record<string, unknown> = {}) => Object.fromEntries(Object.entries({
    place: Object.fromEntries(Object.entries({ ...sofia, ...place }).filter(([, value]) => value !== null)),
    calendarShift: 1, updatedAt: new Date(), ...fields,
  }).filter(([, value]) => value !== null));

  it('are written, read and deleted in her own settings/main', async () => {
    await assertSucceeds(at().set(settings()));
    await assertSucceeds(at().set(settings({ calendarShift: -2 }, { region: null })));
    await assertSucceeds(at().get());
    await assertSucceeds(at().delete());
  });

  it('are only under her own uid, and only as main', async () => {
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/settings/main').set(settings()));
    await assertFails(user('other-uid', ALLOWED).doc('users/rose-uid/settings/main').get());
    await assertFails(user('stranger-uid', STRANGER).doc('users/stranger-uid/settings/main').set(settings()));
    await assertFails(at('other').set(settings()));
  });

  it('refuse bad values', async () => {
    for (const bad of [{ calendarShift: 3 }, { calendarShift: -3 }, { calendarShift: 0.5 }, { calendarShift: null }, { updatedAt: null }, { other: 1 }, { place: 'Русе' }]) {
      await assertFails(at().set(settings(bad)));
    }
    for (const bad of [
      { name: '' }, { name: 'x'.repeat(101) }, { name: null }, { country: null }, { region: '' }, { latitude: 91 }, { longitude: -181 },
      { latitude: '43' }, { timezone: 'x'.repeat(65) }, { timezone: null }, { elevation: 40 },
    ]) {
      await assertFails(at().set(settings({}, bad)));
    }
  });
});
