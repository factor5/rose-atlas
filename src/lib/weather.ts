// The watering tip on Открий (docs/specs/guides-and-calendar.md, "Watering tip"): the weather at her place from
// Open-Meteo's free forecast API, which needs no key; the fixed rule that turns it into advice; and the last answer
// kept on the device, asked for at most once an hour and shown offline while younger than a day. Plain logic, no
// screens. The service worker never caches the request.
import type { PlaceDate } from './guides/calendar';
import type { TextKey } from './i18n';
import type { Place } from './user/settings';

export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
/** Where the last answer is kept on the device. */
export const KEPT_KEY = 'forecast';

const HOUR = 3_600_000;
/** A kept forecast younger than this is used without asking again. */
const ASK_AGAIN_AFTER = HOUR;
/** A kept forecast this old is no longer shown. */
const KEPT_FOR = 24 * HOUR;

/** One day of the forecast; a value Open-Meteo leaves out is null. */
export interface DayWeather {
  /** The day in her place, as YYYY-MM-DD. */
  date: string;
  /** The day's maximum temperature, in °C. */
  maxTemp: number | null;
  /** The day's rain, in mm. */
  rain: number | null;
}

/** The advice: "Изчакай, ще вали.", "Полей днес." or "Не е нужно да поливаш днес." */
export type Advice = 'wait' | 'water' | 'no-need';
/** Each advice's text. */
export const ADVICE_TEXT = {
  wait: 'discover.watering.wait', water: 'discover.watering.water', 'no-need': 'discover.watering.no-need',
} as const satisfies Record<Advice, TextKey>;

/** What the card shows. */
export interface Watering {
  advice: Advice;
  /** Today's maximum, in °C. */
  maxTemp: number;
  /** The rain of the last 3 days, in mm. */
  rainPast: number;
  /** The rain expected today and tomorrow, in mm. */
  rainNext: number;
}

/** A forecast to show: its days, when it was asked for, and whether it is the kept one shown because asking failed. */
export interface Forecast {
  days: DayWeather[];
  fetchedAt: number;
  kept: boolean;
}

/** Where a forecast is for: the place's coordinates and time zone. */
export type Spot = Pick<Place, 'latitude' | 'longitude' | 'timezone'>;
export const spotOf = ({ latitude, longitude, timezone }: Spot): Spot => ({ latitude, longitude, timezone });
const sameSpot = (a: Spot, b: Spot) => a.latitude === b.latitude && a.longitude === b.longitude && a.timezone === b.timezone;

/**
 * The forecast request for a place: daily maximum and rain, four days back to tomorrow, in its time zone. Open-Meteo
 * counts showers (summer storms) apart from steady rain, so both are asked for and added up.
 */
export const forecastUrl = (spot: Spot): string =>
  `${FORECAST_URL}?${new URLSearchParams({
    latitude: String(spot.latitude), longitude: String(spot.longitude), timezone: spot.timezone,
    daily: 'temperature_2m_max,rain_sum,showers_sum', past_days: '4', forecast_days: '2',
  })}`;

const numberOrNull = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);
const column = (daily: Record<string, unknown> | undefined, name: string): unknown[] => (Array.isArray(daily?.[name]) ? daily[name] : []);

/** One day, if its date is a YYYY-MM-DD; the same check for a fresh answer and a kept one. */
function dayOf(date: unknown, maxTemp: unknown, rain: unknown): DayWeather[] {
  return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? [{ date, maxTemp: numberOrNull(maxTemp), rain: numberOrNull(rain) }] : [];
}

/** The days in a forecast answer, rain and showers added up; none when it has none. */
export function daysOf(answer: unknown): DayWeather[] {
  const daily = (answer as { daily?: Record<string, unknown> } | null)?.daily;
  const temps = column(daily, 'temperature_2m_max');
  const rain = column(daily, 'rain_sum');
  const showers = column(daily, 'showers_sum');
  return column(daily, 'time').flatMap((date, i) => {
    const [r, sh] = [numberOrNull(rain[i]), numberOrNull(showers[i])];
    return dayOf(date, temps[i], r === null && sh === null ? null : (r ?? 0) + (sh ?? 0));
  });
}

/** The tip shows from April to October, in her place's months (the calendar's shift does not move them). */
export const showsWatering = (month: number): boolean => month >= 4 && month <= 10;

/** The date `offset` days from `date`, as YYYY-MM-DD. */
export function isoDay({ year, month, day }: PlaceDate, offset: number): string {
  return new Date(Date.UTC(year, month - 1, day + offset)).toISOString().slice(0, 10);
}

/**
 * The watering advice for `today` (in her place) from the forecast's days, by the spec's rule, in this order:
 * at least 5 mm of rain today and tomorrow → wait; else at least 10 mm in the last 3 days → no need; else 30 °C
 * today, or under 1 mm on each of the last 4 days and 20 °C today → water; otherwise no need. A missing rain value
 * counts as none. Undefined when the forecast has no maximum for today.
 */
export function wateringTip(days: readonly DayWeather[], today: PlaceDate): Watering | undefined {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const rainOn = (offset: number) => byDate.get(isoDay(today, offset))?.rain ?? 0;
  const maxTemp = byDate.get(isoDay(today, 0))?.maxTemp;
  if (maxTemp == null) return undefined;
  const rainNext = rainOn(0) + rainOn(1);
  const rainPast = rainOn(-1) + rainOn(-2) + rainOn(-3);
  const dry = [-1, -2, -3, -4].every((offset) => rainOn(offset) < 1);
  const advice: Advice = rainNext >= 5 ? 'wait'
    : rainPast >= 10 ? 'no-need'
    : maxTemp >= 30 || (dry && maxTemp >= 20) ? 'water'
    : 'no-need';
  return { advice, maxTemp, rainPast, rainNext };
}

/** What `forecastFor` needs from the device: the clock, its storage and the network. */
export interface WeatherDevice {
  now(): number;
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  fetch(url: string): Promise<Response>;
}

interface Kept {
  place: Spot;
  fetchedAt: number;
  days: DayWeather[];
}

const browser: WeatherDevice = {
  now: () => Date.now(),
  get storage() {
    return localStorage;
  },
  fetch: (url) => fetch(url),
};

/** The kept forecast for `place`, or undefined when there is none, it is for another place, or it is unreadable. */
function keptFor(place: Place, storage: WeatherDevice['storage']): Kept | undefined {
  try {
    const kept = JSON.parse(storage.getItem(KEPT_KEY) ?? 'null') as Kept | null;
    if (!kept?.place || typeof kept.fetchedAt !== 'number' || !Array.isArray(kept.days)) return undefined;
    if (!sameSpot(kept.place, place)) return undefined;
    return { ...kept, days: kept.days.flatMap((d: Partial<DayWeather> | null) => dayOf(d?.date, d?.maxTemp, d?.rain)) };
  } catch {
    return undefined;
  }
}

/**
 * The forecast for her place, as Открий shows it. The kept answer is used if it is younger than an hour; otherwise
 * Open-Meteo is asked and its answer kept. If asking fails, the kept answer is shown (marked `kept`) while it is
 * younger than a day; otherwise there is none, and no error.
 */
export async function forecastFor(place: Place, device: WeatherDevice = browser): Promise<Forecast | undefined> {
  const now = device.now();
  const kept = keptFor(place, device.storage);
  if (kept && now - kept.fetchedAt < ASK_AGAIN_AFTER) return { days: kept.days, fetchedAt: kept.fetchedAt, kept: false };
  try {
    const res = await device.fetch(forecastUrl(place));
    const days = res.ok ? daysOf(await res.json()) : [];
    if (days.length) {
      const fresh: Kept = { place: spotOf(place), fetchedAt: now, days };
      try {
        device.storage.setItem(KEPT_KEY, JSON.stringify(fresh));
      } catch {
        // A full or blocked storage only means the next visit asks again.
      }
      return { days, fetchedAt: now, kept: false };
    }
  } catch {
    // Offline or refused: fall back to the kept answer below.
  }
  return kept && now - kept.fetchedAt < KEPT_FOR ? { days: kept.days, fetchedAt: kept.fetchedAt, kept: true } : undefined;
}
