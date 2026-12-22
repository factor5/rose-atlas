import { describe, expect, it } from 'vitest';
import { hashForRose, hashForTab, routeFromHash, tabFromHash } from './tabs';

describe('tabFromHash', () => {
  it('reads the tab from the hash', () => {
    expect(tabFromHash('#/garden')).toBe('garden');
    expect(tabFromHash('#/catalogue/rose-42')).toBe('catalogue');
  });

  it('opens Открий for an empty or unknown hash', () => {
    expect(tabFromHash('')).toBe('discover');
    expect(tabFromHash('#/')).toBe('discover');
    expect(tabFromHash('#/settings')).toBe('discover');
  });

  it('round-trips with hashForTab', () => {
    expect(tabFromHash(hashForTab('profile'))).toBe('profile');
  });
});

describe('routeFromHash', () => {
  it('reads a rose page under Каталог', () => {
    expect(routeFromHash('#/catalogue/peace')).toEqual({ tab: 'catalogue', path: ['peace'] });
  });

  it('reads the credits screen under Профил', () => {
    expect(routeFromHash('#/profile/credits')).toEqual({ tab: 'profile', path: ['credits'] });
  });

  it('has an empty path for a tab on its own and ignores a trailing slash', () => {
    expect(routeFromHash('#/catalogue')).toEqual({ tab: 'catalogue', path: [] });
    expect(routeFromHash('#/catalogue/')).toEqual({ tab: 'catalogue', path: [] });
  });

  it('decodes the parts and opens Открий for an unknown tab', () => {
    expect(routeFromHash('#/catalogue/rosa%20x')).toEqual({ tab: 'catalogue', path: ['rosa x'] });
    expect(routeFromHash('#/nowhere/peace')).toEqual({ tab: 'discover', path: [] });
  });

  it('round-trips with hashForRose', () => {
    expect(routeFromHash(hashForRose('rosa-canina'))).toEqual({ tab: 'catalogue', path: ['rosa-canina'] });
    expect(routeFromHash(hashForRose('rosa-canina', 'garden'))).toEqual({ tab: 'garden', path: ['rosa-canina'] });
  });
});
