// The lists part of the user store, on Firestore (docs/specs/accounts-and-lists.md):
// users/{uid}/lists/{list}/entries/{roseId}. Watches the three lists live (changes from another device
// appear while the app is open) and writes adds, removals and moves. A write shows on the device at once and
// goes to the server when it can: Firestore's offline cache keeps it until the network returns, so writes are
// never awaited. A move between Wish list and My roses is one batch, so the two never both hold a rose.
import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import { LIST_NAMES, emptyLists, otherList, type Entry, type ListName, type ListsState } from './lists';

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
  /** Adds a rose to a list, moving it out of the other of Wish list and My roses; null if it is there already. */
  add(list: ListName, roseId: string): ListChange | null;
  /** Takes a rose out of a list; null if it is not in it. */
  remove(list: ListName, roseId: string): ListChange | null;
  stop(): void;
}

/** One document to set (to `local` on the device, `remote` on the server) or delete (null). */
interface Write {
  list: ListName;
  id: string;
  local: DocumentData | null;
  remote: DocumentData | null;
}

const millis = (value: unknown) => (value instanceof Timestamp ? value.seconds * 1000 + value.nanoseconds / 1e6 : 0);

export function watchLists(db: Firestore, uid: string, onChange?: (state: ListsState) => void): ListsWatch {
  const raw: Record<ListName, Map<string, DocumentData>> = { mine: new Map(), wish: new Map(), favourites: new Map() };
  let state = emptyLists();
  const entries = (list: ListName) => collection(db, 'users', uid, 'lists', list, 'entries');

  function publish() {
    state = emptyLists();
    for (const list of LIST_NAMES) {
      const map = new Map<string, Entry>();
      for (const [id, data] of raw[list]) {
        if (typeof data.roseId === 'string') map.set(id, { list, roseId: data.roseId, addedAt: millis(data.addedAt) });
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
    for (const { list, id, local, remote } of writes) {
      if (local) raw[list].set(id, local);
      else raw[list].delete(id);
      const ref = doc(entries(list), id);
      if (remote) batch.set(ref, remote);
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
    add(list, roseId) {
      if (raw[list].has(roseId)) return null;
      const writes: Write[] = [{ list, id: roseId, local: { roseId, addedAt: Timestamp.now() }, remote: { roseId, addedAt: serverTimestamp() } }];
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
    stop: () => unsubscribes.forEach((unsubscribe) => unsubscribe()),
  };
}
