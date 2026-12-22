// The three personal lists as the screens see them (docs/specs/accounts-and-lists.md): which lists a rose is
// in, and a list's roses, newest first. Plain data, so screens and the catalogue filter can use it without
// loading Firebase; lists-firestore.ts keeps it in step with Firestore.

/** In the order of the segments in Градина: Имам я, Искам я, Любими. */
export const LIST_NAMES = ['mine', 'wish', 'favourites'] as const;
export type ListName = (typeof LIST_NAMES)[number];

/** What she fills in for a rose in Искам я. */
export interface WishFields {
  /** 1 to 3 stars; 2 until she chooses (`priorityOf`). */
  priority?: number;
  /** Where to buy it: free text or a link. */
  shop?: string;
  /** In euros. */
  price?: number;
  note?: string;
}

/** What she fills in for a rose in Имам я. */
export interface MineFields {
  /** The day it was planted, `YYYY-MM-DD`; set to the day it was added. */
  plantedAt?: string;
  /** Its place in the garden. */
  location?: string;
  /** Where it came from. */
  source?: string;
}

/** The fields of each list; Любими has none. */
export interface ListFields {
  favourites: Record<never, never>;
  wish: WishFields;
  mine: MineFields;
}

/** A change to a list's fields: a value sets the field, null clears it. */
export type FieldsEdit<L extends ListName> = { [K in keyof ListFields[L]]?: ListFields[L][K] | null };

export interface Entry extends WishFields, MineFields {
  list: ListName;
  roseId: string;
  /** When it was added, in milliseconds; the device's estimate until the server has the write. */
  addedAt: number;
}

/** The field names each list keeps, and the type of each, as the security rules check them. */
export const FIELD_TYPES = {
  favourites: {},
  wish: { priority: 'number', shop: 'string', price: 'number', note: 'string' },
  mine: { plantedAt: 'string', location: 'string', source: 'string' },
} as const satisfies { [L in ListName]: { [K in keyof ListFields[L]]-?: 'string' | 'number' } };

/** The longest text each field takes, as in firestore.rules. */
export const MAX_LENGTH = { shop: 500, note: 1000, location: 200, source: 200 } as const;

export const DEFAULT_PRIORITY = 2;
export const MAX_PRICE = 100000;

export const priorityOf = (entry: Pick<Entry, 'priority'>): number => entry.priority ?? DEFAULT_PRIORITY;

/** Each list's entries by rose id. */
export type ListsState = Record<ListName, ReadonlyMap<string, Entry>>;

/** One empty value per list, e.g. an empty map. */
export const perList = <T>(empty: () => T): Record<ListName, T> =>
  Object.fromEntries(LIST_NAMES.map((list) => [list, empty()])) as Record<ListName, T>;

export const emptyLists = (): ListsState => perList(() => new Map());

/** Wish list and My roses exclude each other; Любими goes with either. */
export function otherList(list: ListName): ListName | null {
  return list === 'wish' ? 'mine' : list === 'mine' ? 'wish' : null;
}

/** Which of Wish list and My roses a rose is in, if either. */
export function wishOrMine(state: ListsState, roseId: string): 'wish' | 'mine' | null {
  return state.wish.has(roseId) ? 'wish' : state.mine.has(roseId) ? 'mine' : null;
}

/** The lists a rose is in, in segment order. */
export function listsOf(state: ListsState, roseId: string): ListName[] {
  return LIST_NAMES.filter((list) => state[list].has(roseId));
}

/** A list's entries, the most recently added first. */
export function newestFirst(state: ListsState, list: ListName): Entry[] {
  return [...state[list].values()].sort((a, b) => b.addedAt - a.addedAt);
}

/** How a list in Градина can be sorted; по приоритет only for Искам я. */
export const LIST_SORTS = ['added', 'name', 'priority'] as const;
export type ListSort = (typeof LIST_SORTS)[number];

const nameCollator = new Intl.Collator('bg', { sensitivity: 'base', numeric: true });

/** A list's entries in the chosen order: newest first, by name, or by priority (highest first, then newest). */
export function sortEntries(entries: readonly Entry[], sort: ListSort, nameOf: (entry: Entry) => string): Entry[] {
  const newest = (a: Entry, b: Entry) => b.addedAt - a.addedAt;
  const compare = {
    added: newest,
    name: (a: Entry, b: Entry) => nameCollator.compare(nameOf(a), nameOf(b)),
    priority: (a: Entry, b: Entry) => priorityOf(b) - priorityOf(a) || newest(a, b),
  }[sort];
  return [...entries].sort(compare);
}

/**
 * A price as she types it, in euros ("18,50", "18.5", "18,50 €"): the number, null for an empty field (no price),
 * or undefined when it is not a price.
 */
export function parsePrice(text: string): number | null | undefined {
  const plain = text.replace(/€/g, '').replace(/\s/g, '').replace(',', '.');
  if (!plain) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(plain)) return undefined;
  const price = Number(plain);
  return price <= MAX_PRICE ? price : undefined;
}

const euros = new Intl.NumberFormat('bg-BG', { style: 'currency', currency: 'EUR' });

/** "18,50 €". */
export const formatPrice = (price: number): string => euros.format(price);

const longDate = new Intl.DateTimeFormat('bg-BG', { day: 'numeric', month: 'long', year: 'numeric' });

/** A `YYYY-MM-DD` day as "22 декември 2026 г.". */
export function formatDate(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  return longDate.format(new Date(year, month - 1, date));
}

/** The day of `date` on the device, as `YYYY-MM-DD`. */
export function localDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
