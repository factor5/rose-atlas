// The lists part of the user store against the Firestore emulator and the real rules
// (docs/specs/accounts-and-lists.md): add, remove, the Wish list / My roses exclusion, undo, and a change
// reaching a second device. Each test uses its own uid, so they never see each other's lists.
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EMULATOR_HOST, EMULATOR_PORTS, EMULATOR_PROJECT_ID } from './emulator';
import { watchLists, type ListsWatch } from './lists-firestore';
import { listsOf, newestFirst } from './lists';

const EMAIL = 'rose@example.com';
let env: RulesTestEnvironment;
const apps: ReturnType<typeof initializeApp>[] = [];
const watches: ListsWatch[] = [];

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: EMULATOR_PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: EMULATOR_HOST, port: EMULATOR_PORTS.firestore },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled((context) => context.firestore().doc(`allowed/${EMAIL}`).set({}));
});

afterAll(async () => {
  watches.forEach((w) => w.stop());
  await Promise.all(apps.map((app) => deleteApp(app)));
  await env.cleanup();
});

let users = 0;

/** A device signed in as `uid`, watching its lists. */
async function device(uid: string): Promise<ListsWatch> {
  const app = initializeApp({ projectId: EMULATOR_PROJECT_ID }, `lists-${apps.length}`);
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORTS.firestore, {
    mockUserToken: { sub: uid, email: EMAIL, email_verified: true },
  });
  const watch = watchLists(db, uid);
  watches.push(watch);
  await watch.ready;
  return watch;
}

/** Two devices of a new user. */
async function twoDevices() {
  const uid = `user-${++users}`;
  return [await device(uid), await device(uid)] as const;
}

const lists = (watch: ListsWatch, roseId: string) => listsOf(watch.state(), roseId);

describe('lists', () => {
  it('start empty', async () => {
    const [phone] = await twoDevices();
    expect(newestFirst(phone.state(), 'favourites')).toEqual([]);
  });

  it('add a rose at once on the device and on the other one soon after', async () => {
    const [phone, laptop] = await twoDevices();
    const change = phone.add('favourites', 'peace');
    expect(change).toMatchObject({ list: 'favourites', kind: 'added' });
    expect(lists(phone, 'peace')).toEqual(['favourites']);
    await expect.poll(() => lists(laptop, 'peace')).toEqual(['favourites']);
  });

  it('remove a rose', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('wish', 'peace');
    await expect.poll(() => lists(laptop, 'peace')).toEqual(['wish']);
    expect(laptop.remove('wish', 'peace')).toMatchObject({ list: 'wish', kind: 'removed' });
    expect(lists(laptop, 'peace')).toEqual([]);
    await expect.poll(() => lists(phone, 'peace')).toEqual([]);
  });

  it('keep a rose in Favourites and in one of Wish list or My roses', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('favourites', 'peace');
    phone.add('wish', 'peace');
    const change = phone.add('mine', 'peace');
    expect(change).toMatchObject({ list: 'mine', kind: 'added', movedFrom: 'wish' });
    expect(lists(phone, 'peace')).toEqual(['mine', 'favourites']);
    await expect.poll(() => lists(laptop, 'peace')).toEqual(['mine', 'favourites']);
  });

  it('do nothing when the rose is already there, or not there to remove', async () => {
    const [phone] = await twoDevices();
    phone.add('wish', 'peace');
    expect(phone.add('wish', 'peace')).toBeNull();
    expect(phone.remove('mine', 'peace')).toBeNull();
  });

  it('undo an add', async () => {
    const [phone, laptop] = await twoDevices();
    const change = phone.add('favourites', 'peace');
    change!.undo();
    expect(lists(phone, 'peace')).toEqual([]);
    await expect.poll(() => lists(laptop, 'peace')).toEqual([]);
  });

  it('undo a move, keeping when the rose was first added', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('mine', 'peace');
    await expect.poll(() => newestFirst(laptop.state(), 'mine').length).toBe(1);
    const added = newestFirst(laptop.state(), 'mine')[0].addedAt;
    laptop.add('wish', 'peace')!.undo();
    expect(lists(laptop, 'peace')).toEqual(['mine']);
    expect(newestFirst(laptop.state(), 'mine')[0].addedAt).toBe(added);
    await expect.poll(() => lists(phone, 'peace')).toEqual(['mine']);
  });

  it('undo a removal', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('favourites', 'peace');
    phone.add('favourites', 'heidi-klum');
    phone.remove('favourites', 'peace')!.undo();
    await expect.poll(() => newestFirst(laptop.state(), 'favourites').map((e) => e.roseId)).toEqual(['heidi-klum', 'peace']);
  });

  it('show the newest first', async () => {
    const [phone] = await twoDevices();
    for (const roseId of ['peace', 'heidi-klum', 'iceberg']) phone.add('favourites', roseId);
    await expect.poll(() => newestFirst(phone.state(), 'favourites').map((e) => e.roseId)).toEqual(['iceberg', 'heidi-klum', 'peace']);
  });

  it('tell the screens about each change', async () => {
    const uid = `user-${++users}`;
    const seen: string[][] = [];
    await device(uid);
    const app = initializeApp({ projectId: EMULATOR_PROJECT_ID }, `lists-${apps.length}`);
    apps.push(app);
    const db = getFirestore(app);
    connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORTS.firestore, { mockUserToken: { sub: uid, email: EMAIL, email_verified: true } });
    const watch = watchLists(db, uid, (state) => seen.push(listsOf(state, 'peace')));
    watches.push(watch);
    await watch.ready;
    watch.add('wish', 'peace');
    expect(seen.at(-1)).toEqual(['wish']);
  });
});
