// Where the Firebase emulator listens (firebase.json), for emulator builds and the tests. A demo project id
// never reaches a real project (CLAUDE.md: never point code or tests at the real one).
export const EMULATOR_PROJECT_ID = 'demo-rose-atlas';
export const EMULATOR_HOST = '127.0.0.1';
export const EMULATOR_PORTS = { auth: 9099, firestore: 8080, storage: 9199 } as const;
