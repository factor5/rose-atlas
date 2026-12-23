// Her settings (docs/specs/guides-and-calendar.md, "Профил: Място"): the place whose weather and calendar she
// follows, and how many half-months the calendar moves from Ruse's. Kept in users/{uid}/settings/main; no
// document, or signed out, means Ruse with no shift. Plain logic, shared by the user store, the backup and screens.
import { SHIFTS, type Shift } from '../guides/calendar';
import { t, type TextKey } from '../i18n';

export interface Place {
  name: string;
  /** The province or region, when the place search gives one. */
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
  /** An IANA time zone, such as Europe/Sofia: the calendar's "today" is the date there. */
  timezone: string;
}

export interface Settings {
  place: Place;
  calendarShift: Shift;
}

/** Ruse, which the calendar is written for, and the place until she chooses another. */
export const RUSE: Place = { name: 'Русе', region: 'Русе', country: 'България', latitude: 43.85, longitude: 25.97, timezone: 'Europe/Sofia' };
export const DEFAULT_SETTINGS: Settings = { place: RUSE, calendarShift: 0 };

/** The longest texts a place may hold, as firestore.rules check them. */
export const PLACE_LIMITS = { name: 100, region: 100, country: 100, timezone: 64 } as const;

const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.length >= 1 && value.length <= max;
const within = (value: unknown, limit: number): value is number => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;
export const isShift = (value: unknown): value is Shift => (SHIFTS as readonly unknown[]).includes(value);

/** A place from stored data, or undefined when it is not a whole, valid one. */
export function placeOf(data: unknown): Place | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const d = data as Record<string, unknown>;
  if (!text(d.name, PLACE_LIMITS.name) || !text(d.country, PLACE_LIMITS.country) || !text(d.timezone, PLACE_LIMITS.timezone)) return undefined;
  if (!within(d.latitude, 90) || !within(d.longitude, 180)) return undefined;
  if (d.region !== undefined && !text(d.region, PLACE_LIMITS.region)) return undefined;
  return {
    name: d.name, ...(d.region ? { region: d.region as string } : {}), country: d.country,
    latitude: d.latitude, longitude: d.longitude, timezone: d.timezone,
  };
}

/** Her settings from the settings document; Ruse with no shift without one, or when it is not valid. */
export function settingsOf(data: unknown): Settings {
  const d = (data ?? {}) as Record<string, unknown>;
  const place = placeOf(d.place);
  return place && isShift(d.calendarShift) ? { place, calendarShift: d.calendarShift } : DEFAULT_SETTINGS;
}

/** The place as Профил shows it: "Русе, България". */
export const placeLabel = (place: Place): string => `${place.name}, ${place.country}`;

/** Whether the place is Ruse (the one the calendar is written for). */
export const isRuse = (place: Place): boolean =>
  place.name === RUSE.name && place.latitude === RUSE.latitude && place.longitude === RUSE.longitude;

/** The words for a shift: "Сроковете като в Русе", "Половин месец по-късно от Русе"… */
export const shiftKey = (shift: Shift): TextKey => `place.shift.${shift}` as TextKey;

/** The calendar's line about its place: "За Русе", or "За София · половин месец по-късно от Русе". */
export function calendarPlaceLine({ place, calendarShift }: Settings): string {
  const where = t('calendar.for', { place: place.name });
  if (isRuse(place) && calendarShift === 0) return where;
  const shift = t(shiftKey(calendarShift));
  return `${where} · ${shift.charAt(0).toLocaleLowerCase('bg-BG')}${shift.slice(1)}`;
}
