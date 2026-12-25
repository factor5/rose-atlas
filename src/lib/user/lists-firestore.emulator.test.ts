// The lists part of the user store against the Firestore emulator and the real rules
// (docs/specs/accounts-and-lists.md): add, remove, the Wish list / My roses exclusion, undo, the wish and
// planting fields, and a change reaching a second device. Each test uses its own uid, so they never see each other's lists.
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, waitForPendingWrites } from 'firebase/firestore';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EMULATOR_HOST, EMULATOR_PORTS, EMULATOR_PROJECT_ID } from './emulator';
import { watchLists, type ListsWatch } from './lists-firestore';
import { backupFile, parseBackup, type BackupData } from './backup';
import { LIST_NAMES, listsOf, newestFirst } from './lists';
import type { NotePhoto } from './notes';
import { RUSE, type Place } from './settings';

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
    const watch = watchLists(db, uid, ({ state }) => seen.push(listsOf(state, 'peace')));
    watches.push(watch);
    await watch.ready;
    watch.add('wish', 'peace');
    expect(seen.at(-1)).toEqual(['wish']);
  });

  it('never show an earlier change again when its snapshot comes after a later one', async () => {
    // Two quick taps: the first change's snapshots arrive after the second change is made, and must not undo
    // it on screen, or the next tap acts on the wrong list (the "Махни" scenario in notes.feature).
    const uid = `user-${++users}`;
    const seen: string[][] = [];
    await device(uid);
    const app = initializeApp({ projectId: EMULATOR_PROJECT_ID }, `lists-${apps.length}`);
    apps.push(app);
    const db = getFirestore(app);
    connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORTS.firestore, { mockUserToken: { sub: uid, email: EMAIL, email_verified: true } });
    const watch = watchLists(db, uid, ({ state }) => seen.push(listsOf(state, 'peace')));
    watches.push(watch);
    await watch.ready;
    watch.add('mine', 'peace');
    await waitForPendingWrites(db);
    watch.add('wish', 'peace');
    watch.add('mine', 'peace');
    const from = seen.length - 1;
    // Once the server has both changes, every snapshot either change raised has reached the watch.
    await waitForPendingWrites(db);
    const after = seen.slice(from);
    expect(after).toEqual(after.map(() => ['mine']));
  });
});

describe('list fields', () => {
  const entry = (watch: ListsWatch, list: 'wish' | 'mine', roseId = 'peace') => watch.state()[list].get(roseId);

  it('are added with the rose', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('mine', 'peace', { plantedAt: '2026-06-15' });
    expect(entry(phone, 'mine')).toMatchObject({ plantedAt: '2026-06-15' });
    await expect.poll(() => entry(laptop, 'mine')?.plantedAt).toBe('2026-06-15');
  });

  it('are edited one at a time, at once on the device and soon after on the other one', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('wish', 'peace');
    expect(phone.edit('wish', 'peace', { priority: 3 })).toBe(true);
    expect(phone.edit('wish', 'peace', { shop: 'https://example.com/peace', price: 18.5 })).toBe(true);
    expect(entry(phone, 'wish')).toMatchObject({ priority: 3, shop: 'https://example.com/peace', price: 18.5 });
    await expect.poll(() => entry(laptop, 'wish')).toMatchObject({ priority: 3, shop: 'https://example.com/peace', price: 18.5 });
  });

  it('are cleared with null', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('mine', 'peace', { plantedAt: '2026-06-15' });
    phone.edit('mine', 'peace', { location: 'до оградата' });
    await expect.poll(() => entry(laptop, 'mine')?.location).toBe('до оградата');
    phone.edit('mine', 'peace', { location: null });
    expect(entry(phone, 'mine')).not.toHaveProperty('location');
    await expect.poll(() => entry(laptop, 'mine')).not.toHaveProperty('location');
    expect(entry(laptop, 'mine')?.plantedAt).toBe('2026-06-15');
  });

  it('from two devices keep both, when each changed a different field', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('wish', 'peace');
    await expect.poll(() => entry(laptop, 'wish')).toBeDefined();
    phone.edit('wish', 'peace', { note: 'за бордюра' });
    laptop.edit('wish', 'peace', { priority: 1 });
    await expect.poll(() => entry(phone, 'wish')).toMatchObject({ note: 'за бордюра', priority: 1 });
    await expect.poll(() => entry(laptop, 'wish')).toMatchObject({ note: 'за бордюра', priority: 1 });
  });

  it('are not edited for a rose that is not in the list', async () => {
    const [phone] = await twoDevices();
    expect(phone.edit('wish', 'peace', { priority: 3 })).toBe(false);
    expect(entry(phone, 'wish')).toBeUndefined();
  });

  it('of the wish list go when the rose moves to My roses, and come back with undo', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('wish', 'peace');
    phone.edit('wish', 'peace', { priority: 3, note: 'за бордюра' });
    const bought = phone.add('mine', 'peace', { plantedAt: '2026-06-15' });
    expect(bought).toMatchObject({ list: 'mine', movedFrom: 'wish' });
    expect(entry(phone, 'mine')).toMatchObject({ plantedAt: '2026-06-15' });
    expect(entry(phone, 'mine')).not.toHaveProperty('note');
    await expect.poll(() => lists(laptop, 'peace')).toEqual(['mine']);
    bought!.undo();
    expect(entry(phone, 'wish')).toMatchObject({ priority: 3, note: 'за бордюра' });
    await expect.poll(() => entry(laptop, 'wish')).toMatchObject({ priority: 3, note: 'за бордюра' });
  });
});

describe('her own roses', () => {
  const grandma = { name: 'Бабината роза', classId: 'shrub', colors: ['pink'], description: 'От село.' };
  const custom = (watch: ListsWatch, id: string) => watch.customRoses().get(id);

  it('are added to a list, at once on the device and soon after on the other one', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.createCustom(grandma, 'mine', { plantedAt: '2026-06-15' });
    expect(id).toMatch(/^custom-/);
    expect(custom(phone, id)).toMatchObject({ id, ...grandma });
    expect(lists(phone, id)).toEqual(['mine']);
    expect(phone.state().mine.get(id)).toMatchObject({ roseId: id, plantedAt: '2026-06-15' });
    await expect.poll(() => custom(laptop, id)).toMatchObject(grandma);
    await expect.poll(() => lists(laptop, id)).toEqual(['mine']);
  });

  it('go into the other lists and move between Wish list and My roses like catalogue roses', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.createCustom({ name: 'Бабината роза', colors: [] }, 'wish');
    phone.add('favourites', id);
    expect(phone.add('mine', id)).toMatchObject({ movedFrom: 'wish' });
    await expect.poll(() => lists(laptop, id)).toEqual(['mine', 'favourites']);
    expect(custom(laptop, id)).toBeDefined();
  });

  it('are edited, a fact she took away cleared', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.createCustom(grandma, 'favourites');
    expect(phone.editCustom(id, { name: 'Розата на баба', colors: ['red', 'white'] })).toBe(true);
    expect(custom(phone, id)).toEqual({ id, customRoseId: id.slice('custom-'.length), name: 'Розата на баба', colors: ['red', 'white'] });
    await expect.poll(() => custom(laptop, id)).toEqual(custom(phone, id));
    expect(phone.editCustom('custom-none', grandma)).toBe(false);
  });

  it('are deleted from every list', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.createCustom(grandma, 'wish');
    phone.add('favourites', id);
    await expect.poll(() => lists(laptop, id)).toEqual(['wish', 'favourites']);
    expect(laptop.deleteCustom(id)).toBe(true);
    expect(custom(laptop, id)).toBeUndefined();
    expect(lists(laptop, id)).toEqual([]);
    await expect.poll(() => custom(phone, id)).toBeUndefined();
    await expect.poll(() => lists(phone, id)).toEqual([]);
    expect(laptop.deleteCustom(id)).toBe(false);
    expect(laptop.deleteCustom('peace')).toBe(false);
  });

  it('stay while in another list, and are deleted with their last list, undo bringing both back', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.createCustom(grandma, 'wish');
    phone.add('favourites', id);
    phone.remove('wish', id);
    expect(custom(phone, id)).toBeDefined();
    const change = phone.remove('favourites', id);
    expect(custom(phone, id)).toBeUndefined();
    await expect.poll(() => custom(laptop, id)).toBeUndefined();
    change!.undo();
    expect(custom(phone, id)).toMatchObject(grandma);
    expect(lists(phone, id)).toEqual(['favourites']);
    await expect.poll(() => custom(laptop, id)).toMatchObject(grandma);
    await expect.poll(() => lists(laptop, id)).toEqual(['favourites']);
  });
});

describe('notes', () => {
  const pruned = { date: '2026-03-20', type: 'pruned', text: 'Резитба до третото око.', photos: [] as NotePhoto[] } as const;
  const notesOf = (watch: ListsWatch, roseId: string) => watch.notes().filter((n) => n.roseId === roseId);

  it('are added to a rose, at once on the device and soon after on the other one', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.addNote('peace', pruned);
    expect(notesOf(phone, 'peace')).toEqual([expect.objectContaining({ id, roseId: 'peace', ...pruned })]);
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual([expect.objectContaining({ id, ...pruned })]);
  });

  it('are written on any rose, in a list or not', async () => {
    const [phone] = await twoDevices();
    phone.addNote('iceberg', pruned);
    expect(lists(phone, 'iceberg')).toEqual([]);
    expect(notesOf(phone, 'iceberg')).toHaveLength(1);
  });

  it('are edited', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.addNote('peace', pruned);
    expect(phone.editNote(id, { date: '2026-09-01', type: 'fed', text: 'Есенно торене.', photos: [] })).toBe(true);
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual([
      expect.objectContaining({ id, date: '2026-09-01', type: 'fed', text: 'Есенно торене.' }),
    ]);
    expect(phone.editNote('no-such-note', pruned)).toBe(false);
  });

  it('carry their photos, which an edit can change', async () => {
    const [phone, laptop] = await twoDevices();
    const uid = `user-${users}`;
    const photo = (id: string) => ({ path: `users/${uid}/photos/${id}.webp`, width: 1600, height: 1200 });
    const id = phone.addNote('peace', { ...pruned, text: '', photos: [photo('a'), photo('b')] });
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual([expect.objectContaining({ id, text: '', photos: [photo('a'), photo('b')] })]);
    phone.editNote(id, { ...pruned, photos: [photo('b')] });
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual([expect.objectContaining({ id, text: pruned.text, photos: [photo('b')] })]);
  });

  it('edited on two devices keep both, when each changed a different field', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.addNote('peace', pruned);
    await expect.poll(() => notesOf(laptop, 'peace')).toHaveLength(1);
    phone.editNote(id, { ...pruned, type: 'problem' });
    laptop.editNote(id, { ...pruned, text: 'Листни въшки.' });
    const both = [expect.objectContaining({ type: 'problem', text: 'Листни въшки.' })];
    await expect.poll(() => notesOf(phone, 'peace')).toEqual(both);
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual(both);
  });

  it('are deleted, and undo brings them back', async () => {
    const [phone, laptop] = await twoDevices();
    const id = phone.addNote('peace', pruned);
    const undo = phone.deleteNote(id);
    expect(notesOf(phone, 'peace')).toEqual([]);
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual([]);
    undo?.();
    await expect.poll(() => notesOf(laptop, 'peace')).toEqual([expect.objectContaining({ id, ...pruned })]);
    expect(phone.deleteNote('no-such-note')).toBeNull();
  });

  it('stay when the rose leaves My roses or moves to the Wish list', async () => {
    const [phone, laptop] = await twoDevices();
    phone.add('mine', 'peace');
    phone.addNote('peace', pruned);
    phone.add('wish', 'peace');
    phone.remove('wish', 'peace');
    expect(notesOf(phone, 'peace')).toHaveLength(1);
    await expect.poll(() => notesOf(laptop, 'peace')).toHaveLength(1);
  });

  it("of her own rose go with it, from its page or its last list, and undo brings them back", async () => {
    const [phone, laptop] = await twoDevices();
    const roseId = phone.createCustom({ name: 'Бабината роза', colors: [] }, 'favourites');
    phone.addNote(roseId, pruned);
    const change = phone.remove('favourites', roseId);
    expect(notesOf(phone, roseId)).toEqual([]);
    await expect.poll(() => notesOf(laptop, roseId)).toEqual([]);
    change?.undo();
    await expect.poll(() => notesOf(laptop, roseId)).toHaveLength(1);
    expect(phone.deleteCustom(roseId)).toBe(true);
    await expect.poll(() => notesOf(laptop, roseId)).toEqual([]);
  });
});

describe('the gallery', () => {
  const photo = (uid: string, id: string) => ({ path: `users/${uid}/photos/${id}.webp`, width: 1600, height: 1200 });
  const galleryOf = (watch: ListsWatch, roseId: string) => watch.photos().filter((p) => p.roseId === roseId);

  it('takes photos, the last added first, and they reach the other device', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    phone.add('mine', 'peace');
    const first = phone.addPhoto('peace', photo(uid, 'a'));
    const second = phone.addPhoto('peace', photo(uid, 'b'));
    expect(galleryOf(phone, 'peace').map((p) => p.id).sort()).toEqual([first, second].sort());
    await expect.poll(() => galleryOf(laptop, 'peace')).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: first, roseId: 'peace', ...photo(uid, 'a') }),
      expect.objectContaining({ id: second, roseId: 'peace', ...photo(uid, 'b') }),
    ]));
    expect(galleryOf(laptop, 'peace').every((p) => p.addedAt > 0)).toBe(true);
  });

  it('deletes a photo, and undo brings it back', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    const id = phone.addPhoto('peace', photo(uid, 'a'));
    const undo = phone.deletePhoto(id);
    expect(galleryOf(phone, 'peace')).toEqual([]);
    await expect.poll(() => galleryOf(laptop, 'peace')).toEqual([]);
    undo?.();
    await expect.poll(() => galleryOf(laptop, 'peace')).toEqual([expect.objectContaining({ id, ...photo(uid, 'a') })]);
    expect(phone.deletePhoto('no-such-photo')).toBeNull();
  });

  it('takes a main photo, and starring another clears its star on both devices', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    const roseId = phone.createCustom({ name: 'Бабината роза', colors: [] }, 'wish');
    const first = phone.addPhoto(roseId, photo(uid, 'a'), true);
    const second = phone.addPhoto(roseId, photo(uid, 'b'));
    const other = phone.addPhoto('peace', photo(uid, 'c'), true);
    const starred = (watch: ListsWatch) => watch.photos().filter((p) => p.main).map((p) => p.id).sort();
    await expect.poll(() => starred(laptop)).toEqual([first, other].sort());
    expect(phone.starPhoto(second)).toBe(true);
    expect(starred(phone)).toEqual([second, other].sort());
    await expect.poll(() => starred(laptop)).toEqual([second, other].sort());
    expect(galleryOf(laptop, roseId).find((p) => p.id === first)).not.toHaveProperty('main');
    expect(phone.starPhoto('no-such-photo')).toBe(false);
  });

  it('stays when the rose leaves My roses', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    phone.add('mine', 'peace');
    phone.addPhoto('peace', photo(uid, 'a'));
    await expect.poll(() => lists(laptop, 'peace')).toEqual(['mine']);
    phone.remove('mine', 'peace');
    expect(galleryOf(phone, 'peace')).toHaveLength(1);
    await expect.poll(() => lists(laptop, 'peace')).toEqual([]);
    expect(galleryOf(laptop, 'peace')).toHaveLength(1);
  });

  it('of her own rose goes with it, from its page or its last list, and undo brings it back', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    const roseId = phone.createCustom({ name: 'Бабината роза', colors: [] }, 'mine');
    phone.addPhoto(roseId, photo(uid, 'a'));
    await expect.poll(() => galleryOf(laptop, roseId)).toHaveLength(1);
    const change = phone.remove('mine', roseId);
    expect(galleryOf(phone, roseId)).toEqual([]);
    await expect.poll(() => galleryOf(laptop, roseId)).toEqual([]);
    change?.undo();
    await expect.poll(() => galleryOf(laptop, roseId)).toHaveLength(1);
    expect(phone.deleteCustom(roseId)).toBe(true);
    await expect.poll(() => galleryOf(laptop, roseId)).toEqual([]);
  });
});

const SOFIA: Place = { name: 'София', region: 'София-град', country: 'България', latitude: 42.69751, longitude: 23.32415, timezone: 'Europe/Sofia' };

describe('settings', () => {
  it('are none at first, are saved, reach the other device, and "Върни Русе" clears them', async () => {
    const [phone, laptop] = await twoDevices();
    expect(phone.settings()).toBeNull();
    phone.saveSettings({ place: SOFIA, calendarShift: 1 });
    expect(phone.settings()).toEqual({ place: SOFIA, calendarShift: 1 });
    await expect.poll(() => laptop.settings()).toEqual({ place: SOFIA, calendarShift: 1 });
    laptop.saveSettings({ place: { ...RUSE, region: undefined } as Place, calendarShift: -2 });
    await expect.poll(() => phone.settings()?.calendarShift).toBe(-2);
    phone.clearSettings();
    expect(phone.settings()).toBeNull();
    await expect.poll(() => laptop.settings()).toBeNull();
  });
});

describe('the backup', () => {
  const photo = (uid: string, id: string) => ({ path: `users/${uid}/photos/${id}.webp`, width: 1600, height: 1200 });

  /** Her data in a fixed order, comparable between devices and backups. */
  const sorted = (docs: readonly object[]) => docs.map((d) => JSON.stringify(Object.entries(d).sort())).sort();
  const inOrder = (data: BackupData) => ({
    lists: Object.fromEntries(LIST_NAMES.map((list) => [list, sorted(data.lists[list])])),
    customRoses: sorted(data.customRoses), notes: sorted(data.notes), photos: sorted(data.photos),
    settings: data.settings ? JSON.stringify({ ...data.settings, updatedAt: undefined }) : null,
  });
  const everything = (watch: ListsWatch) => inOrder(watch.exportData());

  it('is made from her data and passes its own check', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    phone.add('favourites', 'peace');
    phone.add('wish', 'iceberg', { priority: 3, shop: 'Розариум', price: 18.5 });
    const roseId = phone.createCustom({ name: 'Бабината роза', colors: ['pink'] }, 'mine', { plantedAt: '2026-04-01' });
    const noteId = phone.addNote('peace', { date: '2026-06-15', type: 'pruned', text: 'Резитба', photos: [photo(uid, 'a')] });
    const photoId = phone.addPhoto(roseId, photo(uid, 'b'));
    phone.saveSettings({ place: SOFIA, calendarShift: 1 });
    const data = phone.exportData();
    expect(data.settings).toEqual({ place: SOFIA, calendarShift: 1, updatedAt: expect.any(String) });
    expect(data.lists.favourites).toEqual([{ roseId: 'peace', addedAt: expect.any(String) }]);
    expect(data.lists.wish).toEqual([{ roseId: 'iceberg', priority: 3, shop: 'Розариум', price: 18.5, addedAt: expect.any(String) }]);
    expect(data.lists.mine).toEqual([{ customRoseId: roseId.slice('custom-'.length), plantedAt: '2026-04-01', addedAt: expect.any(String) }]);
    expect(data.customRoses).toEqual([expect.objectContaining({ id: roseId.slice('custom-'.length), name: 'Бабината роза' })]);
    expect(data.notes).toEqual([expect.objectContaining({ id: noteId, roseId: 'peace', text: 'Резитба', photos: [photo(uid, 'a')] })]);
    expect(data.photos).toEqual([expect.objectContaining({ id: photoId, ...photo(uid, 'b') })]);
    expect(parseBackup(backupFile(data, new Date()), uid)).toMatchObject(data);
  });

  it('restored, replaces all her data, on the server too', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    phone.add('favourites', 'peace');
    const roseId = phone.createCustom({ name: 'Бабината роза', colors: [] }, 'mine');
    phone.addNote(roseId, { date: '2026-06-15', type: 'planted', text: 'Засадена', photos: [] });
    phone.addPhoto(roseId, photo(uid, 'a'));
    const backup = parseBackup(backupFile(phone.exportData(), new Date()), uid)!;
    const before = inOrder(backup);
    expect(before.notes).toHaveLength(1);

    phone.remove('favourites', 'peace');
    phone.add('wish', 'iceberg');
    phone.deleteCustom(roseId);
    phone.addNote('iceberg', { date: '2026-06-16', type: 'other', text: 'След копието', photos: [] });
    await expect.poll(() => laptop.notes().map((n) => n.text)).toEqual(['След копието']);

    await phone.replaceAll(backup);
    expect(everything(phone)).toEqual(before);
    await expect.poll(() => everything(laptop)).toEqual(before);
    expect(laptop.customRoses().get(roseId)?.name).toBe('Бабината роза');
  });

  it('restored, brings back her place, and a backup without settings leaves Ruse', async () => {
    const uid = `user-${++users}`;
    const phone = await device(uid);
    const laptop = await device(uid);
    phone.saveSettings({ place: SOFIA, calendarShift: -1 });
    const withPlace = parseBackup(backupFile(phone.exportData(), new Date()), uid)!;
    phone.clearSettings();
    await phone.replaceAll(withPlace);
    expect(phone.settings()).toEqual({ place: SOFIA, calendarShift: -1 });
    await expect.poll(() => laptop.settings()).toEqual({ place: SOFIA, calendarShift: -1 });

    const before = phone.exportData();
    delete before.settings;
    const older = parseBackup(backupFile(before, new Date()), uid)!;
    expect(older.settings).toBeUndefined();
    await phone.replaceAll(older);
    expect(phone.settings()).toBeNull();
    await expect.poll(() => laptop.settings()).toBeNull();
  });
});
