import { describe, expect, it } from 'vitest';
import { climateUrl, placesOf, springMean } from './places';

describe('placesOf', () => {
  it('reads the places in a geocoding answer, with or without a region', () => {
    expect(placesOf({
      results: [
        { name: 'София', admin1: 'София-град', country: 'България', latitude: 42.69751, longitude: 23.32415, timezone: 'Europe/Sofia', elevation: 550 },
        { name: 'Sofia', country: 'Moldova', latitude: 47.2, longitude: 28.1, timezone: 'Europe/Chisinau' },
      ],
    })).toEqual([
      { name: 'София', region: 'София-град', country: 'България', latitude: 42.69751, longitude: 23.32415, timezone: 'Europe/Sofia' },
      { name: 'Sofia', country: 'Moldova', latitude: 47.2, longitude: 28.1, timezone: 'Europe/Chisinau' },
    ]);
  });

  it('leaves out results without what the app needs, and gives none for an answer without results', () => {
    expect(placesOf({ results: [{ name: 'Нещо', latitude: 1, longitude: 2 }] })).toEqual([]);
    expect(placesOf({ generationtime_ms: 0.4 })).toEqual([]);
  });
});

describe('springMean', () => {
  it('averages the March, April and May days, without missing values', () => {
    const answer = {
      daily: {
        time: ['1991-02-28', '1991-03-01', '1991-04-15', '1991-05-31', '1991-06-01', '1992-03-01'],
        temperature_2m_mean: [-5, 8, 12, 18, 30, null],
      },
    };
    expect(springMean(answer)).toBeCloseTo(38 / 3);
    expect(springMean({})).toBeNaN();
  });

  it('asks the climate API for 1991–2020, the daily mean, with one model', () => {
    const url = new URL(climateUrl(43.85, 25.97));
    expect(url.origin + url.pathname).toBe('https://climate-api.open-meteo.com/v1/climate');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: '43.85', longitude: '25.97', start_date: '1991-01-01', end_date: '2020-12-31', models: 'EC_Earth3P_HR', daily: 'temperature_2m_mean',
    });
  });
});
