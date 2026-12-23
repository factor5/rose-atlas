// What Открий picks from the catalogue (docs/specs/guides-and-calendar.md, "Rose of the day", "Открий"): the rose
// of the day, the same all day on every device and none repeated before every rose with a photo has been
// shown, and the roses newest in the catalogue. Plain logic, no screens.
import type { PlaceDate } from './guides/calendar';

/** The roses' fields these choices read. */
interface RoseLike {
  id: string;
  name: string;
  imageIds: readonly string[];
  addedAt: string;
}

/** The day the count starts from. */
const START = Date.UTC(2026, 0, 1);
/** The shuffle's fixed seed, so every device shuffles the same way. */
const SEED = 20260101;

/** A small seeded random number generator (mulberry32): the same seed gives the same numbers everywhere. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The items in an order fixed by `seed` (Fisher–Yates with the seeded generator); the input is left as it is. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const random = seeded(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Days from 1 January 2026 to `date`. */
export const daysSinceStart = ({ year, month, day }: PlaceDate): number => Math.round((Date.UTC(year, month - 1, day) - START) / 86_400_000);

/**
 * The rose of the day for `date` (in her place's time zone): the roses with a photo, sorted by id and shuffled
 * with a fixed seed, taken in turn one a day. Undefined when no rose has a photo.
 */
export function roseOfTheDay<R extends RoseLike>(roses: readonly R[], date: PlaceDate): R | undefined {
  const candidates = seededShuffle([...roses].filter((r) => r.imageIds.length).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)), SEED);
  if (!candidates.length) return undefined;
  const n = candidates.length;
  return candidates[((daysSinceStart(date) % n) + n) % n];
}

/** "Ново в каталога": the `count` roses added last to the catalogue, ties by name. */
export function newestRoses<R extends RoseLike>(roses: readonly R[], count = 10): R[] {
  return [...roses]
    .sort((a, b) => (a.addedAt < b.addedAt ? 1 : a.addedAt > b.addedAt ? -1 : a.name.localeCompare(b.name, 'bg')))
    .slice(0, count);
}
