import { describe, expect, it } from 'vitest';
import { formatDate, formatPrice, localDate, parsePrice, priorityOf, sortEntries, type Entry } from './lists';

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
