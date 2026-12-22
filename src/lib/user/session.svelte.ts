// The sign-in part of the user store (docs/specs/accounts-and-lists.md): who is signed in, the welcome
// screen, and signing in and out. Screens read `session` and call its actions; they never talk to Firebase.
import { target } from './config';
import type { User } from 'firebase/auth';
import type { Account, Connection } from './firebase';
import { loadWelcomeDone, saveWelcomeDone } from './welcome';
import { userLists } from './lists.svelte';
import { userPhotos } from './photos.svelte';

/** unavailable: Firebase is not set up yet, sign-in is hidden. starting: the stored sign-in is not known yet. */
export type SessionStatus = 'unavailable' | 'starting' | 'signed-out' | 'signed-in';
/** What went wrong with the last sign-in: an account without access, no network, anything else. */
export type SignInProblem = 'denied' | 'offline' | 'failed';

class Session {
  status: SessionStatus = $state(target.kind === 'none' ? 'unavailable' : 'starting');
  account: Account | null = $state(null);
  problem: SignInProblem | null = $state(null);
  busy = $state(false);
  welcomeDone = $state(loadWelcomeDone());

  #connection: Promise<Connection> | null = null;

  /** The welcome screen: on a device where she has never signed in and has not chosen "По-късно". */
  get showWelcome(): boolean {
    return !this.welcomeDone && (this.status === 'starting' || this.status === 'signed-out');
  }

  start(): void {
    if (target.kind === 'none' || this.#connection) return;
    const kind = target;
    this.#connection = import('./firebase').then(({ connect }) => {
      const connection = connect(kind);
      connection.watchUser((user) => void this.#settle(connection, user));
      return connection;
    });
  }

  async #settle(connection: Connection, user: User | null): Promise<void> {
    if (!user) {
      userLists.disconnect();
      void userPhotos.disconnect();
      this.account = null;
      this.status = 'signed-out';
      return;
    }
    if ((await connection.access(user)) === 'denied') {
      this.problem = 'denied';
      await connection.signOut();
      return;
    }
    const { accountOf } = await import('./firebase');
    this.account = accountOf(user);
    userLists.connect(connection, user.uid);
    userPhotos.connect(connection.photos, user.uid);
    this.status = 'signed-in';
    this.problem = null;
    this.skipWelcome();
  }

  /** Signs in with Google; true when she ends up signed in with access. */
  async signIn(): Promise<boolean> {
    this.start();
    if (!this.#connection || this.busy) return false;
    this.problem = null;
    if (!navigator.onLine) {
      this.problem = 'offline';
      return false;
    }
    this.busy = true;
    try {
      const connection = await this.#connection;
      await this.#settle(connection, await connection.signIn());
    } catch (error) {
      const code = (error as { code?: string }).code ?? '';
      if (code === 'auth/network-request-failed') this.problem = 'offline';
      else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') this.problem = 'failed';
    } finally {
      this.busy = false;
    }
    return this.status === 'signed-in';
  }

  /** Signs out; photos still waiting to be uploaded are dropped from the device ("Изход" asks first). */
  async signOut(): Promise<void> {
    if (!this.#connection) return;
    this.busy = true;
    userLists.disconnect();
    try {
      await userPhotos.disconnect(true);
      await (await this.#connection).signOut();
    } finally {
      this.busy = false;
    }
  }

  skipWelcome(): void {
    this.welcomeDone = true;
    saveWelcomeDone();
  }
}

export const session = new Session();
