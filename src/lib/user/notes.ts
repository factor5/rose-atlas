// Notes on roses as the screens see them (docs/specs/notes.md): a dated journal per rose, with a type tag, and
// the timeline across roses (Дневник). Plain data, so screens can use it without loading Firebase;
// lists-firestore.ts keeps it in step with Firestore.

/** The type tags, in the order of the chips: Засаждане, Резитба, Торене, Пръскане, Първи цвят, Проблем, Друго. */
export const NOTE_TYPES = ['planted', 'pruned', 'fed', 'sprayed', 'firstBloom', 'problem', 'other'] as const;
export type NoteType = (typeof NOTE_TYPES)[number];

export const DEFAULT_NOTE_TYPE: NoteType = 'other';

/** The longest a note's text may be, as in firestore.rules. */
export const MAX_NOTE_TEXT = 5000;

/** The most photos a note takes, as in firestore.rules. */
export const MAX_NOTE_PHOTOS = 4;

/** One of her photos: its file in Storage (users/{uid}/photos/{id}.webp) and its size in pixels. */
export interface NotePhoto {
  path: string;
  width: number;
  height: number;
}

/** What she fills in for a note. */
export interface NoteFields {
  /** The day it is about, `YYYY-MM-DD`; any day, past or future. */
  date: string;
  type: NoteType;
  text: string;
  /** Up to 4, in the order she added them. */
  photos: NotePhoto[];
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

/**
 * A note as she left the editor: text trimmed and cut to the limit, at most 4 photos; null when there is
 * neither text nor a photo.
 */
export function cleanNote(fields: NoteFields): NoteFields | null {
  const text = fields.text.trim().slice(0, MAX_NOTE_TEXT);
  const photos = fields.photos.slice(0, MAX_NOTE_PHOTOS).map(photoRecord);
  if (!text && !photos.length) return null;
  return { date: fields.date, type: fields.type, text, photos };
}

/** Just a photo's record, as stored: its path and size. */
export const photoRecord = ({ path, width, height }: NotePhoto): NotePhoto => ({ path, width, height });

/** The photos of a note document, leaving out anything that is not one. */
export function photosOf(value: unknown): NotePhoto[] {
  if (!Array.isArray(value)) return [];
  return value.filter((p): p is NotePhoto =>
    typeof p === 'object' && p !== null && typeof p.path === 'string' && typeof p.width === 'number' && typeof p.height === 'number')
    .map(photoRecord);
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

/** A photo in a rose's "Мои снимки" gallery (docs/specs/notes.md): its file, and when she added it. */
export interface GalleryPhoto extends NotePhoto {
  /** The gallery record's document id. */
  id: string;
  /** The catalogue rose's id, or `custom-<customRoseId>` for her own rose, as in the lists. */
  roseId: string;
  /** When she added it, in milliseconds. */
  addedAt: number;
  /** Her main photo of the rose (docs/specs/rose-page-and-own-photos.md); on at most one of its photos. */
  main?: true;
}

/** Gallery photos, the last added first. */
export function newestPhotosFirst(photos: Iterable<GalleryPhoto>): GalleryPhoto[] {
  return [...photos].sort((a, b) => b.addedAt - a.addedAt);
}

/**
 * A rose's gallery as it shows: the main photo first, then the newest first. The main photo is the starred one (the
 * newer, should two devices each have starred one), else the newest.
 */
export function galleryOrder(photos: Iterable<GalleryPhoto>): GalleryPhoto[] {
  const newest = newestPhotosFirst(photos);
  const main = newest.findIndex((photo) => photo.main);
  return main > 0 ? [newest[main], ...newest.slice(0, main), ...newest.slice(main + 1)] : newest;
}

/** A rose's main photo, on its cards in Градина and at the top of her own rose's page; none without photos. */
export function mainPhoto(photos: Iterable<GalleryPhoto>): GalleryPhoto | undefined {
  return galleryOrder(photos)[0];
}

/** What starring `photoId` writes among a rose's photos: its star, and clearing any other; nothing if it has none to change. */
export function starChanges(photos: readonly { id: string; main?: true }[], photoId: string): { id: string; main: boolean }[] {
  const photo = photos.find((p) => p.id === photoId);
  if (!photo) return [];
  const cleared = photos.filter((p) => p.main && p.id !== photoId).map(({ id }) => ({ id, main: false }));
  return photo.main ? cleared : [{ id: photoId, main: true }, ...cleared];
}

/**
 * The photo picked in her own rose's sheet that becomes the main one on „Запази“, by path: the one she starred, else
 * the first picked; on a rose that already has photos, only one she starred, so the star she set before stays.
 */
export function pickedMain(picked: readonly string[], starred: string | undefined, hasPhotos: boolean): string | undefined {
  if (starred !== undefined && picked.includes(starred)) return starred;
  return hasPhotos ? undefined : picked[0];
}
