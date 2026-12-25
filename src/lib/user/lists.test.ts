import { describe, expect, it } from 'vitest';
import {
  cleanCustomRose, customEntryId, customRoseIdOf, formatDate, formatPrice, canChangePhotos, localDate, mineEdit, mineForm, nameMatches, parsePrice, priorityOf,
  sortEntries, wishEdit, wishForm,
  type Entry,
} from './lists';

const entry = (roseId: string, addedAt: number, fields: Partial<Entry> = {}): Entry => ({ list: 'wish', roseId, addedAt, ...fields });
const names: Record<string, string> = { peace: 'Peace', iceberg: 'Iceberg', 'mary-rose': 'Mary Rose', 'abraham-darby': 'Abraham Darby' };
const ids = (entries: Entry[]) => entries.map((e) => e.roseId);
const nameOf = (e: Entry) => names[e.roseId];

describe('sorting a list', () => {
  const entries = [entry('peace', 1), entry('iceberg', 3, { priority: 3 }), entry('mary-rose', 2, { priority: 1 }), entry('abraham-darby', 4)];

  it('by when added, newest first', () => {
    expect(ids(sortEntries(entries, 'added', nameOf))).toEqual(['abraham-darby', 'iceberg', 'mary-rose', 'peace']);
  });

  it('by name', () => {
    expect(ids(sortEntries(entries, 'name', nameOf))).toEqual(['abraham-darby', 'iceberg', 'mary-rose', 'peace']);
    expect(ids(sortEntries([entry('peace', 9), entry('iceberg', 1)], 'name', nameOf))).toEqual(['iceberg', 'peace']);
  });

  it('by priority, highest first, then newest; no priority counts as the default 2', () => {
    expect(ids(sortEntries(entries, 'priority', nameOf))).toEqual(['iceberg', 'abraham-darby', 'peace', 'mary-rose']);
  });

  it('leaves the list it was given as it was', () => {
    const copy = [...entries];
    sortEntries(entries, 'name', nameOf);
    expect(entries).toEqual(copy);
  });
});

describe('priority', () => {
  it('is 2 until she chooses one', () => {
    expect(priorityOf(entry('peace', 1))).toBe(2);
    expect(priorityOf(entry('peace', 1, { priority: 3 }))).toBe(3);
  });
});

describe('price', () => {
  it('reads euros with a decimal comma or point, with or without the sign', () => {
    expect(parsePrice('18,50')).toBe(18.5);
    expect(parsePrice('18.5')).toBe(18.5);
    expect(parsePrice(' 18,50 € ')).toBe(18.5);
    expect(parsePrice('12')).toBe(12);
  });

  it('is cleared by an empty field', () => {
    expect(parsePrice('  ')).toBeNull();
  });

  it('refuses what is not a price', () => {
    expect(parsePrice('евтино')).toBeUndefined();
    expect(parsePrice('-3')).toBeUndefined();
    expect(parsePrice('1,2,3')).toBeUndefined();
    expect(parsePrice('200000')).toBeUndefined();
  });

  it('shows as Bulgarian euros', () => {
    expect(formatPrice(18.5)).toBe('18,50\u00a0€');
  });
});

describe('a planting date', () => {
  it('shows in Bulgarian', () => {
    expect(formatDate('2026-12-22')).toBe('22 декември 2026 г.');
    expect(formatDate('2026-06-01')).toBe('1 юни 2026 г.');
  });
});

describe('a local date', () => {
  it('is the day on the device, as YYYY-MM-DD', () => {
    expect(localDate(new Date(2026, 5, 15, 23, 30))).toBe('2026-06-15');
    expect(localDate(new Date(2026, 0, 2, 0, 5))).toBe('2026-01-02');
  });
});

describe('her own roses', () => {
  it("have an id in the lists apart from the catalogue's", () => {
    expect(customEntryId('a1B2')).toBe('custom-a1B2');
    expect(customRoseIdOf('custom-a1B2')).toBe('a1B2');
    expect(customRoseIdOf('peace')).toBeNull();
  });

  it('need a name', () => {
    expect(cleanCustomRose({ name: '  ', colors: [] })).toBeNull();
  });

  it('are kept with texts trimmed and empty ones left out', () => {
    expect(cleanCustomRose({ name: ' Бабината роза ', classId: '', colors: ['red', 'red'], description: '  ' }))
      .toEqual({ name: 'Бабината роза', colors: ['red'] });
    expect(cleanCustomRose({ name: 'Бабината роза', classId: 'shrub', colors: [], description: ' От село. ' }))
      .toEqual({ name: 'Бабината роза', classId: 'shrub', colors: [], description: 'От село.' });
  });

  it('are found by every word of their name, in any case and without accents', () => {
    expect(nameMatches('Бабината роза', 'роза')).toBe(true);
    expect(nameMatches('Бабината роза', 'РОЗА баб')).toBe(true);
    expect(nameMatches('Rosé de Provence', 'rose')).toBe(true);
    expect(nameMatches('Бабината роза', 'лале')).toBe(false);
    expect(nameMatches('Бабината роза', '')).toBe(true);
  });
});

// docs/specs/rose-page-and-own-photos.md: the list's fields are changed in a sheet and saved on „Запази“.
describe('the list fields sheet', () => {
  const added = new Date('2026-06-15T10:00:00+03:00').getTime();

  it('starts Моето растение from the entry, the planting day empty until she sets it', () => {
    expect(mineForm({ list: 'mine', roseId: 'peace', addedAt: added })).toEqual({ plantedAt: '', location: '', source: '' });
    expect(mineForm({ list: 'mine', roseId: 'peace', addedAt: added, plantedAt: '2026-04-20', location: 'до оградата' }))
      .toEqual({ plantedAt: '2026-04-20', location: 'до оградата', source: '' });
  });

  it('saves only what changed in Моето растение, trimmed, and clears an emptied field', () => {
    const e: Entry = { list: 'mine', roseId: 'peace', addedAt: added, plantedAt: '2026-06-15', location: 'до оградата' };
    const start = mineForm(e);
    expect(mineEdit(start, start)).toEqual({});
    expect(mineEdit(start, { ...start, source: '  разсадник в Русе ', location: ' ' }))
      .toEqual({ source: 'разсадник в Русе', location: null });
    expect(mineEdit(start, { ...start, plantedAt: '2026-04-20' })).toEqual({ plantedAt: '2026-04-20' });
    expect(mineEdit(start, { ...start, plantedAt: '' })).toEqual({ plantedAt: null });
  });

  it('starts Искам я from the entry, with the default priority and the price as Bulgarian euros', () => {
    expect(wishForm({ list: 'wish', roseId: 'peace', addedAt: added })).toEqual({ priority: 2, shop: '', price: '', note: '' });
    expect(wishForm({ list: 'wish', roseId: 'peace', addedAt: added, priority: 3, price: 18.5 }))
      .toEqual({ priority: 3, shop: '', price: '18,50\u00a0€', note: '' });
  });

  it('saves only what changed in Искам я, and refuses a price that is not one', () => {
    const start = wishForm({ list: 'wish', roseId: 'peace', addedAt: added, price: 12 });
    expect(wishEdit(start, start)).toEqual({});
    expect(wishEdit(start, { ...start, priority: 3, price: '18,5', shop: ' https://example.com/peace ' }))
      .toEqual({ priority: 3, price: 18.5, shop: 'https://example.com/peace' });
    expect(wishEdit(start, { ...start, price: '' })).toEqual({ price: null });
    expect(wishEdit(start, { ...start, price: 'евтино' })).toBeUndefined();
  });
});

// docs/specs/rose-page-and-own-photos.md: her own roses' photos change in any list, a catalogue rose's in Имам я only.
describe('who can change a rose\'s photos', () => {
  it('is any of her own roses, whatever list it is in', () => {
    expect(canChangePhotos(customEntryId('abc'), false)).toBe(true);
  });

  it('is a catalogue rose only while it is in Имам я', () => {
    expect(canChangePhotos('peace', true)).toBe(true);
    expect(canChangePhotos('peace', false)).toBe(false);
  });
});
