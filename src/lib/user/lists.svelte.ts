// The lists part of the user store, as the screens use it (docs/specs/accounts-and-lists.md): which lists a
// rose is in, each list's roses, and adding and removing. The session connects it on sign-in and empties it on
// sign-out. Screens never talk to Firestore; this keeps the Firebase code out of the first load.
import type { Connection } from './firebase';
import { emptyLists, listsOf, newestFirst, wishOrMine, type Entry, type ListName, type ListsState } from './lists';
import type { ListChange, ListsWatch } from './lists-firestore';

class UserLists {
  /** The three lists; empty while signed out. */
  state: ListsState = $state.raw(emptyLists());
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
    const watch = connection.watchLists(uid, (state) => {
      if (this.#watch === watch) this.state = state;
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

  entries(list: ListName): Entry[] {
    return newestFirst(this.state, list);
  }

  /** Waits for the lists to be known, so an add right after sign-in sees what is already there. */
  async whenReady(): Promise<boolean> {
    return (await this.#ready) !== null;
  }

  async add(list: ListName, roseId: string): Promise<ListChange | null> {
    return (await this.#ready)?.add(list, roseId) ?? null;
  }

  async remove(list: ListName, roseId: string): Promise<ListChange | null> {
    return (await this.#ready)?.remove(list, roseId) ?? null;
  }
}

export const userLists = new UserLists();
