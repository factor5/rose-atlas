// Her backup (docs/specs/notes.md, "Профил: Резервно копие"): one JSON file with her lists and their fields,
// the roses she added by hand, her notes, her gallery records and her settings (docs/specs/guides-and-calendar.md), with the same fields as in Firestore and the
// times as ISO strings. Photos are not in it, only their Storage paths. The file is checked here, as strictly
// as firestore.rules check the documents, so an import that passes never has a write refused half way.
// Loaded on demand (it brings zod), so the first load never waits for it.
import { z } from 'zod';
import { LIST_NAMES, MAX_LENGTH, MAX_PRICE, CUSTOM_LIMITS, type ListName } from './lists';
import { MAX_NOTE_PHOTOS, MAX_NOTE_TEXT, NOTE_TYPES } from './notes';
import { MAX_PHOTO_SIDE } from './photo-resize';
import { PLACE_LIMITS } from './settings';
import { SHIFTS } from '../guides/calendar';

export const BACKUP_APP = 'rozov-atlas';
export const BACKUP_VERSION = 1;

/** One document, with its time fields as ISO strings. */
export type BackupDoc = Record<string, unknown>;

/** Her data as it goes into the file: list entries by list, and the other collections with their ids. */
export interface BackupData {
  lists: Record<ListName, BackupDoc[]>;
  /** Each with its document `id`. */
  customRoses: BackupDoc[];
  notes: BackupDoc[];
  photos: BackupDoc[];
  /** Her place and calendar shift (docs/specs/guides-and-calendar.md); a backup from before has none. */
  settings?: BackupDoc;
}

export interface Backup extends BackupData {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
}

/** The file's name, with the day it was made: `rozov-atlas-2026-12-22.json`. */
export const backupFileName = (day: string): string => `${BACKUP_APP}-${day}.json`;

/** The file's text. */
export function backupFile(data: BackupData, exportedAt: Date): string {
  const backup: Backup = { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: exportedAt.toISOString(), ...data };
  return `${JSON.stringify(backup, null, 2)}\n`;
}

const time = z.iso.datetime({ offset: true });
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
/** A document id, as Firestore takes it and the rules limit it. */
const docId = z.string().regex(/^(?!\.\.?$)(?!__.*__$)[^/]{1,100}$/);
const text = (max: number) => z.string().max(max);

/** A document's own fields, for a catalogue rose or her own, never both. */
const withRose = <T extends z.ZodRawShape>(shape: T) =>
  z.union([
    z.strictObject({ roseId: docId, ...shape }),
    z.strictObject({ customRoseId: docId, ...shape }),
  ]);

function schemaFor(uid: string) {
  const pathPrefix = `users/${uid}/photos/`;
  const path = z.string().refine((p) => p.startsWith(pathPrefix) && /^[A-Za-z0-9_-]{1,100}\.webp$/.test(p.slice(pathPrefix.length)));
  const size = z.number().int().min(1).max(MAX_PHOTO_SIDE);
  const photo = z.strictObject({ path, width: size, height: size });

  const entry = {
    favourites: withRose({ addedAt: time }),
    wish: withRose({
      addedAt: time,
      priority: z.number().int().min(1).max(3).optional(),
      shop: text(MAX_LENGTH.shop).optional(),
      price: z.number().min(0).max(MAX_PRICE).optional(),
      note: text(MAX_LENGTH.note).optional(),
    }),
    mine: withRose({
      addedAt: time,
      plantedAt: day.optional(),
      location: text(MAX_LENGTH.location).optional(),
      source: text(MAX_LENGTH.source).optional(),
    }),
  } satisfies Record<ListName, z.ZodType>;

  return z.strictObject({
    app: z.literal(BACKUP_APP),
    // A file from a newer version of the app may hold what this one cannot keep, so it is refused.
    version: z.literal(BACKUP_VERSION),
    exportedAt: time,
    lists: z.strictObject(Object.fromEntries(LIST_NAMES.map((list) => [list, z.array(entry[list])])) as {
      [L in ListName]: z.ZodArray<(typeof entry)[L]>;
    }),
    customRoses: z.array(z.strictObject({
      id: docId,
      name: z.string().min(1).max(CUSTOM_LIMITS.name),
      classId: text(100).optional(),
      colors: z.array(z.string()).max(CUSTOM_LIMITS.colors).optional(),
      description: text(CUSTOM_LIMITS.description).optional(),
      createdAt: time,
      updatedAt: time,
    })),
    notes: z.array(withRose({
      id: docId,
      date: day,
      type: z.enum(NOTE_TYPES),
      text: text(MAX_NOTE_TEXT),
      photos: z.array(photo).max(MAX_NOTE_PHOTOS).optional(),
      createdAt: time,
      updatedAt: time,
    })),
    photos: z.array(withRose({ id: docId, path, width: size, height: size, addedAt: time, main: z.boolean().optional() })),
    settings: z.strictObject({
      place: z.strictObject({
        name: z.string().min(1).max(PLACE_LIMITS.name),
        region: z.string().min(1).max(PLACE_LIMITS.region).optional(),
        country: z.string().min(1).max(PLACE_LIMITS.country),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        timezone: z.string().min(1).max(PLACE_LIMITS.timezone),
      }),
      calendarShift: z.union(SHIFTS.map((n) => z.literal(n))),
      updatedAt: time,
    }).optional(),
  }).refine((backup) => {
    // Her own rose's entries, notes and photos never outlive it in the app, so a file where they do is broken.
    const ownRoses = new Set(backup.customRoses.map((rose) => rose.id));
    const records: object[] = [...LIST_NAMES.flatMap((list) => backup.lists[list]), ...backup.notes, ...backup.photos];
    return records.every((record) => !('customRoseId' in record) || ownRoses.has(record.customRoseId as string));
  });
}

/**
 * The backup in a file's text, for the account `uid`; null when the text is not a Розов атлас backup this
 * version can restore: not JSON, another app's, a newer version, a field the rules would refuse, or photos
 * under another account's folder.
 */
export function parseBackup(fileText: string, uid: string): Backup | null {
  let json: unknown;
  try {
    json = JSON.parse(fileText);
  } catch {
    return null;
  }
  const result = schemaFor(uid).safeParse(json);
  return result.success ? (result.data as Backup) : null;
}
