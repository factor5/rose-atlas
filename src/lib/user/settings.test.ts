import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, RUSE, calendarPlaceLine, placeLabel, settingsOf, type Place } from './settings';

const SOFIA: Place = { name: 'София', region: 'София-град', country: 'България', latitude: 42.69751, longitude: 23.32415, timezone: 'Europe/Sofia' };

describe('settingsOf', () => {
  it('reads a valid settings document', () => {
    expect(settingsOf({ place: SOFIA, calendarShift: 1, updatedAt: 'x' })).toEqual({ place: SOFIA, calendarShift: 1 });
  });

  it('is Ruse with no shift without a document, or with one it cannot use', () => {
    expect(settingsOf(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(settingsOf({ place: SOFIA, calendarShift: 3 })).toEqual(DEFAULT_SETTINGS);
    expect(settingsOf({ place: { ...SOFIA, latitude: 100 }, calendarShift: 0 })).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS).toEqual({ place: RUSE, calendarShift: 0 });
  });
});

describe('texts', () => {
  it('shows the place with its country', () => {
    expect(placeLabel(RUSE)).toBe('Русе, България');
  });

  it('says which place and shift the calendar uses', () => {
    expect(calendarPlaceLine(DEFAULT_SETTINGS)).toBe('За Русе');
    expect(calendarPlaceLine({ place: SOFIA, calendarShift: 1 })).toBe('За София · половин месец по-късно от Русе');
    expect(calendarPlaceLine({ place: SOFIA, calendarShift: 0 })).toBe('За София · сроковете като в Русе');
    expect(calendarPlaceLine({ place: RUSE, calendarShift: -2 })).toBe('За Русе · с месец по-рано от Русе');
  });
});
