import { describe, expect, it } from 'vitest';
import { t } from './i18n';

describe('t', () => {
  it('returns the Bulgarian text for a key', () => {
    expect(t('tab.garden')).toBe('Градина');
  });

  it('fills placeholders', () => {
    expect(t('profile.version', { version: '0.1.0' })).toBe('Версия 0.1.0');
  });

  it('leaves a placeholder with no value as it is, so a missing value is visible', () => {
    expect(t('profile.version')).toBe('Версия {version}');
  });
});
