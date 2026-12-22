// The lists part of the user store, as the screens use it (docs/specs/accounts-and-lists.md): which lists a
// rose is in, each list's roses and their fields, her own roses, adding, removing and editing, and her notes on
// roses (docs/specs/notes.md). The session connects it on sign-in and empties it on sign-out. Screens never talk to Firestore; this keeps the Firebase code out of the first load.
import type { Connection } from './firebase';
import {
  emptyLists, onlyIn, listsOf, localDate, newestFirst, wishOrMine,
  type CustomRose, type CustomRoseFields, type Entry, type FieldsEdit, type ListName, type ListsState,
} from './lists';
import type { CustomRoses, ListChange, ListsWatch } from './lists-firestore';
import { newestNotesFirst, type Note, type NoteFields } from './notes';

class UserLists {
  /** The three lists; empty while signed out. */
  state: ListsState = $state.raw(emptyLists());
  /** Her own roses, by their id in the lists; empty while signed out. */
  customRoses: CustomRoses = $state.raw(new Map());
  /** All her notes, the latest day first; empty while signed out. */
  notes: readonly Note[] = $state.raw([]);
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
    const watch = connection.watchLists(uid, (state, customRoses, notes) => {
      if (this.#watch !== watch) return;
      this.state = state;
      this.customRoses = customRoses;
      this.notes = newestNotesFirst(notes);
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

  /** Adds a rose; to Имам я with today as its planting date, which is also "Купих я" from Искам я. */
  async add(list: ListName, roseId: string): Promise<ListChange | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    return list === 'mine' ? watch.add('mine', roseId, { plantedAt: localDate(new Date()) }) : watch.add(list, roseId);
  }

  /** Saves a change to a rose's fields in a list; false if the rose is not in it. */
  async edit<L extends ListName>(list: L, roseId: string, edit: FieldsEdit<L>): Promise<boolean> {
    return (await this.#ready)?.edit(list, roseId, edit) ?? false;
  }

  async remove(list: ListName, roseId: string): Promise<ListChange | null> {
    return (await this.#ready)?.remove(list, roseId) ?? null;
  }

  /** Adds her own rose to a list (to Имам я planted today); its id in the lists, or null while signed out. */
  async createCustom(rose: CustomRoseFields, list: ListName): Promise<string | null> {
    const watch = await this.#ready;
    if (!watch) return null;
    return list === 'mine' ? watch.createCustom(rose, 'mine', { plantedAt: localDate(new Date()) }) : watch.createCustom(rose, list);
  }

  async editCustom(roseId: string, rose: CustomRoseFields): Promise<boolean> {
    return (await this.#ready)?.editCustom(roseId, rose) ?? false;
  }

  async deleteCustom(roseId: string): Promise<boolean> {
    return (await this.#ready)?.deleteCustom(roseId) ?? false;
  }

  /** A rose's notes, the latest day first. */
  notesOf(roseId: string): Note[] {
    return this.notes.filter((note) => note.roseId === roseId);
  }

  hasNotes(roseId: string): boolean {
    return this.notes.some((note) => note.roseId === roseId);
  }

  /** Writes a note on a rose; its id, or null while signed out. */
  async addNote(roseId: string, fields: NoteFields): Promise<string | null> {
    return (await this.#ready)?.addNote(roseId, fields) ?? null;
  }

  async editNote(noteId: string, fields: NoteFields): Promise<boolean> {
    return (await this.#ready)?.editNote(noteId, fields) ?? false;
  }

  /** Deletes a note; returns its undo, or null if there was no such note. */
  async deleteNote(noteId: string): Promise<(() => void) | null> {
    return (await this.#ready)?.deleteNote(noteId) ?? null;
  }
}

export const userLists = new UserLists();
