// Notes on roses as the screens see them (docs/specs/notes.md): a dated journal per rose, with a type tag, and
// the timeline across roses (Дневник). Plain data, so screens can use it without loading Firebase;
// lists-firestore.ts keeps it in step with Firestore.

/** The type tags, in the order of the chips: Засаждане, Резитба, Торене, Пръскане, Първи цвят, Проблем, Друго. */
export const NOTE_TYPES = ['planted', 'pruned', 'fed', 'sprayed', 'firstBloom', 'problem', 'other'] as const;
export type NoteType = (typeof NOTE_TYPES)[number];

export const DEFAULT_NOTE_TYPE: NoteType = 'other';

/** The longest a note's text may be, as in firestore.rules. */
export const MAX_NOTE_TEXT = 5000;

/** What she fills in for a note. */
export interface NoteFields {
  /** The day it is about, `YYYY-MM-DD`; any day, past or future. */
  date: string;
  type: NoteType;
  text: string;
}

export interface Note extends NoteFields {
  /** The note's document id. */
  id: string;
  /** The catalogue rose's id, or `custom-<customRoseId>` for a rose she added by hand, as in the lists. */
  roseId: string;
  /** When it was written, in milliseconds; orders notes of the same day. */
  createdAt: number;
}

export const isNoteType = (value: unknown): value is NoteType => (NOTE_TYPES as readonly unknown[]).includes(value);

/** A note as she left the editor: text trimmed and cut to the limit; null when there is nothing written. */
export function cleanNote(fields: NoteFields): NoteFields | null {
  const text = fields.text.trim().slice(0, MAX_NOTE_TEXT);
  if (!text) return null;
  return { date: fields.date, type: fields.type, text };
}

/** Notes by their day, the latest first (so future-dated ones are on top); on the same day the later written first. */
export function newestNotesFirst(notes: Iterable<Note>): Note[] {
  return [...notes].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt));
}

export interface MonthGroup {
  /** "Юни 2026". */
  label: string;
  notes: Note[];
}

const monthName = new Intl.DateTimeFormat('bg-BG', { month: 'long' });

function monthLabel(day: string): string {
  const [year, month] = day.split('-').map(Number);
  const name = monthName.format(new Date(year, month - 1, 1));
  return `${name.charAt(0).toLocaleUpperCase('bg')}${name.slice(1)} ${year}`;
}

/** Notes already in order, grouped under their month. */
export function byMonth(notes: readonly Note[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  let month = '';
  for (const note of notes) {
    if (note.date.slice(0, 7) !== month) {
      month = note.date.slice(0, 7);
      groups.push({ label: monthLabel(note.date), notes: [] });
    }
    groups[groups.length - 1].notes.push(note);
  }
  return groups;
}

/** The notes of any of `types`; all of them when none is chosen. */
export function ofTypes(notes: readonly Note[], types: readonly NoteType[]): Note[] {
  return types.length ? notes.filter((note) => types.includes(note.type)) : [...notes];
}
