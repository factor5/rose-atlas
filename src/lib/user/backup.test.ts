import { describe, expect, it } from 'vitest';
import { backupFile, backupFileName, parseBackup, type BackupData } from './backup';

const UID = 'u1';
const T = '2026-06-15T07:00:00.000Z';

const data: BackupData = {
  lists: {
    favourites: [{ roseId: 'peace', addedAt: T }],
    wish: [{ roseId: 'iceberg', addedAt: T, priority: 3, shop: 'Розариум', price: 18.5 }],
    mine: [{ customRoseId: 'abc', addedAt: T, plantedAt: '2026-04-01', location: 'До оградата' }],
  },
  customRoses: [{ id: 'abc', name: 'Бабината роза', colors: ['pink'], createdAt: T, updatedAt: T }],
  notes: [{
    id: 'n1', roseId: 'peace', date: '2026-06-15', type: 'pruned', text: 'Резитба',
    photos: [{ path: `users/${UID}/photos/p1.webp`, width: 1600, height: 1200 }], createdAt: T, updatedAt: T,
  }],
  photos: [{ id: 'g1', customRoseId: 'abc', path: `users/${UID}/photos/p2.webp`, width: 900, height: 1600, addedAt: T }],
};

const file = (change: (backup: Record<string, unknown>) => void = () => {}) => {
  const backup = JSON.parse(backupFile(data, new Date(T)));
  change(backup);
  return JSON.stringify(backup);
};

describe('backup file', () => {
  it('is named with the day it was made', () => {
    expect(backupFileName('2026-12-22')).toBe('rozov-atlas-2026-12-22.json');
  });

  it('holds the app, its version, the time and her data, and reads back the same', () => {
    const text = backupFile(data, new Date(T));
    expect(JSON.parse(text)).toMatchObject({ app: 'rozov-atlas', version: 1, exportedAt: T });
    expect(parseBackup(text, UID)).toEqual({ app: 'rozov-atlas', version: 1, exportedAt: T, ...data });
  });

  it('refuses text that is not JSON', () => {
    expect(parseBackup('не е копие', UID)).toBeNull();
    expect(parseBackup('', UID)).toBeNull();
  });

  it('refuses another app’s file', () => {
    expect(parseBackup(file((b) => (b.app = 'other')), UID)).toBeNull();
    expect(parseBackup(JSON.stringify({ hello: 1 }), UID)).toBeNull();
  });

  it('refuses a newer version', () => {
    expect(parseBackup(file((b) => (b.version = 2)), UID)).toBeNull();
  });

  it('refuses fields the rules would refuse', () => {
    expect(parseBackup(file((b) => ((b.notes as BackupData['notes'])[0].type = 'watered')), UID)).toBeNull();
    expect(parseBackup(file((b) => ((b.notes as BackupData['notes'])[0].text = 'а'.repeat(5001))), UID)).toBeNull();
    expect(parseBackup(file((b) => ((b.lists as BackupData['lists']).favourites[0].shop = 'x')), UID)).toBeNull();
    expect(parseBackup(file((b) => ((b.lists as BackupData['lists']).wish[0].priority = 4)), UID)).toBeNull();
    expect(parseBackup(file((b) => ((b.lists as BackupData['lists']).mine[0].roseId = 'peace')), UID)).toBeNull();
    expect(parseBackup(file((b) => ((b.customRoses as BackupData['customRoses'])[0].createdAt = 'вчера')), UID)).toBeNull();
    expect(parseBackup(file((b) => delete (b as Partial<BackupData>).photos), UID)).toBeNull();
  });

  it('refuses records of her own rose when the rose is not in the file', () => {
    expect(parseBackup(file((b) => (b.customRoses = [])), UID)).toBeNull();
  });

  it('refuses photos under another account’s folder', () => {
    expect(parseBackup(file(), 'someone-else')).toBeNull();
  });
});
