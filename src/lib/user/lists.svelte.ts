// The lists part of the user store, as the screens use it (docs/specs/accounts-and-lists.md): which lists a
// rose is in, each list's roses and their fields, her own roses, adding, removing and editing, and her notes on
// roses, her "Мои снимки" gallery and her backup (docs/specs/notes.md), and her place and calendar shift
// (docs/specs/guides-and-calendar.md). The session connects it on sign-in and empties it on sign-out. Screens never talk to Firestore; this keeps the Firebase code out of the first load.
import type { Backup } from './backup';
import type { Connection } from './firebase';
import {
  canChangePhotos, emptyLists, onlyIn, listsOf, localDate, newestFirst, wishOrMine,
  type CustomRose, type CustomRoseFields, type Entry, type FieldsEdit, type ListName, type ListsState,
} from './lists';
import type { CustomRoses, ListChange, ListsWatch } from './lists-firestore';
import { galleryOrder, mainPhoto, newestNotesFirst, newestPhotosFirst, type GalleryPhoto, type Note, type NoteFields, type NotePhoto } from './notes';
import type { PendingPhoto } from './photo-queue';
import { userPhotos } from './photos.svelte';
import { DEFAULT_SETTINGS, type Settings } from './settings';

/** A photo she has just added in the editor: where it goes in Storage, and its file. */
export type NewPhotoFile = PendingPhoto;

/** A deleted note's or gallery photo's undo, and what to do once the undo has gone unused: delete its photo files. */
export interface Deletion {
  undo(): void;
  settle(): void;
}

class UserLists {
  /** The three lists; empty while signed out. */
  state: ListsState = $state.raw(emptyLists());
  /** Her own roses, by their id in the lists; empty while signed out. */
  customRoses: CustomRoses = $state.raw(new Map());
  /** All her notes, the latest day first; empty while signed out. */
  notes: readonly Note[] = $state.raw([]);
  /** All her gallery photos, the last added first; empty while signed out. */
  photos: readonly GalleryPhoto[] = $state.raw([]);
  /** Her place and calendar shift; Ruse with no shift while signed out or until she chooses another. */
  settings: Settings = $state.raw(DEFAULT_SETTINGS);
  /** Whether the lists are known yet (from the device's cache when offline). */
  ready = $state(false);

  #watch: ListsWatch | null = null;
  #uid: string | null = null;
  #ready: Promise<ListsWatch | null> = Promise.resolve(null);

  /** Watches `uid`'s lists; already watching them (sign-in and the auth listener both settle), it keeps on. */
  connect(connection: Pick<Connection, 'watchLists'>, uid: string): void {
    if (this.#watch && this.#uid === uid) return;
    this.disconnect();
    this.#uid = uid;
    const watch = connection.watchLists(uid, ({ state, customRoses, notes, photos, settings }) => {
      if (this.#watch !== watch) return;
      this.settings = settings ?? DEFAULT_SETTINGS;
      this.state = state;
      this.customRoses = customRoses;
      this.notes = newestNotesFirst(notes);
      this.photos = newestPhotosFirst(photos);
    });
    this.#watch = watch;
    this.#ready = watch.ready.then(
      () => {
        if (this.#watch !== watch) return null;
        this.ready = true;
        return watch;
      },
      (error) => {
        console.error('Розов атлас: the lists could not be read', error);
        return null;
      },
    );
  }

  disconnect(): void {
    this.#watch?.stop();
    this.#watch = null;
    this.#uid = null;
    this.#ready = Promise.resolve(null);
    this.state = emptyLists();
    this.customRoses = new Map();
    this.notes = [];
    this.photos = [];
    this.settings = DEFAULT_SETTINGS;
    this.ready = false;
  }

  has(list: ListName, roseId: string): boolean {
    return this.state[list].has(roseId);
  }

  listsOf(roseId: string): ListName[] {
    return listsOf(this.state, roseId);
  }

  wishOrMine(roseId: string): 'wish' | 'mine' | null {
    return wishOrMine(this.state, roseId);
  }

  entry(list: ListName, roseId: string): Entry | undefined {
    return this.state[list].get(roseId);
  }

  entries(list: ListName): Entry[] {
    return newestFirst(this.state, list);
  }

  /** Her own rose with this id in the lists (`custom-…`), if there is one. */
  customRose(roseId: string): CustomRose | undefined {
    return this.customRoses.get(roseId);
  }

  /** Whether taking her own rose out of `list` would delete it: it is in no other list. */
  isLastList(list: ListName, roseId: string): boolean {
    return this.customRoses.has(roseId) && onlyIn((other) => this.has(other, roseId), list);
  }

  /** Waits for the lists to be known, so an add right after sign-in sees what is already there. */
  async whenReady(): Promise<boolean> {
    return (await this.#ready) !== null;
  }

  /**
   * Adds a rose to a list (also "Купих я" from Искам я). Имам я gets no planting date: its card shows the date
   * only once she sets it (docs/specs/rose-page-and-own-photos.md).
   */
  async add(list: ListName, roseId: string): Promise<ListChange | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    return watch.add(list, roseId);
  }

  /** Saves a change to a rose's fields in a list; false if the rose is not in it. */
  async edit<L extends ListName>(list: L, roseId: string, edit: FieldsEdit<L>): Promise<boolean> {
    return (await this.#ready)?.edit(list, roseId, edit) ?? false;
  }

  /** Takes a rose out of a list; her own rose leaving its last list goes, and with it its photo files. */
  async remove(list: ListName, roseId: string): Promise<ListChange | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    const photos = this.isLastList(list, roseId) ? this.#photoPathsOf(roseId) : [];
    const change = watch.remove(list, roseId);
    if (change && photos.length) void userPhotos.remove(photos);
    return change;
  }

  /** Adds her own rose to a list; its id in the lists, or null while signed out. */
  async createCustom(rose: CustomRoseFields, list: ListName): Promise<string | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    return watch.createCustom(rose, list);
  }

  async editCustom(roseId: string, rose: CustomRoseFields): Promise<boolean> {
    return (await this.#ready)?.editCustom(roseId, rose) ?? false;
  }

  /** Deletes her own rose, with its notes and gallery and, after them, their photo files. */
  async deleteCustom(roseId: string): Promise<boolean> {
    const watch = await this.#ready;
    if (!watch) return false;
    const photos = this.#photoPathsOf(roseId);
    const deleted = watch.deleteCustom(roseId);
    if (deleted && photos.length) void userPhotos.remove(photos);
    return deleted;
  }

  /** The files of a rose's photos, in its notes and its gallery. */
  #photoPathsOf(roseId: string): string[] {
    return [...this.notesOf(roseId).flatMap((note) => note.photos), ...this.galleryOf(roseId)].map((photo) => photo.path);
  }

  /** A rose's notes, the latest day first. */
  notesOf(roseId: string): Note[] {
    return this.notes.filter((note) => note.roseId === roseId);
  }

  /** Whether a rose has notes or gallery photos, which go with her own rose when it is deleted. */
  hasNotesOrPhotos(roseId: string): boolean {
    return this.notes.some((note) => note.roseId === roseId) || this.photos.some((photo) => photo.roseId === roseId);
  }

  /** A rose's "Мои снимки", the last added first. */
  galleryOf(roseId: string): GalleryPhoto[] {
    return galleryOrder(this.photos.filter((photo) => photo.roseId === roseId));
  }

  /** Whether she can add or delete her photos of a rose: her own rose in any list, a catalogue rose in Имам я. */
  canChangePhotos(roseId: string): boolean {
    return canChangePhotos(roseId, this.has('mine', roseId));
  }

  /**
   * Her main photo of a rose (docs/specs/rose-page-and-own-photos.md): the one she starred, else the one she added
   * last; it stands on the rose's cards in Градина and at the top of her own rose's page.
   */
  mainPhoto(roseId: string): GalleryPhoto | undefined {
    return mainPhoto(this.photos.filter((photo) => photo.roseId === roseId));
  }

  /**
   * Adds a photo to a rose's gallery, with `main` as her main photo of it: the file is kept on the device and
   * uploaded when there is network, while its record is written at once. Only where she can change the rose's photos (`canChangePhotos`); false otherwise.
   */
  async addPhoto(roseId: string, { path, blob, width, height }: NewPhotoFile & NotePhoto, main = false): Promise<boolean> {
    const watch = await this.#ready;
    if (!watch || !this.canChangePhotos(roseId)) return false;
    userPhotos.add(path, blob);
    watch.addPhoto(roseId, { path, width, height }, main);
    return true;
  }

  /** Makes a photo her main photo of its rose („Основна снимка“). Only where she can change the rose's photos; false otherwise. */
  async starPhoto(photoId: string): Promise<boolean> {
    const watch = await this.#ready;
    const photo = this.photos.find((p) => p.id === photoId);
    if (!watch || !photo || !this.canChangePhotos(photo.roseId)) return false;
    return watch.starPhoto(photoId);
  }

  /**
   * Deletes a gallery photo; returns its undo, and `settle` to call once the undo has gone unused, which deletes
   * its file. Only where she can change the rose's photos; null otherwise, or if there was no such photo.
   */
  async deletePhoto(photoId: string): Promise<Deletion | null> {
    const watch = await this.#ready;
    const photo = this.photos.find((p) => p.id === photoId);
    const undo = photo && this.canChangePhotos(photo.roseId) ? watch?.deletePhoto(photoId) : null;
    if (!photo || !undo) return null;
    return withSettle(undo, [photo.path]);
  }

  /**
   * Writes a note on a rose; its id, or null while signed out. `files` are the photos just added in the editor:
   * kept on the device and uploaded when there is network, while the note is written at once.
   */
  async addNote(roseId: string, fields: NoteFields, files: readonly NewPhotoFile[] = []): Promise<string | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    for (const file of files) userPhotos.add(file.path, file.blob);
    return watch.addNote(roseId, fields);
  }

  /** Saves a note; the files of photos she took out of it are deleted. */
  async editNote(noteId: string, fields: NoteFields, files: readonly NewPhotoFile[] = []): Promise<boolean> {
    const watch = await this.#ready;
    const before = this.notes.find((note) => note.id === noteId);
    if (!watch || !before) return false;
    for (const file of files) userPhotos.add(file.path, file.blob);
    const saved = watch.editNote(noteId, fields);
    const kept = new Set(fields.photos.map((photo) => photo.path));
    const gone = before.photos.map((photo) => photo.path).filter((path) => !kept.has(path));
    if (saved && gone.length) void userPhotos.remove(gone);
    return saved;
  }

  /**
   * Deletes a note; returns its undo, and `settle` to call once the undo has gone unused, which deletes its
   * photo files. Null if there was no such note.
   */
  async deleteNote(noteId: string): Promise<Deletion | null> {
    const watch = await this.#ready;
    const note = this.notes.find((n) => n.id === noteId);
    const undo = note ? watch?.deleteNote(noteId) : null;
    if (!note || !undo) return null;
    return withSettle(undo, note.photos.map((photo) => photo.path));
  }

  /** Saves her place and calendar shift (works offline, syncs later); false while signed out. */
  async saveSettings(settings: Settings): Promise<boolean> {
    const watch = await this.#ready;
    if (!watch) return false;
    watch.saveSettings(settings);
    return true;
  }

  /** "Върни Русе": back to Ruse with no shift; false while signed out. */
  async resetPlace(): Promise<boolean> {
    const watch = await this.#ready;
    if (!watch) return false;
    watch.clearSettings();
    return true;
  }

  /** Her backup file, made from the data on the device (so also offline); null while signed out. */
  async exportBackup(): Promise<{ name: string; text: string } | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    const { backupFile, backupFileName } = await import('./backup');
    const now = new Date();
    return { name: backupFileName(localDate(now)), text: backupFile(watch.exportData(), now) };
  }

  /** The backup in a file she picked, if it is one this app can restore for her; null otherwise. */
  async readBackup(fileText: string): Promise<Backup | null> {
    const uid = this.#uid;
    if (!uid || !(await this.#ready)) return null;
    const { parseBackup } = await import('./backup');
    return parseBackup(fileText, uid);
  }

  /**
   * Replaces all her lists, own roses, notes and gallery with a checked backup's. It needs the network:
   * 'offline' without it, or when the server did not take it all. Photo files are never deleted, so an older
   * backup can bring its photos back.
   */
  async restoreBackup(backup: Backup): Promise<'restored' | 'offline' | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    if (!navigator.onLine) return 'offline';
    try {
      // Losing the network half way leaves the rest queued on the device, to go when it returns; she is told.
      const offline = new Promise<'offline'>((resolve) => window.addEventListener('offline', () => resolve('offline'), { once: true }));
      return await Promise.race([watch.replaceAll(backup).then(() => 'restored' as const), offline]);
    } catch (error) {
      console.error('Розов атлас: the backup was not restored', error);
      return 'offline';
    }
  }
}

/** A deletion whose photo files go once its undo has gone unused. */
function withSettle(undo: () => void, paths: readonly string[]): Deletion {
  let undone = false;
  return {
    undo() {
      undone = true;
      undo();
    },
    settle() {
      if (!undone && paths.length) void userPhotos.remove(paths);
    },
  };
}

export const userLists = new UserLists();
