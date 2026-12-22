import { describe, expect, it } from 'vitest';
import { loadWelcomeDone, saveWelcomeDone } from './welcome';

function memoryStorage() {
  const items = new Map<string, string>();
  return { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value) };
}

describe('welcome screen', () => {
  it('shows on a device that has not seen it', () => {
    expect(loadWelcomeDone(memoryStorage())).toBe(false);
  });

  it('is remembered once done', () => {
    const storage = memoryStorage();
    saveWelcomeDone(storage);
    expect(loadWelcomeDone(storage)).toBe(true);
  });

  it('shows again when storage cannot be read', () => {
    expect(loadWelcomeDone({ getItem: () => { throw new Error('blocked'); } })).toBe(false);
  });
});
