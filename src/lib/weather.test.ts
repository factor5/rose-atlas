import { describe, expect, it } from 'vitest';
import { daysOf, forecastFor, forecastUrl, showsWatering, wateringTip, type DayWeather } from './weather';
import { RUSE, type Place } from './user/settings';

const TODAY = { year: 2026, month: 6, day: 15 };
const DATES = ['2026-06-11', '2026-06-12', '2026-06-13', '2026-06-14', '2026-06-15', '2026-06-16'];

/** Six days around 15 June, as the forecast request asks: four days back, today and tomorrow. */
function days(rain: number[], maxToday: number): DayWeather[] {
  return DATES.map((date, i) => ({ date, maxTemp: i === 4 ? maxToday : 25, rain: rain[i] }));
}

describe('forecastUrl', () => {
  it('asks for the daily maximum and rain at her place, in its time zone, four days back to tomorrow', () => {
    const url = new URL(forecastUrl(RUSE));
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: '43.85', longitude: '25.97', timezone: 'Europe/Sofia',
      daily: 'temperature_2m_max,rain_sum,showers_sum', past_days: '4', forecast_days: '2',
    });
  });
});

describe('daysOf', () => {
  it('reads the days of a forecast answer, keeping missing values as null', () => {
    expect(daysOf({
      daily: { time: ['2026-06-15', '2026-06-16'], temperature_2m_max: [28.4, null], rain_sum: [0, 3.2] },
    })).toEqual([
      { date: '2026-06-15', maxTemp: 28.4, rain: 0 },
      { date: '2026-06-16', maxTemp: null, rain: 3.2 },
    ]);
  });

  it('adds showers to rain, since Open-Meteo counts summer storms apart', () => {
    expect(daysOf({
      daily: { time: ['2026-06-14', '2026-06-15', '2026-06-16'], temperature_2m_max: [30, 31, 29], rain_sum: [0.5, null, null], showers_sum: [12, 3, null] },
    }).map((d) => d.rain)).toEqual([12.5, 3, null]);
  });

  it('gives no days for an answer without them', () => {
    expect(daysOf({ error: true, reason: 'x' })).toEqual([]);
    expect(daysOf(null)).toEqual([]);
  });
});

describe('wateringTip', () => {
  it('says to wait when at least 5 mm of rain are expected today and tomorrow, before anything else', () => {
    expect(wateringTip(days([0, 0, 0, 0, 2, 3], 34), TODAY)?.advice).toBe('wait');
    expect(wateringTip(days([0, 0, 0, 0, 2, 2.9], 34), TODAY)?.advice).toBe('water');
  });

  it('says there is no need after at least 10 mm in the last 3 days, even when hot', () => {
    expect(wateringTip(days([0, 4, 3, 3, 0, 0], 34), TODAY)?.advice).toBe('no-need');
    expect(wateringTip(days([0, 4, 3, 2.9, 0, 0], 34), TODAY)?.advice).toBe('water');
  });

  it('says to water from 30 °C today', () => {
    expect(wateringTip(days([5, 1, 1, 1, 0, 0], 30), TODAY)?.advice).toBe('water');
    expect(wateringTip(days([5, 1, 1, 1, 0, 0], 29.9), TODAY)?.advice).toBe('no-need');
  });

  it('says to water from 20 °C after four days under 1 mm each', () => {
    expect(wateringTip(days([0.9, 0.9, 0.9, 0.9, 0, 0], 20), TODAY)?.advice).toBe('water');
    expect(wateringTip(days([0.9, 0.9, 0.9, 0.9, 0, 0], 19.9), TODAY)?.advice).toBe('no-need');
    expect(wateringTip(days([1, 0, 0, 0, 0, 0], 25), TODAY)?.advice).toBe('no-need');
  });

  it('gives the numbers the card shows: today\'s maximum, the last 3 days\' rain, today\'s and tomorrow\'s', () => {
    expect(wateringTip(days([7, 1.5, 0.5, 2, 0.4, 1], 26.6), TODAY)).toEqual({ advice: 'no-need', maxTemp: 26.6, rainPast: 4, rainNext: 1.4 });
  });

  it('counts a missing rain value as none, and gives no tip without today\'s maximum', () => {
    expect(wateringTip(days([0, 0, 0, 0, 0, 0], 22).map((d) => ({ ...d, rain: null })), TODAY)?.advice).toBe('water');
    expect(wateringTip(days([0, 0, 0, 0, 0, 0], 22).map((d) => (d.date === '2026-06-15' ? { ...d, maxTemp: null } : d)), TODAY)).toBeUndefined();
    expect(wateringTip(days([0, 0, 0, 0, 0, 0], 22), { year: 2026, month: 6, day: 20 })).toBeUndefined();
  });

  it('finds today across a month\'s end', () => {
    const july = ['2026-06-27', '2026-06-28', '2026-06-29', '2026-06-30', '2026-07-01', '2026-07-02']
      .map((date, i) => ({ date, maxTemp: 25, rain: i === 5 ? 6 : 0 }));
    expect(wateringTip(july, { year: 2026, month: 7, day: 1 })).toEqual({ advice: 'wait', maxTemp: 25, rainPast: 0, rainNext: 6 });
  });
});

describe('showsWatering', () => {
  it('shows the tip from April to October', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(showsWatering)).toEqual([4, 5, 6, 7, 8, 9, 10]);
  });
});

describe('forecastFor', () => {
  const NOW = Date.parse('2026-06-15T10:00:00+03:00');
  const HOUR = 3_600_000;
  const ANSWER = { daily: { time: DATES, temperature_2m_max: [25, 25, 25, 25, 31, 27], rain_sum: [0, 0, 0, 0, 0, 0] } };
  const SOFIA: Place = { name: 'София', country: 'България', latitude: 42.69751, longitude: 23.32415, timezone: 'Europe/Sofia' };

  /** A device: its storage, and Open-Meteo answering `answer`, or failing when it is an Error. */
  function device(answer: object | Error, kept?: object) {
    const store = new Map<string, string>(kept ? [['forecast', JSON.stringify(kept)]] : []);
    const asked: string[] = [];
    const deps = {
      now: () => NOW,
      storage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
      fetch: async (url: string) => {
        asked.push(url);
        if (answer instanceof Error) throw answer;
        return new Response(JSON.stringify(answer), { status: 200 });
      },
    };
    return { deps, asked, store };
  }

  const keptFor = (place: Place, age: number, maxToday = 22) => ({
    place: { latitude: place.latitude, longitude: place.longitude, timezone: place.timezone },
    fetchedAt: NOW - age,
    days: days([0, 0, 0, 0, 0, 0], maxToday),
  });

  it('asks Open-Meteo, keeps the answer with its time and place, and shows it as fresh', async () => {
    const { deps, asked, store } = device(ANSWER);
    const forecast = await forecastFor(RUSE, deps);
    expect(asked).toEqual([forecastUrl(RUSE)]);
    expect(forecast).toEqual({ days: daysOf(ANSWER), fetchedAt: NOW, kept: false });
    expect(JSON.parse(store.get('forecast')!)).toEqual({
      place: { latitude: 43.85, longitude: 25.97, timezone: 'Europe/Sofia' }, fetchedAt: NOW, days: daysOf(ANSWER),
    });
  });

  it('asks at most once an hour for the same place', async () => {
    const { deps, asked } = device(ANSWER, keptFor(RUSE, HOUR - 1));
    expect(await forecastFor(RUSE, deps)).toEqual({ days: keptFor(RUSE, 0).days, fetchedAt: NOW - HOUR + 1, kept: false });
    expect(asked).toEqual([]);
  });

  it('asks again after an hour, and for another place at once', async () => {
    const later = device(ANSWER, keptFor(RUSE, HOUR));
    expect((await forecastFor(RUSE, later.deps))?.fetchedAt).toBe(NOW);
    const moved = device(ANSWER, keptFor(RUSE, 1));
    expect((await forecastFor(SOFIA, moved.deps))?.fetchedAt).toBe(NOW);
    expect(moved.asked).toEqual([forecastUrl(SOFIA)]);
  });

  it('falls back to the kept forecast younger than a day when the request fails, marked as kept', async () => {
    const { deps } = device(new TypeError('Failed to fetch'), keptFor(RUSE, 2 * HOUR));
    expect(await forecastFor(RUSE, deps)).toEqual({ days: keptFor(RUSE, 0).days, fetchedAt: NOW - 2 * HOUR, kept: true });
  });

  it('shows nothing when the request fails and the kept forecast is a day old, for another place, or missing', async () => {
    expect(await forecastFor(RUSE, device(new TypeError('offline'), keptFor(RUSE, 24 * HOUR)).deps)).toBeUndefined();
    expect(await forecastFor(SOFIA, device(new TypeError('offline'), keptFor(RUSE, HOUR)).deps)).toBeUndefined();
    expect(await forecastFor(RUSE, device(new TypeError('offline')).deps)).toBeUndefined();
    expect(await forecastFor(RUSE, device(new TypeError('offline'), { nonsense: 1 }).deps)).toBeUndefined();
  });

  it('treats an error answer or one without days as a failed request', async () => {
    const { deps, store } = device({ error: true, reason: 'Cannot initialize' }, keptFor(RUSE, 2 * HOUR));
    expect((await forecastFor(RUSE, deps))?.kept).toBe(true);
    expect(JSON.parse(store.get('forecast')!).fetchedAt).toBe(NOW - 2 * HOUR);
    const failing = device(ANSWER);
    failing.deps.fetch = async () => new Response('busy', { status: 503 });
    expect(await forecastFor(RUSE, failing.deps)).toBeUndefined();
  });
});
