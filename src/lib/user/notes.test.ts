import { describe, expect, it } from 'vitest';
import {
  byMonth, cleanNote, galleryOrder, mainPhoto, newestNotesFirst, newestPhotosFirst, ofTypes, pickedMain, starChanges,
  type GalleryPhoto, type Note,
} from './notes';

const note = (id: string, date: string, fields: Partial<Note> = {}): Note =>
  ({ id, roseId: 'peace', date, type: 'other', text: id, photos: [], createdAt: 0, ...fields });

const PHOTO = { path: 'users/rose/photos/a.webp', width: 1600, height: 1200 };

describe('cleanNote', () => {
  it('trims the text and keeps the date and type', () => {
    expect(cleanNote({ date: '2026-06-15', type: 'pruned', text: '  Резитба до третото око.  ', photos: [PHOTO] }))
      .toEqual({ date: '2026-06-15', type: 'pruned', text: 'Резитба до третото око.', photos: [PHOTO] });
  });

  it('refuses a note with neither text nor a photo', () => {
    expect(cleanNote({ date: '2026-06-15', type: 'other', text: '  \n ', photos: [] })).toBeNull();
  });

  it('takes a note with a photo and no text', () => {
    expect(cleanNote({ date: '2026-06-15', type: 'firstBloom', text: ' ', photos: [PHOTO] }))
      .toEqual({ date: '2026-06-15', type: 'firstBloom', text: '', photos: [PHOTO] });
  });

  it('cuts the text at 5,000 characters and keeps at most 4 photos', () => {
    const cleaned = cleanNote({ date: '2026-06-15', type: 'other', text: 'а'.repeat(6000), photos: Array(5).fill(PHOTO) });
    expect(cleaned?.text).toHaveLength(5000);
    expect(cleaned?.photos).toHaveLength(4);
  });
});

describe('newestNotesFirst', () => {
  it('orders by date, the latest (future ones too) first, and the later written first on the same day', () => {
    const notes = [
      note('old', '2026-03-01'),
      note('future', '2026-09-01'),
      note('first', '2026-06-15', { createdAt: 1 }),
      note('second', '2026-06-15', { createdAt: 2 }),
    ];
    expect(newestNotesFirst(notes).map((n) => n.id)).toEqual(['future', 'second', 'first', 'old']);
  });
});

describe('byMonth', () => {
  it('groups notes already in order under their month, as "Юни 2026"', () => {
    const groups = byMonth([note('a', '2026-06-20'), note('b', '2026-06-01'), note('c', '2025-12-31')]);
    expect(groups.map((g) => [g.label, g.notes.map((n) => n.id)])).toEqual([
      ['Юни 2026', ['a', 'b']],
      ['Декември 2025', ['c']],
    ]);
  });
});

describe('ofTypes', () => {
  const notes = [note('a', '2026-06-01', { type: 'pruned' }), note('b', '2026-06-01', { type: 'fed' }), note('c', '2026-06-01')];

  it('keeps the notes of any chosen type', () => {
    expect(ofTypes(notes, ['pruned', 'fed']).map((n) => n.id)).toEqual(['a', 'b']);
  });

  it('keeps all when no type is chosen', () => {
    expect(ofTypes(notes, [])).toHaveLength(3);
  });
});

describe('newestPhotosFirst', () => {
  it('puts the last added gallery photo first', () => {
    const photo = (id: string, addedAt: number) => ({ ...PHOTO, id, roseId: 'peace', addedAt });
    expect(newestPhotosFirst([photo('a', 1), photo('c', 3), photo('b', 2)]).map((p) => p.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('the main photo', () => {
  const photo = (id: string, addedAt: number, main?: true): GalleryPhoto =>
    ({ ...PHOTO, id, roseId: 'peace', addedAt, ...(main ? { main } : {}) });

  it('is the starred one', () => {
    expect(mainPhoto([photo('a', 1, true), photo('b', 2)])?.id).toBe('a');
  });

  it('is the newest until she stars one', () => {
    expect(mainPhoto([photo('a', 1), photo('c', 3), photo('b', 2)])?.id).toBe('c');
  });

  it('is none without photos', () => {
    expect(mainPhoto([])).toBeUndefined();
  });

  it('is the newer star when two devices each starred one', () => {
    expect(mainPhoto([photo('a', 1, true), photo('b', 2, true), photo('c', 3)])?.id).toBe('b');
  });

  it('comes first in the gallery, then the newest first', () => {
    expect(galleryOrder([photo('a', 1), photo('b', 2, true), photo('c', 3), photo('d', 4)]).map((p) => p.id))
      .toEqual(['b', 'd', 'c', 'a']);
    expect(galleryOrder([photo('a', 1), photo('c', 3), photo('b', 2)]).map((p) => p.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('starChanges', () => {
  const photo = (id: string, main?: true) => ({ id, ...(main ? { main } : {}) });

  it('stars the photo and clears the other star', () => {
    expect(starChanges([photo('a', true), photo('b'), photo('c')], 'b'))
      .toEqual([{ id: 'b', main: true }, { id: 'a', main: false }]);
  });

  it('clears every other star, as after two devices starred one each', () => {
    expect(starChanges([photo('a', true), photo('b', true), photo('c')], 'c'))
      .toEqual([{ id: 'c', main: true }, { id: 'a', main: false }, { id: 'b', main: false }]);
  });

  it('changes nothing when the photo is already the only star', () => {
    expect(starChanges([photo('a', true), photo('b')], 'a')).toEqual([]);
  });

  it('changes nothing for a photo the rose does not have', () => {
    expect(starChanges([photo('a', true)], 'x')).toEqual([]);
  });
});

describe('pickedMain', () => {
  it('is the first photo picked until she stars another', () => {
    expect(pickedMain(['p1', 'p2'], undefined, false)).toBe('p1');
    expect(pickedMain(['p1', 'p2'], 'p2', false)).toBe('p2');
  });

  it('is the next first when the starred one is taken out of the sheet', () => {
    expect(pickedMain(['p1', 'p3'], 'p2', false)).toBe('p1');
  });

  it('keeps the star she set before on a rose with photos, unless she stars a new one', () => {
    expect(pickedMain(['p1', 'p2'], undefined, true)).toBeUndefined();
    expect(pickedMain(['p1', 'p2'], 'p2', true)).toBe('p2');
  });

  it('is none without photos picked', () => {
    expect(pickedMain([], undefined, false)).toBeUndefined();
  });
});
