// The lists part of the user store, on Firestore (docs/specs/accounts-and-lists.md):
// users/{uid}/lists/{list}/entries/{roseId}. Watches the three lists live (changes from another device
// appear while the app is open) and writes adds, removals, moves and the lists' fields. A write shows on the device at once and
// goes to the server when it can: Firestore's offline cache keeps it until the network returns, so writes are
// never awaited. A move between Wish list and My roses is one batch, so the two never both hold a rose. A field
// edit updates only the fields it names, so edits from two devices to different fields both stay.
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
  FIELD_TYPES, LIST_NAMES, emptyLists, otherList, perList, type Entry, type FieldsEdit, type ListFields, type ListName, type ListsState,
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

export interface ListsWatch {
  /** Settles once all three lists are known (from the device's cache when offline). */
  ready: Promise<void>;
  state(): ListsState;
  /**
   * Adds a rose to a list with its first `fields`, moving it out of the other of Wish list and My roses (whose
   * fields go with it); null if it is there already.
   */
  add<L extends ListName>(list: L, roseId: string, fields?: ListFields[L]): ListChange | null;
  /** Sets the fields named in `edit` and clears those set to null; false if the rose is not in the list. */
  edit<L extends ListName>(list: L, roseId: string, edit: FieldsEdit<L>): boolean;
  /** Takes a rose out of a list; null if it is not in it. */
  remove(list: ListName, roseId: string): ListChange | null;
  stop(): void;
}

/**
 * One document to set (to `local` on the device, `remote` on the server) or delete (null); with `update`, only
 * the fields in `remote` change on the server.
 */
interface Write {
  list: ListName;
  id: string;
  local: DocumentData | null;
  remote: DocumentData | null;
  update?: boolean;
}

const millis = (value: unknown) => (value instanceof Timestamp ? value.seconds * 1000 + value.nanoseconds / 1e6 : 0);

export function watchLists(db: Firestore, uid: string, onChange?: (state: ListsState) => void): ListsWatch {
  const raw = perList(() => new Map<string, DocumentData>());
  let state = emptyLists();
  const entries = (list: ListName) => collection(db, 'users', uid, 'lists', list, 'entries');

  function publish() {
    state = emptyLists();
    for (const list of LIST_NAMES) {
      const map = new Map<string, Entry>();
      for (const [id, data] of raw[list]) {
        if (typeof data.roseId !== 'string') continue;
        const entry: Entry = { list, roseId: data.roseId, addedAt: millis(data.addedAt) };
        // Only the list's own fields, of the right type; anything else is left out rather than shown wrong.
        for (const [field, type] of Object.entries(FIELD_TYPES[list])) {
          if (typeof data[field] === type) Object.assign(entry, { [field]: data[field] });
        }
        map.set(id, entry);
      }
      state[list] = map;
    }
    onChange?.(state);
  }

  let settle: { resolve: () => void; reject: (e: unknown) => void };
  const ready = new Promise<void>((resolve, reject) => (settle = { resolve, reject }));
  const known = new Set<ListName>();
  const unsubscribes = LIST_NAMES.map((list) =>
    onSnapshot(
      entries(list),
      (snap) => {
        raw[list] = new Map(snap.docs.map((d) => [d.id, d.data({ serverTimestamps: 'estimate' })]));
        known.add(list);
        if (known.size === LIST_NAMES.length) settle.resolve();
        publish();
      },
      (error) => settle.reject(error),
    ),
  );

  function apply(writes: Write[]) {
    const batch = writeBatch(db);
    for (const { list, id, local, remote, update } of writes) {
      if (local) raw[list].set(id, local);
      else raw[list].delete(id);
      const ref = doc(entries(list), id);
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

  const keep = (list: ListName, id: string): Write => {
    const data = raw[list].get(id) ?? null;
    return { list, id, local: data, remote: data };
  };

  return {
    ready,
    state: () => state,
    add(list, roseId, fields = {}) {
      if (raw[list].has(roseId)) return null;
      const writes: Write[] = [{
        list,
        id: roseId,
        local: { ...fields, roseId, addedAt: Timestamp.now() },
        remote: { ...fields, roseId, addedAt: serverTimestamp() },
      }];
      const before: Write[] = [{ list, id: roseId, local: null, remote: null }];
      const other = otherList(list);
      const moved = other && raw[other].has(roseId) ? other : undefined;
      if (moved) {
        before.push(keep(moved, roseId));
        writes.push({ list: moved, id: roseId, local: null, remote: null });
      }
      return change(list, 'added', writes, before, moved);
    },
    remove(list, roseId) {
      if (!raw[list].has(roseId)) return null;
      return change(list, 'removed', [{ list, id: roseId, local: null, remote: null }], [keep(list, roseId)]);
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
      if (Object.keys(remote).length) apply([{ list, id: roseId, local, remote, update: true }]);
      return true;
    },
    stop: () => unsubscribes.forEach((unsubscribe) => unsubscribe()),
  };
}
