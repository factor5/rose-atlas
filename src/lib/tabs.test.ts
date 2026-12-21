import { describe, expect, it } from 'vitest';
import { hashForTab, tabFromHash } from './tabs';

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
