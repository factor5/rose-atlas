// The Firebase side of the user store: one app, Auth, Firestore with its offline cache, and Storage for her photos.
// Loaded on demand by session.svelte.ts, so the catalogue never waits for the Firebase code.
import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  clearIndexedDbPersistence,
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  terminate,
  type Firestore,
} from 'firebase/firestore';
import {
  connectStorageEmulator,
  deleteObject,
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
  type FirebaseStorage,
} from 'firebase/storage';
import { checkAccess, type Access } from './access';
import type { Upload } from './photo-queue';
import type { ListsState } from './lists';
import type { Note } from './notes';
import { watchLists, type CustomRoses, type ListsWatch } from './lists-firestore';
import type { FirebaseTarget } from './config';
import { EMULATOR_HOST, EMULATOR_PORTS, EMULATOR_PROJECT_ID } from './emulator';

export interface Account {
  uid: string;
  name: string;
  email: string;
  photoUrl: string | null;
}

/** A Google account the emulator makes up for a browser test. */
export interface EmulatorAccount {
  email: string;
  name: string;
}

export interface Connection {
  watchUser(onChange: (user: User | null) => void): void;
  signIn(): Promise<User>;
  /** Signs out and clears the personal data cached on the device. */
  signOut(): Promise<void>;
  access(user: User): Promise<Access>;
  /** Watches the signed-in account's lists, own roses and notes, live and from the offline cache. */
  watchLists(uid: string, onChange: (state: ListsState, customRoses: CustomRoses, notes: readonly Note[]) => void): ListsWatch;
  /** Her photo files in Storage (storage.rules). */
  photos: PhotoFiles;
}

export interface PhotoFiles {
  upload: Upload;
  /** The file's download address; rejects when there is no such file (yet) or no network. */
  url(path: string): Promise<string>;
  /** Deletes a file; one already gone, or no network, is let be. */
  remove(path: string): Promise<void>;
}

export function accountOf(user: User): Account {
  return { uid: user.uid, name: user.displayName ?? user.email ?? '', email: user.email ?? '', photoUrl: user.photoURL };
}

export function connect(target: Exclude<FirebaseTarget, { kind: 'none' }>): Connection {
  const emulator = target.kind === 'emulator';
  const app: FirebaseApp = initializeApp(
    emulator ? { projectId: EMULATOR_PROJECT_ID, apiKey: 'emulator', storageBucket: `${EMULATOR_PROJECT_ID}.appspot.com` } : target.options,
  );

  // Sign-in stays on the device (IndexedDB) until she signs out, so it is asked for once per device.
  const auth: Auth = initializeAuth(app, { persistence: indexedDBLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver });
  if (emulator) connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${EMULATOR_PORTS.auth}`, { disableWarnings: true });

  let db: Firestore | null = null;
  function firestore(): Firestore {
    if (!db) {
      // The offline cache: what she has seen shows without network, and changes wait for it.
      db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
      if (emulator) connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORTS.firestore);
    }
    return db;
  }

  let files: FirebaseStorage | null = null;
  function storage(): FirebaseStorage {
    if (!files) {
      files = getStorage(app);
      // An upload that cannot get through gives up after a minute and waits in the queue for the next try.
      files.maxUploadRetryTime = 60_000;
      if (emulator) connectStorageEmulator(files, EMULATOR_HOST, EMULATOR_PORTS.storage);
    }
    return files;
  }

  const photos: PhotoFiles = {
    async upload(path, blob) {
      try {
        await uploadBytes(ref(storage(), path), blob, { contentType: 'image/webp' });
        return 'uploaded';
      } catch (error) {
        if ((error as { code?: string }).code === 'storage/unauthorized') return 'refused';
        throw error;
      }
    },
    url: (path) => getDownloadURL(ref(storage(), path)),
    async remove(path) {
      await deleteObject(ref(storage(), path)).catch((error) => {
        if ((error as { code?: string }).code !== 'storage/object-not-found') console.error('Розов атлас: a photo was not deleted', path, error);
      });
    },
  };

  return {
    photos,
    watchUser: (onChange) => void onAuthStateChanged(auth, onChange),
    async signIn() {
      const testAccount = emulator ? (globalThis as { emulatorGoogleAccount?: EmulatorAccount }).emulatorGoogleAccount : undefined;
      if (testAccount) {
        // Browser tests: the emulator's made-up Google account, set by tests/steps/fixtures.ts. The Google
        // popup would load scripts from apis.google.com, and tests never use the network.
        const idToken = JSON.stringify({ sub: testAccount.email, email: testAccount.email, email_verified: true, name: testAccount.name });
        return (await signInWithCredential(auth, GoogleAuthProvider.credential(idToken))).user;
      }
      return (await signInWithPopup(auth, new GoogleAuthProvider())).user;
    },
    async signOut() {
      await signOut(auth);
      if (db) {
        const closing = db;
        db = null;
        await terminate(closing);
        await clearIndexedDbPersistence(closing).catch(() => {
          // Another tab still holds the cache; it is cleared on the next sign-out.
        });
      }
    },
    access: (user) => checkAccess(firestore(), user.email),
    watchLists: (uid, onChange) => watchLists(firestore(), uid, onChange),
  };
}
