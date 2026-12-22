// Which Firebase the app talks to (docs/specs/accounts-and-lists.md).
// - Tests and `npm run dev:emulator` build with `--mode emulator` (.env.emulator): the local Firebase emulator,
//   under a demo project id (emulator.ts) that never reaches a real project.
// - The deployed app uses FIREBASE_WEB_CONFIG: the web app's config from the Firebase console. It is public by
//   design; the security rules in firestore.rules guard the data. Until the author has created the project
//   (README.md, "Firebase setup") it is null, and the app hides sign-in.
import type { FirebaseOptions } from 'firebase/app';

export const FIREBASE_WEB_CONFIG: FirebaseOptions | null = null;

/** The emulator, the real project, or nothing (sign-in hidden). */
export type FirebaseTarget = { kind: 'emulator' } | { kind: 'project'; options: FirebaseOptions } | { kind: 'none' };

export function firebaseTarget(useEmulator: boolean, config: FirebaseOptions | null = FIREBASE_WEB_CONFIG): FirebaseTarget {
  if (useEmulator) return { kind: 'emulator' };
  return config ? { kind: 'project', options: config } : { kind: 'none' };
}

export const target: FirebaseTarget = firebaseTarget(import.meta.env.VITE_FIREBASE_EMULATOR === 'true');
