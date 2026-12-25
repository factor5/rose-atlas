// The three personal lists as the screens see them (docs/specs/accounts-and-lists.md): which lists a rose is
// in, and a list's roses, newest first. Plain data, so screens and the catalogue filter can use it without
// loading Firebase; lists-firestore.ts keeps it in step with Firestore.

import { nameCollator } from '../catalogue/store';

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
  /** The catalogue rose's id, or `custom-<customRoseId>` for a rose she added by hand (the entry's document id). */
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

/** Whether `list` is the only list a rose is in, so taking it out leaves it in none. */
export const onlyIn = (has: (list: ListName) => boolean, list: ListName): boolean =>
  LIST_NAMES.every((other) => other === list || !has(other));

/** A list's entries, the most recently added first. */
export function newestFirst(state: ListsState, list: ListName): Entry[] {
  return [...state[list].values()].sort((a, b) => b.addedAt - a.addedAt);
}

// ---- Her own roses ----

/** What she fills in for a rose she adds by hand (users/{uid}/customRoses/{id}). */
export interface CustomRoseFields {
  name: string;
  /** One of the catalogue's classes. */
  classId?: string;
  /** The catalogue's colours. */
  colors: string[];
  description?: string;
}

/** A rose she added by hand; shown only in Градина. */
export interface CustomRose extends CustomRoseFields {
  /** Its id in the lists and in Градина's addresses: `custom-<customRoseId>`. */
  id: string;
  customRoseId: string;
}

const CUSTOM = 'custom-';

/** The id in the lists of her own rose `customRoseId`. */
export const customEntryId = (customRoseId: string): string => CUSTOM + customRoseId;

/** The custom rose an id in the lists stands for, or null for a catalogue rose. */
export const customRoseIdOf = (roseId: string): string | null => (roseId.startsWith(CUSTOM) ? roseId.slice(CUSTOM.length) : null);

/**
 * The longest a custom rose's texts may be and how many colours it takes, as in firestore.rules; and how many
 * photos its sheet takes at a time (`photos`, docs/specs/rose-page-and-own-photos.md), which only the app limits.
 */
export const CUSTOM_LIMITS = { name: 100, description: 1000, colors: 20, photos: 10 } as const;

/**
 * Her own rose's fields as she left the form: texts trimmed, empty ones left out; null when there is no name.
 */
export function cleanCustomRose(fields: CustomRoseFields): CustomRoseFields | null {
  const name = fields.name.trim().slice(0, CUSTOM_LIMITS.name);
  if (!name) return null;
  const description = fields.description?.trim().slice(0, CUSTOM_LIMITS.description);
  return {
    name,
    ...(fields.classId ? { classId: fields.classId } : {}),
    colors: [...new Set(fields.colors)].slice(0, CUSTOM_LIMITS.colors),
    ...(description ? { description } : {}),
  };
}

/** Lower case, without accents, so "rose" finds "Rosé". */
const plainText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('bg');

/** Whether a custom rose's name has every word of a search. */
export function nameMatches(name: string, search: string): boolean {
  const plainName = plainText(name);
  return plainText(search).split(/\s+/).filter(Boolean).every((word) => plainName.includes(word));
}

/** How a list in Градина can be sorted; по приоритет only for Искам я. */
export const LIST_SORTS = ['added', 'name', 'priority'] as const;
export type ListSort = (typeof LIST_SORTS)[number];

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

// The list's fields in the edit sheet on a rose's page (docs/specs/rose-page-and-own-photos.md): the form starts
// from the entry as text, and „Запази“ saves only what changed, trimmed, with an emptied field cleared.

/** The text for a priority in stars, by Bulgarian plural rules: "1 звезда", "3 звезди". */
export function starsKey(count: number): 'fields.stars.one' | 'fields.stars.other' {
  return new Intl.PluralRules('bg-BG').select(count) === 'one' ? 'fields.stars.one' : 'fields.stars.other';
}

/** Моето растение in the sheet. */
export interface MineForm { plantedAt: string; location: string; source: string }
/** Искам я in the sheet; the price as she typed it. */
export interface WishForm { priority: number; shop: string; price: string; note: string }

/** Моето растение from the entry; the planting day empty until she sets it. */
export function mineForm(entry: Entry): MineForm {
  return { plantedAt: entry.plantedAt ?? '', location: entry.location ?? '', source: entry.source ?? '' };
}

/** A text field's change: its trimmed value, null when emptied, or nothing when it is as it was. */
function textChange(start: string, now: string): string | null | undefined {
  return now.trim() === start.trim() ? undefined : now.trim() || null;
}

function definedOnly<T extends object>(edit: T): T {
  return Object.fromEntries(Object.entries(edit).filter(([, value]) => value !== undefined)) as T;
}

export function mineEdit(start: MineForm, form: MineForm): FieldsEdit<'mine'> {
  return definedOnly({
    // An emptied day is cleared, and the card shows no date again.
    plantedAt: form.plantedAt === start.plantedAt ? undefined : form.plantedAt || null,
    location: textChange(start.location, form.location),
    source: textChange(start.source, form.source),
  });
}

export function wishForm(entry: Entry): WishForm {
  return {
    priority: priorityOf(entry),
    shop: entry.shop ?? '',
    price: entry.price === undefined ? '' : formatPrice(entry.price),
    note: entry.note ?? '',
  };
}

/** What changed in Искам я; undefined when the price is not one (the sheet then says so). */
export function wishEdit(start: WishForm, form: WishForm): FieldsEdit<'wish'> | undefined {
  const priceChanged = form.price.trim() !== start.price.trim();
  const price = priceChanged ? parsePrice(form.price) : undefined;
  if (priceChanged && price === undefined) return undefined;
  return definedOnly({
    priority: form.priority !== start.priority ? form.priority : undefined,
    shop: textChange(start.shop, form.shop),
    price,
    note: textChange(start.note, form.note),
  });
}

/**
 * Whether her photos of a rose can be added or deleted (docs/specs/rose-page-and-own-photos.md): her own rose's in
 * any list, since it has no catalogue picture; a catalogue rose's only while it is in Имам я (`inMine`).
 */
export function canChangePhotos(roseId: string, inMine: boolean): boolean {
  return customRoseIdOf(roseId) !== null || inMine;
}
