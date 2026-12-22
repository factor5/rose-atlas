// The lists part of the user store, on Firestore (docs/specs/accounts-and-lists.md):
// users/{uid}/lists/{list}/entries/{roseId or custom-<customRoseId>}, and her own roses in users/{uid}/customRoses. Watches the three lists live (changes from another device
// appear while the app is open) and writes adds, removals, moves and the lists' fields. A write shows on the device at once and
// goes to the server when it can: Firestore's offline cache keeps it until the network returns, so writes are
// never awaited. A move between Wish list and My roses is one batch, so the two never both hold a rose. A field
// edit updates only the fields it names, so edits from two devices to different fields both stay. Her own rose
// lives only in her lists: taking it out of its last list deletes it in the same batch.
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
  stop(): void;
}

const CUSTOM_ROSES = 'customRoses';
type Store = ListName | typeof CUSTOM_ROSES;
const STORES: readonly Store[] = [...LIST_NAMES, CUSTOM_ROSES];

/**
 * One document to set (to `local` on the device, `remote` on the server) or delete (null); with `update`, only
 * the fields in `remote` change on the server.
 */
interface Write {
  /** A list, or her own roses. */
  store: Store;
  id: string;
  local: DocumentData | null;
  remote: DocumentData | null;
  update?: boolean;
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

export function watchLists(
  db: Firestore, uid: string, onChange?: (state: ListsState, customRoses: CustomRoses) => void,
): ListsWatch {
  const raw: Record<Store, Map<string, DocumentData>> = { ...perList(() => new Map<string, DocumentData>()), [CUSTOM_ROSES]: new Map() };
  let state = emptyLists();
  let custom: CustomRoses = new Map();
  const collectionOf = (store: Store) =>
    store === CUSTOM_ROSES ? collection(db, 'users', uid, CUSTOM_ROSES) : collection(db, 'users', uid, 'lists', store, 'entries');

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
    onChange?.(state, custom);
  }

  let settle: { resolve: () => void; reject: (e: unknown) => void };
  const ready = new Promise<void>((resolve, reject) => (settle = { resolve, reject }));
  const known = new Set<Store>();
  const unsubscribes = STORES.map((store) =>
    onSnapshot(
      collectionOf(store),
      (snap) => {
        raw[store] = new Map(snap.docs.map((d) => [d.id, d.data({ serverTimestamps: 'estimate' })]));
        known.add(store);
        if (known.size === STORES.length) settle.resolve();
        publish();
      },
      (error) => settle.reject(error),
    ),
  );

  function apply(writes: Write[]) {
    const batch = writeBatch(db);
    for (const { store, id, local, remote, update } of writes) {
      if (local) raw[store].set(id, local);
      else raw[store].delete(id);
      const ref = doc(collectionOf(store), id);
      if (remote && update) batch.update(ref, remote);
      else if (remote) batch.set(ref, remote);
      else batch.delete(ref);
    }
    publish();
    // Resolves only once the server has it; offline it waits, and the cache already shows the change.
    batch.commit().catch((error) => console.error('Розов атлас: a list change was refused', error));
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

  return {
    ready,
    state: () => state,
    customRoses: () => custom,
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
      ]);
      return true;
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
