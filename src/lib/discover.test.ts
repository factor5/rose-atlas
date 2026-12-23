import { describe, expect, it } from 'vitest';
import { daysSinceStart, newestRoses, roseOfTheDay, seededShuffle } from './discover';

const rose = (id: string, addedAt = '2026-01-01', photos = 1) =>
  ({ id, name: id.toUpperCase(), imageIds: Array.from({ length: photos }, (_, i) => `${id}-${i}`), addedAt });

const roses = ['peace', 'iceberg', 'sirius', 'elina', 'heritage', 'kazanlak', 'new-dawn'].map((id) => rose(id));
const day = (n: number) => {
  const d = new Date(Date.UTC(2026, 0, 1 + n));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
};

describe('seededShuffle', () => {
  it('gives the same order for the same seed, and keeps every item', () => {
    const items = Array.from({ length: 20 }, (_, i) => i);
    expect(seededShuffle(items, 7)).toEqual(seededShuffle(items, 7));
    expect(seededShuffle(items, 7)).not.toEqual(items);
    expect([...seededShuffle(items, 7)].sort((a, b) => a - b)).toEqual(items);
  });
});

describe('roseOfTheDay', () => {
  it('is the same rose for the same date, whatever order the roses come in', () => {
    expect(roseOfTheDay(roses, day(165))).toBe(roseOfTheDay([...roses].reverse(), day(165)));
  });

  it('shows every rose once before any repeats', () => {
    const cycle = Array.from({ length: roses.length }, (_, n) => roseOfTheDay(roses, day(n))!.id);
    expect(new Set(cycle).size).toBe(roses.length);
    expect(roseOfTheDay(roses, day(roses.length))!.id).toBe(cycle[0]);
    expect(roseOfTheDay(roses, day(-1))!.id).toBe(cycle.at(-1));
  });

  it('chooses only roses with a photo', () => {
    const some = [rose('a', undefined, 0), rose('b'), rose('c', undefined, 0)];
    for (let n = 0; n < 5; n++) expect(roseOfTheDay(some, day(n))!.id).toBe('b');
    expect(roseOfTheDay([rose('a', undefined, 0)], day(0))).toBeUndefined();
  });

  it('counts days from 1 January 2026', () => {
    expect(daysSinceStart({ year: 2026, month: 1, day: 1 })).toBe(0);
    expect(daysSinceStart({ year: 2026, month: 6, day: 15 })).toBe(165);
    expect(daysSinceStart({ year: 2027, month: 1, day: 1 })).toBe(365);
  });
});

describe('newestRoses', () => {
  it('gives the roses added last, ties by name, at most ten', () => {
    const many = [rose('b', '2026-03-01'), rose('a', '2026-03-01'), rose('c', '2026-05-01'), ...Array.from({ length: 12 }, (_, i) => rose(`z${i}`))];
    const newest = newestRoses(many);
    expect(newest).toHaveLength(10);
    expect(newest.slice(0, 3).map((r) => r.id)).toEqual(['c', 'a', 'b']);
  });
});
