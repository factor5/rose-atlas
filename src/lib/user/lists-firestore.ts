// The lists part of the user store, on Firestore (docs/specs/accounts-and-lists.md):
// users/{uid}/lists/{list}/entries/{roseId or custom-<customRoseId>}, and her own roses in users/{uid}/customRoses. Watches the three lists live (changes from another device
// appear while the app is open) and writes adds, removals, moves and the lists' fields. A write shows on the device at once and
// goes to the server when it can: Firestore's offline cache keeps it until the network returns, so writes are
// never awaited. A move between Wish list and My roses is one batch, so the two never both hold a rose. A field
// edit updates only the fields it names, so edits from two devices to different fields both stay. Her own rose
// lives only in her lists: taking it out of its last list deletes it in the same batch, with its notes and gallery.
// Notes (docs/specs/notes.md) are in users/{uid}/notes, one document per note, and belong to a rose, not to a
// list entry: they stay when a catalogue rose leaves its lists. The "Мои снимки" gallery is in users/{uid}/photos,
// one document per photo, and stays with the rose in the same way. Her backup (backup.ts) is made from the
// documents on the device, and restoring one replaces them all, on the server too. Her settings (her place and
// calendar shift, docs/specs/guides-and-calendar.md) are one document, users/{uid}/settings/main.
import {
  Timestamp,
  collection,
  deleteField,
  doc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import {
  FIELD_TYPES, LIST_NAMES, customEntryId, customRoseIdOf, emptyLists, onlyIn, otherList, perList,
  type CustomRose, type CustomRoseFields, type Entry, type FieldsEdit, type ListFields, type ListName, type ListsState,
} from './lists';
import type { BackupData, BackupDoc } from './backup';
import { isNoteType, photoRecord, photosOf, starChanges, type GalleryPhoto, type Note, type NoteFields, type NotePhoto } from './notes';
import { settingsOf, type Settings } from './settings';

/** What an add or removal did, with its undo for the toast. */
export interface ListChange {
  list: ListName;
  kind: 'added' | 'removed';
  /** The list the rose was taken out of, when adding to Wish list or My roses moved it. */
  movedFrom?: ListName;
  /** Puts back what was there before, the time it was first added included. */
  undo(): void;
}

/** Her own roses by their id in the lists (`custom-<customRoseId>`). */
export type CustomRoses = ReadonlyMap<string, CustomRose>;

export interface ListsWatch {
  /** Settles once all three lists and her own roses are known (from the device's cache when offline). */
  ready: Promise<void>;
  state(): ListsState;
  customRoses(): CustomRoses;
  /** All her notes, in no particular order. */
  notes(): readonly Note[];
  /** All her gallery photos, in no particular order. */
  photos(): readonly GalleryPhoto[];
  /** Her settings; null without a settings document (Ruse, no shift). */
  settings(): Settings | null;
  /** Saves her place and calendar shift. */
  saveSettings(settings: Settings): void;
  /** Deletes her settings, so Ruse with no shift applies again ("Върни Русе"). */
  clearSettings(): void;
  /**
   * Adds a rose to a list with its first `fields`, moving it out of the other of Wish list and My roses (whose
   * fields go with it); null if it is there already.
   */
  add<L extends ListName>(list: L, roseId: string, fields?: ListFields[L]): ListChange | null;
  /** Sets the fields named in `edit` and clears those set to null; false if the rose is not in the list. */
  edit<L extends ListName>(list: L, roseId: string, edit: FieldsEdit<L>): boolean;
  /** Takes a rose out of a list; null if it is not in it. Her own rose leaving its last list is deleted too. */
  remove(list: ListName, roseId: string): ListChange | null;
  /** Adds her own rose to a list, with the list's first `fields`; returns its id in the lists. */
  createCustom<L extends ListName>(rose: CustomRoseFields, list: L, fields?: ListFields[L]): string;
  /** Replaces her own rose's facts; false if there is no such rose. */
  editCustom(roseId: string, rose: CustomRoseFields): boolean;
  /** Deletes her own rose and takes it out of every list; false if there is no such rose. */
  deleteCustom(roseId: string): boolean;
  /** Writes a note on a rose (in a list or not); returns the note's id. */
  addNote(roseId: string, fields: NoteFields): string;
  /**
   * Saves a note's date, type, text and photos; only the ones that changed are written, so edits from two devices to
   * different fields both stay. False if there is no such note.
   */
  editNote(noteId: string, fields: NoteFields): boolean;
  /** Deletes a note; returns its undo, or null if there is no such note. */
  deleteNote(noteId: string): (() => void) | null;
  /** Adds a photo to a rose's gallery, with `main` as her main photo of it (clearing any other star); returns the record's id. */
  addPhoto(roseId: string, photo: NotePhoto, main?: boolean): string;
  /** Makes a gallery photo her main photo of its rose, clearing the star on its others in the same batch; false if there is no such photo. */
  starPhoto(photoId: string): boolean;
  /** Deletes a gallery photo's record; returns its undo, or null if there is no such photo. */
  deletePhoto(photoId: string): (() => void) | null;
  /** Everything of hers on the device, for her backup; works offline. */
  exportData(): BackupData;
  /**
   * Replaces all her lists, own roses, notes and gallery with a backup's, which must already be checked
   * (`parseBackup`); resolves once the server has it all.
   */
  replaceAll(data: BackupData): Promise<void>;
  stop(): void;
}

const CUSTOM_ROSES = 'customRoses';
const NOTES = 'notes';
const PHOTOS = 'photos';
const SETTINGS = 'settings';
/** The one settings document's id. */
const SETTINGS_ID = 'main';
type Store = ListName | typeof CUSTOM_ROSES | typeof NOTES | typeof PHOTOS | typeof SETTINGS;
const STORES: readonly Store[] = [...LIST_NAMES, CUSTOM_ROSES, NOTES, PHOTOS, SETTINGS];
/** The stores that are collections of their own under users/{uid}, not lists. */
const OWN_COLLECTIONS: readonly Store[] = [CUSTOM_ROSES, NOTES, PHOTOS, SETTINGS];
const emptyStores = (): Record<Store, Map<string, DocumentData>> => ({
  ...perList(() => new Map<string, DocumentData>()), [CUSTOM_ROSES]: new Map(), [NOTES]: new Map(), [PHOTOS]: new Map(), [SETTINGS]: new Map(),
});

/**
 * One document to set (to `local` on the device, `remote` on the server) or delete (null); with `update`, only
 * the fields in `remote` change on the server.
 */
interface Write {
  /** A list, her own roses, the notes or the gallery. */
  store: Store;
  id: string;
  local: DocumentData | null;
  remote: DocumentData | null;
  update?: boolean;
}

/** The fields that hold a time: Firestore timestamps on the server, ISO strings in a backup. */
const TIME_FIELDS = ['addedAt', 'createdAt', 'updatedAt'];
/** The most writes in one batch, as Firestore allows. */
const BATCH_SIZE = 500;

/** A document as it goes into a backup: its times as ISO strings. */
const toBackup = (data: DocumentData): BackupDoc =>
  Object.fromEntries(Object.entries(data).map(([field, value]) => [field, value instanceof Timestamp ? value.toDate().toISOString() : value]));

/** A document from a backup as it goes to Firestore: its times as timestamps, and without its id. */
function fromBackup(record: BackupDoc): DocumentData {
  const data: DocumentData = { ...record };
  delete data.id;
  for (const field of TIME_FIELDS) {
    if (typeof data[field] === 'string') data[field] = Timestamp.fromDate(new Date(data[field]));
  }
  return data;
}

const millis = (value: unknown) => (value instanceof Timestamp ? value.seconds * 1000 + value.nanoseconds / 1e6 : 0);

/** What an entry's document says it is for: a catalogue rose, or her own. */
const entryFor = (roseId: string) => {
  const customRoseId = customRoseIdOf(roseId);
  return customRoseId === null ? { roseId } : { customRoseId };
};

/** Her own rose as the screens see it, or undefined when the document is not one. */
function customRoseOf(customRoseId: string, data: DocumentData): CustomRose | undefined {
  if (typeof data.name !== 'string') return undefined;
  return {
    id: customEntryId(customRoseId),
    customRoseId,
    name: data.name,
    ...(typeof data.classId === 'string' ? { classId: data.classId } : {}),
    colors: Array.isArray(data.colors) ? data.colors.filter((c): c is string => typeof c === 'string') : [],
    ...(typeof data.description === 'string' ? { description: data.description } : {}),
  };
}

/** A note as the screens see it, or undefined when the document is not one. */
function noteOf(id: string, data: DocumentData): Note | undefined {
  const roseId = typeof data.roseId === 'string' ? data.roseId
    : typeof data.customRoseId === 'string' ? customEntryId(data.customRoseId) : undefined;
  if (!roseId || typeof data.date !== 'string' || typeof data.text !== 'string' || !isNoteType(data.type)) return undefined;
  return { id, roseId, date: data.date, type: data.type, text: data.text, photos: photosOf(data.photos), createdAt: millis(data.createdAt) };
}

/** A gallery photo as the screens see it, or undefined when the document is not one. */
function galleryPhotoOf(id: string, data: DocumentData): GalleryPhoto | undefined {
  const roseId = typeof data.roseId === 'string' ? data.roseId
    : typeof data.customRoseId === 'string' ? customEntryId(data.customRoseId) : undefined;
  const [photo] = photosOf([data]);
  if (!roseId || !photo) return undefined;
  return { id, roseId, ...photo, addedAt: millis(data.addedAt), ...(data.main === true ? { main: true } : {}) };
}

/** What changed, handed to `onChange`. */
export interface ListsSnapshot {
  state: ListsState;
  customRoses: CustomRoses;
  notes: readonly Note[];
  photos: readonly GalleryPhoto[];
  /** Null without a settings document. */
  settings: Settings | null;
}

export function watchLists(db: Firestore, uid: string, onChange?: (snapshot: ListsSnapshot) => void): ListsWatch {
  // What the screens see: each store's last snapshot with her changes the server has not confirmed yet on
  // top. A snapshot can come after a newer change was made (two quick taps; writing to the cache takes time),
  // so a change is kept here until the server has it, as Firestore itself does, rather than undone on screen.
  const raw = emptyStores();
  const server = emptyStores();
  const pending = new Map<string, { store: Store; id: string; local: DocumentData | null; write: number }>();
  let writeCount = 0;
  const pendingKey = (store: Store, id: string) => `${store}/${id}`;
  function rebuild(store: Store) {
    const map = new Map(server[store]);
    for (const { store: s, id, local } of pending.values()) {
      if (s !== store) continue;
      if (local) map.set(id, local);
      else map.delete(id);
    }
    raw[store] = map;
  }
  /** Shows `changes` at once; the returned function drops them once the server has them, or refused them. */
  function hold(changes: readonly { store: Store; id: string; local: DocumentData | null }[]): () => void {
    const write = ++writeCount;
    for (const { store, id, local } of changes) pending.set(pendingKey(store, id), { store, id, local, write });
    new Set(changes.map((c) => c.store)).forEach(rebuild);
    publish();
    return () => {
      const stores = new Set<Store>();
      for (const { store, id } of changes) {
        const key = pendingKey(store, id);
        if (pending.get(key)?.write !== write) continue;
        pending.delete(key);
        stores.add(store);
      }
      if (!stores.size) return;
      stores.forEach(rebuild);
      publish();
    };
  }
  let state = emptyLists();
  let custom: CustomRoses = new Map();
  let notes: readonly Note[] = [];
  let photos: readonly GalleryPhoto[] = [];
  let settings: Settings | null = null;
  const collectionOf = (store: Store) =>
    OWN_COLLECTIONS.includes(store) ? collection(db, 'users', uid, store) : collection(db, 'users', uid, 'lists', store, 'entries');

  function publish() {
    state = emptyLists();
    for (const list of LIST_NAMES) {
      const map = new Map<string, Entry>();
      for (const [id, data] of raw[list]) {
        const roseId = typeof data.roseId === 'string' ? data.roseId
          : typeof data.customRoseId === 'string' ? customEntryId(data.customRoseId) : undefined;
        if (!roseId) continue;
        const entry: Entry = { list, roseId, addedAt: millis(data.addedAt) };
        // Only the list's own fields, of the right type; anything else is left out rather than shown wrong.
        for (const [field, type] of Object.entries(FIELD_TYPES[list])) {
          if (typeof data[field] === type) Object.assign(entry, { [field]: data[field] });
        }
        map.set(id, entry);
      }
      state[list] = map;
    }
    custom = new Map([...raw[CUSTOM_ROSES]].flatMap(([id, data]) => {
      const rose = customRoseOf(id, data);
      return rose ? [[rose.id, rose] as const] : [];
    }));
    notes = [...raw[NOTES]].flatMap(([id, data]) => noteOf(id, data) ?? []);
    photos = [...raw[PHOTOS]].flatMap(([id, data]) => galleryPhotoOf(id, data) ?? []);
    const settingsData = raw[SETTINGS].get(SETTINGS_ID);
    settings = settingsData ? settingsOf(settingsData) : null;
    onChange?.({ state, customRoses: custom, notes, photos, settings });
  }

  let settle: { resolve: () => void; reject: (e: unknown) => void };
  const ready = new Promise<void>((resolve, reject) => (settle = { resolve, reject }));
  const known = new Set<Store>();
  const unsubscribes = STORES.map((store) =>
    onSnapshot(
      collectionOf(store),
      (snap) => {
        server[store] = new Map(snap.docs.map((d) => [d.id, d.data({ serverTimestamps: 'estimate' })]));
        rebuild(store);
        known.add(store);
        if (known.size === STORES.length) settle.resolve();
        publish();
      },
      (error) => settle.reject(error),
    ),
  );

  function apply(writes: Write[]) {
    const batch = writeBatch(db);
    for (const { store, id, remote, update } of writes) {
      const ref = doc(collectionOf(store), id);
      if (remote && update) batch.update(ref, remote);
      else if (remote) batch.set(ref, remote);
      else batch.delete(ref);
    }
    const release = hold(writes);
    // Resolves only once the server has it; offline it waits, and the cache already shows the change.
    batch.commit()
      .catch((error) => console.error('Розов атлас: a list change was refused', error))
      .finally(release);
  }

  /** Applies `writes` and returns their change, whose undo puts back `before`. */
  function change(list: ListName, kind: ListChange['kind'], writes: Write[], before: Write[], movedFrom?: ListName): ListChange {
    apply(writes);
    let undone = false;
    return {
      list,
      kind,
      ...(movedFrom ? { movedFrom } : {}),
      undo() {
        if (undone) return;
        undone = true;
        apply(before);
      },
    };
  }

  const keep = (store: Store, id: string): Write => {
    const data = raw[store].get(id) ?? null;
    return { store, id, local: data, remote: data };
  };

  /** A new entry for `roseId` in `list`, added now. */
  const newEntry = (list: ListName, roseId: string, fields: object): Write => ({
    store: list,
    id: roseId,
    local: { ...fields, ...entryFor(roseId), addedAt: Timestamp.now() },
    remote: { ...fields, ...entryFor(roseId), addedAt: serverTimestamp() },
  });

  /** Deletes of her own rose's notes and gallery photos, to go in the same batch as the rose. */
  const recordsOfCustom = (customRoseId: string): Write[] =>
    ([NOTES, PHOTOS] as const).flatMap((store) => [...raw[store]].filter(([, data]) => data.customRoseId === customRoseId)
      .map(([id]): Write => ({ store, id, local: null, remote: null })));

  /** Sets or clears the star on a gallery photo, leaving its other fields; none if there is no such photo. */
  const starWrite = (id: string, main: boolean): Write[] => {
    const before = raw[PHOTOS].get(id);
    if (!before) return [];
    const local = { ...before };
    if (main) local.main = true;
    else delete local.main;
    return [{ store: PHOTOS, id, local, remote: { main: main ? true : deleteField() }, update: true }];
  };

  /** Deletes a document of `store`; returns its undo, or null if there is no such document. */
  function deleteWithUndo(store: Store, id: string): (() => void) | null {
    if (!raw[store].has(id)) return null;
    const before = keep(store, id);
    apply([{ store, id, local: null, remote: null }]);
    let undone = false;
    return () => {
      if (undone) return;
      undone = true;
      apply([before]);
    };
  }

  const noteData = (fields: NoteFields) => ({
    date: fields.date, type: fields.type, text: fields.text,
    photos: fields.photos.map(photoRecord),
  });
  /** Whether two field values are equal, lists of photos included. */
  const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

  return {
    ready,
    state: () => state,
    customRoses: () => custom,
    notes: () => notes,
    photos: () => photos,
    settings: () => settings,
    saveSettings({ place, calendarShift }) {
      // A place without a region leaves the field out: Firestore takes no undefined.
      const { region, ...rest } = place;
      const data = { place: region ? { ...rest, region } : rest, calendarShift };
      apply([{ store: SETTINGS, id: SETTINGS_ID, local: { ...data, updatedAt: Timestamp.now() }, remote: { ...data, updatedAt: serverTimestamp() } }]);
    },
    clearSettings() {
      if (raw[SETTINGS].has(SETTINGS_ID)) apply([{ store: SETTINGS, id: SETTINGS_ID, local: null, remote: null }]);
    },
    add(list, roseId, fields = {}) {
      if (raw[list].has(roseId)) return null;
      const writes: Write[] = [newEntry(list, roseId, fields)];
      const before: Write[] = [{ store: list, id: roseId, local: null, remote: null }];
      const other = otherList(list);
      const moved = other && raw[other].has(roseId) ? other : undefined;
      if (moved) {
        before.push(keep(moved, roseId));
        writes.push({ store: moved, id: roseId, local: null, remote: null });
      }
      return change(list, 'added', writes, before, moved);
    },
    remove(list, roseId) {
      if (!raw[list].has(roseId)) return null;
      const writes: Write[] = [{ store: list, id: roseId, local: null, remote: null }];
      const before = [keep(list, roseId)];
      // Her own rose lives only in her lists: leaving the last one deletes it, and undo brings it back.
      const customRoseId = customRoseIdOf(roseId);
      if (customRoseId !== null && raw[CUSTOM_ROSES].has(customRoseId) && onlyIn((other) => raw[other].has(roseId), list)) {
        writes.push({ store: CUSTOM_ROSES, id: customRoseId, local: null, remote: null });
        before.push(keep(CUSTOM_ROSES, customRoseId));
        for (const write of recordsOfCustom(customRoseId)) {
          writes.push(write);
          before.push(keep(write.store, write.id));
        }
      }
      return change(list, 'removed', writes, before);
    },
    createCustom(rose, list, fields = {}) {
      const customRoseId = doc(collectionOf(CUSTOM_ROSES)).id;
      const roseId = customEntryId(customRoseId);
      apply([
        {
          store: CUSTOM_ROSES,
          id: customRoseId,
          local: { ...rose, createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
          remote: { ...rose, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
        },
        newEntry(list, roseId, fields),
      ]);
      return roseId;
    },
    editCustom(roseId, rose) {
      const customRoseId = customRoseIdOf(roseId);
      const before = customRoseId === null ? undefined : raw[CUSTOM_ROSES].get(customRoseId);
      if (!before) return false;
      // The facts are replaced whole: a class or description she took away is cleared.
      const { classId, description, ...rest } = rose;
      const local: DocumentData = { ...before, ...rest, updatedAt: Timestamp.now() };
      delete local.classId;
      delete local.description;
      Object.assign(local, classId ? { classId } : {}, description ? { description } : {});
      const remote = { ...rest, classId: classId ?? deleteField(), description: description ?? deleteField(), updatedAt: serverTimestamp() };
      apply([{ store: CUSTOM_ROSES, id: customRoseId!, local, remote, update: true }]);
      return true;
    },
    deleteCustom(roseId) {
      const customRoseId = customRoseIdOf(roseId);
      if (customRoseId === null || !raw[CUSTOM_ROSES].has(customRoseId)) return false;
      apply([
        { store: CUSTOM_ROSES, id: customRoseId, local: null, remote: null },
        ...LIST_NAMES.filter((list) => raw[list].has(roseId)).map((list): Write => ({ store: list, id: roseId, local: null, remote: null })),
        ...recordsOfCustom(customRoseId),
      ]);
      return true;
    },
    addNote(roseId, fields) {
      const id = doc(collectionOf(NOTES)).id;
      const data = { ...entryFor(roseId), ...noteData(fields) };
      apply([{
        store: NOTES,
        id,
        local: { ...data, createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
        remote: { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
      }]);
      return id;
    },
    editNote(noteId, fields) {
      const before = raw[NOTES].get(noteId);
      if (!before) return false;
      const changed = Object.fromEntries(Object.entries(noteData(fields)).filter(([field, value]) => !sameValue(before[field] ?? (field === 'photos' ? [] : undefined), value)));
      if (!Object.keys(changed).length) return true;
      apply([{
        store: NOTES,
        id: noteId,
        local: { ...before, ...changed, updatedAt: Timestamp.now() },
        remote: { ...changed, updatedAt: serverTimestamp() },
        update: true,
      }]);
      return true;
    },
    deleteNote: (noteId) => deleteWithUndo(NOTES, noteId),
    addPhoto(roseId, photo, main = false) {
      const id = doc(collectionOf(PHOTOS)).id;
      const data = { ...entryFor(roseId), ...photoRecord(photo), ...(main ? { main: true } : {}) };
      apply([
        { store: PHOTOS, id, local: { ...data, addedAt: Timestamp.now() }, remote: { ...data, addedAt: serverTimestamp() } },
        // Her earlier main photo of the rose loses its star in the same batch.
        ...(main ? starChanges([...photos.filter((p) => p.roseId === roseId), { id, main: true }], id).flatMap((c) => starWrite(c.id, c.main)) : []),
      ]);
      return id;
    },
    starPhoto(photoId) {
      const photo = photos.find((p) => p.id === photoId);
      if (!photo) return false;
      const writes = starChanges(photos.filter((p) => p.roseId === photo.roseId), photoId).flatMap(({ id, main }) => starWrite(id, main));
      if (writes.length) apply(writes);
      return true;
    },
    deletePhoto: (photoId) => deleteWithUndo(PHOTOS, photoId),
    exportData() {
      // An entry's id is its rose's, which the entry holds; the other documents keep theirs as `id`.
      const withIds = (store: Store) => [...raw[store]].map(([id, data]) => ({ id, ...toBackup(data) }));
      return {
        lists: Object.fromEntries(LIST_NAMES.map((list) => [list, [...raw[list].values()].map(toBackup)])) as BackupData['lists'],
        customRoses: withIds(CUSTOM_ROSES),
        notes: withIds(NOTES),
        photos: withIds(PHOTOS),
        ...(raw[SETTINGS].has(SETTINGS_ID) ? { settings: toBackup(raw[SETTINGS].get(SETTINGS_ID)!) } : {}),
      };
    },
    async replaceAll(data) {
      const next = emptyStores();
      for (const list of LIST_NAMES) {
        for (const entry of data.lists[list]) {
          const roseId = typeof entry.roseId === 'string' ? entry.roseId : customEntryId(String(entry.customRoseId));
          next[list].set(roseId, fromBackup(entry));
        }
      }
      for (const store of [CUSTOM_ROSES, NOTES, PHOTOS] as const) {
        for (const record of data[store]) next[store].set(String(record.id), fromBackup(record));
      }
      // A backup from before settings were kept has none: she is back to Ruse, as the file says.
      if (data.settings) next[SETTINGS].set(SETTINGS_ID, fromBackup(data.settings));
      // What is not in the backup goes; what is, is written whole over what was there.
      const writes = STORES.flatMap((store) => [
        ...[...raw[store].keys()].filter((id) => !next[store].has(id)).map((id) => ({ store, id, value: null })),
        ...[...next[store]].map(([id, value]) => ({ store, id, value })),
      ]);
      const release = hold(writes.map(({ store, id, value }) => ({ store, id, local: value })));
      const commits: Promise<void>[] = [];
      for (let start = 0; start < writes.length; start += BATCH_SIZE) {
        const batch = writeBatch(db);
        for (const { store, id, value } of writes.slice(start, start + BATCH_SIZE)) {
          const ref = doc(collectionOf(store), id);
          if (value) batch.set(ref, value);
          else batch.delete(ref);
        }
        commits.push(batch.commit());
      }
      await Promise.all(commits).finally(release);
    },
    edit(list, roseId, edit) {
      const before = raw[list].get(roseId);
      if (!before) return false;
      const local = { ...before };
      const remote: DocumentData = {};
      for (const [field, value] of Object.entries(edit)) {
        if (value === undefined) continue;
        if (value === null) delete local[field];
        else local[field] = value;
        remote[field] = value ?? deleteField();
      }
      if (Object.keys(remote).length) apply([{ store: list, id: roseId, local, remote, update: true }]);
      return true;
    },
    stop: () => unsubscribes.forEach((unsubscribe) => unsubscribe()),
  };
}
