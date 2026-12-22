// Her photos, as the screens use them (docs/specs/notes.md): where each shows from, which still wait to be
// uploaded, adding new ones and deleting files. A new photo is kept on the device (IndexedDB) until Storage has
// it, and shown from there with "чака връзка"; once uploaded it shows from its download address, which is kept
// on the device too, so the service worker's copy (vite.config.ts) shows it offline. The session connects it on
// sign-in; screens never talk to Storage.
import { SvelteMap } from 'svelte/reactivity';
import type { PhotoFiles } from './firebase';
import { PhotoQueue, type PendingPhoto, type PendingStore } from './photo-queue';

const DB = 'rozov-atlas-photos';
const PENDING = 'pending';
const URLS_KEY = 'photo-urls';
/** The service worker's cache of her photos, as named in vite.config.ts. */
const PHOTO_CACHE = 'my-photos';
/** How long a photo Storage did not have waits before it is asked for again. */
const RETRY_MS = 30_000;

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Waiting photos in IndexedDB, by their Storage path. */
function indexedDbStore(): PendingStore {
  let db: Promise<IDBDatabase> | null = null;
  const open = () => (db ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(PENDING, { keyPath: 'path' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
  const store = async (mode: IDBTransactionMode) => (await open()).transaction(PENDING, mode).objectStore(PENDING);
  return {
    all: async () => request((await store('readonly')).getAll() as IDBRequest<PendingPhoto[]>),
    put: async (photo) => void (await request((await store('readwrite')).put(photo))),
    delete: async (path) => void (await request((await store('readwrite')).delete(path))),
  };
}

/** Download addresses she has seen, kept on the device so her photos show offline. */
function loadUrls(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(URLS_KEY) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

class UserPhotos {
  /** How many photos wait to be uploaded; "Изход" asks first while any do. */
  waitingCount = $state(0);

  #files: PhotoFiles | null = null;
  #uid: string | null = null;
  #queue: PhotoQueue | null = null;
  /** Paths waiting to be uploaded, so screens mark them. */
  #waiting = new SvelteMap<string, string>();
  /** Download addresses by path; null for a file Storage does not have (yet). */
  #urls = new SvelteMap<string, string | null>(Object.entries(loadUrls()));
  #asked = new Set<string>();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        // Files another device had not uploaded yet may be there now.
        for (const [path, url] of this.#urls) if (url === null) this.#urls.delete(path);
        this.#asked.clear();
        void this.#queue?.flush();
      });
    }
  }

  connect(files: PhotoFiles, uid: string): void {
    if (this.#uid === uid) return;
    this.disconnect();
    this.#files = files;
    this.#uid = uid;
    const queue = new PhotoQueue(indexedDbStore(), (path, blob) => files.upload(path, blob), () => navigator.onLine, () => {
      if (this.#queue === queue) this.#sync(queue);
    });
    this.#queue = queue;
    queue.load(`users/${uid}/`).catch((error) => console.error('Розов атлас: waiting photos could not be read', error));
  }

  /** Stops on sign-out; with `forget`, also drops the waiting photos and the kept addresses from the device. */
  async disconnect(forget = false): Promise<void> {
    const queue = this.#queue;
    this.#queue = null;
    this.#files = null;
    this.#uid = null;
    for (const url of this.#waiting.values()) URL.revokeObjectURL(url);
    this.#waiting.clear();
    this.waitingCount = 0;
    if (forget) {
      await queue?.clear();
      this.#urls.clear();
      this.#asked.clear();
      localStorage.removeItem(URLS_KEY);
      // The service worker's copies of her photos (vite.config.ts) go too.
      await globalThis.caches?.delete(PHOTO_CACHE).catch(() => {});
    }
  }

  /** A path for a new photo of hers; null while signed out. */
  newPath(): string | null {
    return this.#uid ? `users/${this.#uid}/photos/${crypto.randomUUID()}.webp` : null;
  }

  /** Keeps a new photo on the device and uploads it when it can. */
  add(path: string, blob: Blob): void {
    this.#queue?.add(path, blob).catch((error) => console.error('Розов атлас: a photo could not be kept', error));
  }

  /** Whether the photo still waits to be uploaded ("чака връзка"). */
  waiting(path: string): boolean {
    return this.#waiting.has(path);
  }

  /**
   * Where to show the photo from: the device while it waits, else its download address; undefined while that is
   * being asked for, null when Storage does not have the file (the placeholder shows).
   */
  url(path: string): string | null | undefined {
    const local = this.#waiting.get(path);
    if (local) return local;
    const url = this.#urls.get(path);
    if (url === undefined && !this.#asked.has(path) && this.#files) {
      this.#asked.add(path);
      // Asked for after the screen has drawn, never while it draws.
      queueMicrotask(() => void this.#ask(path));
    }
    return url;
  }

  async #ask(path: string): Promise<void> {
    const files = this.#files;
    if (!files) return;
    try {
      const url = await files.url(path);
      this.#urls.set(path, url);
      localStorage.setItem(URLS_KEY, JSON.stringify(Object.fromEntries([...this.#urls].filter(([, u]) => u))));
    } catch {
      // Not uploaded yet from another device, deleted, or no network: the placeholder for now, asked again a
      // little later (or when the network returns), so a photo another device uploads meanwhile shows up.
      if (this.#files !== files) return;
      this.#urls.set(path, null);
      setTimeout(() => {
        if (this.#urls.get(path) !== null) return;
        this.#asked.delete(path);
        this.#urls.delete(path);
      }, RETRY_MS);
    }
  }

  /** Deletes photo files, waiting or uploaded. */
  async remove(paths: readonly string[]): Promise<void> {
    const files = this.#files;
    for (const path of paths) {
      if (this.#waiting.has(path)) await this.#queue?.drop(path);
      else await files?.remove(path);
      this.#urls.delete(path);
    }
  }

  /** Mirrors the queue's waiting photos, with an address on the device for each. */
  #sync(queue: PhotoQueue): void {
    for (const [path, url] of this.#waiting) {
      if (!queue.waiting(path)) {
        URL.revokeObjectURL(url);
        this.#waiting.delete(path);
        // Uploaded: its download address is asked for afresh.
        this.#urls.delete(path);
        this.#asked.delete(path);
      }
    }
    for (const path of queue.paths()) {
      const blob = queue.blob(path);
      if (blob && !this.#waiting.has(path)) this.#waiting.set(path, URL.createObjectURL(blob));
    }
    this.waitingCount = queue.count;
  }
}

export const userPhotos = new UserPhotos();
