// Finding her place and the calendar shift it suggests (docs/specs/guides-and-calendar.md, "Профил: Място"), from
// Open-Meteo's free APIs, which need no key: geocoding for the search, in Bulgarian, and the climate API for the
// place's average March–May temperature over 1991–2020. Needs the network; the service worker never caches it.
import { RUSE_SPRING, suggestShift, type Shift } from './guides/calendar';
import { PLACE_LIMITS, placeOf, type Place } from './user/settings';

export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const CLIMATE_URL = 'https://climate-api.open-meteo.com/v1/climate';
/** One climate model for every place, so its bias is the same for her place and for Ruse. */
export const CLIMATE_MODEL = 'EC_Earth3P_HR';
/** The fewest letters before the search asks. */
export const MIN_QUERY = 2;
/** The most places the search shows. */
export const MAX_RESULTS = 10;

/** The places whose names start with `query`, as Open-Meteo finds them, in Bulgarian; at most 10. */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const name = query.trim();
  if (name.length < MIN_QUERY) return [];
  const url = `${GEOCODING_URL}?${new URLSearchParams({ name, count: String(MAX_RESULTS), language: 'bg', format: 'json' })}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`geocoding: ${res.status}`);
  return placesOf(await res.json());
}

/** The places in a geocoding answer; a result without a name, country, coordinates or time zone is left out. */
export function placesOf(answer: unknown): Place[] {
  const results = (answer as { results?: unknown }).results;
  if (!Array.isArray(results)) return [];
  return results.slice(0, MAX_RESULTS).flatMap((r: Record<string, unknown>) => {
    const cut = (value: unknown, max: number) => (typeof value === 'string' ? value.slice(0, max) : undefined);
    return placeOf({
      name: cut(r.name, PLACE_LIMITS.name),
      ...(typeof r.admin1 === 'string' && r.admin1 ? { region: cut(r.admin1, PLACE_LIMITS.region) } : {}),
      country: cut(r.country, PLACE_LIMITS.country),
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone,
    }) ?? [];
  });
}

/** The climate request for a place's daily mean temperature over 1991–2020. */
export const climateUrl = (latitude: number, longitude: number): string =>
  `${CLIMATE_URL}?${new URLSearchParams({
    latitude: String(latitude), longitude: String(longitude), start_date: '1991-01-01', end_date: '2020-12-31',
    models: CLIMATE_MODEL, daily: 'temperature_2m_mean',
  })}`;

/** The average of the March, April and May days in a climate answer; NaN when it has none. */
export function springMean(answer: unknown): number {
  const daily = (answer as { daily?: { time?: unknown; temperature_2m_mean?: unknown } }).daily;
  const times = Array.isArray(daily?.time) ? daily.time : [];
  const temps = Array.isArray(daily?.temperature_2m_mean) ? daily.temperature_2m_mean : [];
  let sum = 0;
  let n = 0;
  times.forEach((time, i) => {
    const month = typeof time === 'string' ? Number(time.slice(5, 7)) : 0;
    const t = temps[i];
    if (month >= 3 && month <= 5 && typeof t === 'number' && Number.isFinite(t)) {
      sum += t;
      n++;
    }
  });
  return n ? sum / n : NaN;
}

/** A place's average March–May temperature over 1991–2020, in °C. */
export async function springTemperature(place: Pick<Place, 'latitude' | 'longitude'>, signal?: AbortSignal): Promise<number> {
  const res = await fetch(climateUrl(place.latitude, place.longitude), { signal });
  if (!res.ok) throw new Error(`climate: ${res.status}`);
  const mean = springMean(await res.json());
  if (Number.isNaN(mean)) throw new Error('climate: no spring days');
  return mean;
}

/** The shift suggested for a place; null when the climate could not be asked (she chooses it herself). */
export async function suggestedShift(place: Place, signal?: AbortSignal): Promise<Shift | null> {
  try {
    return suggestShift(await springTemperature(place, signal), RUSE_SPRING);
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    return null;
  }
}
