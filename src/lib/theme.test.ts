import { describe, expect, it } from 'vitest';
import { loadThemeChoice, parseThemeChoice } from './theme';

describe('parseThemeChoice', () => {
  it('keeps light and dark', () => {
    expect(parseThemeChoice('light')).toBe('light');
    expect(parseThemeChoice('dark')).toBe('dark');
  });

  it('follows the phone for anything else', () => {
    expect(parseThemeChoice(null)).toBe('auto');
    expect(parseThemeChoice('auto')).toBe('auto');
    expect(parseThemeChoice('purple')).toBe('auto');
  });
});

describe('loadThemeChoice', () => {
  it('follows the phone when storage cannot be read', () => {
    const broken = { getItem: () => { throw new Error('blocked'); } };
    expect(loadThemeChoice(broken)).toBe('auto');
  });
});
