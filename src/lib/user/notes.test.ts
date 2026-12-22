import { describe, expect, it } from 'vitest';
import { byMonth, cleanNote, newestNotesFirst, ofTypes, type Note } from './notes';

const note = (id: string, date: string, fields: Partial<Note> = {}): Note =>
  ({ id, roseId: 'peace', date, type: 'other', text: id, createdAt: 0, ...fields });

describe('cleanNote', () => {
  it('trims the text and keeps the date and type', () => {
    expect(cleanNote({ date: '2026-06-15', type: 'pruned', text: '  Резитба до третото око.  ' }))
      .toEqual({ date: '2026-06-15', type: 'pruned', text: 'Резитба до третото око.' });
  });

  it('refuses a note without text', () => {
    expect(cleanNote({ date: '2026-06-15', type: 'other', text: '  \n ' })).toBeNull();
  });

  it('cuts the text at 5,000 characters', () => {
    expect(cleanNote({ date: '2026-06-15', type: 'other', text: 'а'.repeat(6000) })?.text).toHaveLength(5000);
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
