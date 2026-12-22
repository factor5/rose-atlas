// The three personal lists as the screens see them (docs/specs/accounts-and-lists.md): which lists a rose is
// in, and a list's roses, newest first. Plain data, so screens and the catalogue filter can use it without
// loading Firebase; lists-firestore.ts keeps it in step with Firestore.

/** In the order of the segments in Градина: Имам я, Искам я, Любими. */
export const LIST_NAMES = ['mine', 'wish', 'favourites'] as const;
export type ListName = (typeof LIST_NAMES)[number];

export interface Entry {
  list: ListName;
  roseId: string;
  /** When it was added, in milliseconds; the device's estimate until the server has the write. */
  addedAt: number;
}

/** Each list's entries by rose id. */
export type ListsState = Record<ListName, ReadonlyMap<string, Entry>>;

export const emptyLists = (): ListsState => ({ mine: new Map(), wish: new Map(), favourites: new Map() });

/** Wish list and My roses exclude each other; Любими goes with either. */
export function otherList(list: ListName): ListName | null {
  return list === 'wish' ? 'mine' : list === 'mine' ? 'wish' : null;
}

/** The lists a rose is in, in segment order. */
export function listsOf(state: ListsState, roseId: string): ListName[] {
  return LIST_NAMES.filter((list) => state[list].has(roseId));
}

/** A list's entries, the most recently added first. */
export function newestFirst(state: ListsState, list: ListName): Entry[] {
  return [...state[list].values()].sort((a, b) => b.addedAt - a.addedAt);
}
