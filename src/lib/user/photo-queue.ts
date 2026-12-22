// Her photos waiting to be uploaded (docs/specs/notes.md, "On the device"): a photo she adds is kept on the
// device with its Storage path first, so one added without network survives closing the app, and is uploaded
// when the network is there: at once, when it returns, or on the next start while she is signed in. Plain
// logic; photos.svelte.ts gives it IndexedDB and Storage.

export interface PendingPhoto {
  /** Where the file goes in Storage: users/{uid}/photos/{id}.webp. */
  path: string;
  blob: Blob;
}

/** Where waiting photos are kept on the device (IndexedDB in the app). */
export interface PendingStore {
  all(): Promise<PendingPhoto[]>;
  put(photo: PendingPhoto): Promise<void>;
  delete(path: string): Promise<void>;
}

/**
 * Sends one file to Storage: 'uploaded', or 'refused' when Storage will never take it (its rules said no).
 * Throws when it could not be sent now, for want of network; the photo then waits for the next try.
 */
export type Upload = (path: string, blob: Blob) => Promise<'uploaded' | 'refused'>;

export class PhotoQueue {
  readonly #store: PendingStore;
  readonly #upload: Upload;
  readonly #online: () => boolean;
  readonly #onChange: () => void;
  readonly #waiting = new Map<string, Blob>();
  #flushing: Promise<void> | null = null;

  constructor(store: PendingStore, upload: Upload, online: () => boolean, onChange: () => void = () => {}) {
    this.#store = store;
    this.#upload = upload;
    this.#online = online;
    this.#onChange = onChange;
  }

  /** How many photos wait. */
  get count(): number {
    return this.#waiting.size;
  }

  waiting(path: string): boolean {
    return this.#waiting.has(path);
  }

  /** The paths of the waiting photos. */
  paths(): string[] {
    return [...this.#waiting.keys()];
  }

  /** The file of a waiting photo, to show from the device. */
  blob(path: string): Blob | undefined {
    return this.#waiting.get(path);
  }

  /** Takes up the photos kept on the device under `prefix` (the signed-in account's folder) and tries them. */
  async load(prefix: string): Promise<void> {
    for (const photo of await this.#store.all()) {
      if (photo.path.startsWith(prefix)) this.#waiting.set(photo.path, photo.blob);
    }
    this.#onChange();
    await this.flush();
  }

  /** Keeps a photo on the device and uploads it if it can. */
  async add(path: string, blob: Blob): Promise<void> {
    await this.#store.put({ path, blob });
    this.#waiting.set(path, blob);
    this.#onChange();
    await this.flush();
  }

  /** Uploads what waits, one at a time, if online; what fails waits for the next try. */
  flush(): Promise<void> {
    if (!this.#flushing) {
      this.#flushing = this.#send().finally(() => (this.#flushing = null));
    }
    return this.#flushing;
  }

  async #send(): Promise<void> {
    // Each waiting photo is tried once a run, also one added while the run goes on.
    const tried = new Set<string>();
    for (let next = this.#untried(tried); next && this.#online(); next = this.#untried(tried)) {
      const [path, blob] = next;
      tried.add(path);
      try {
        if ((await this.#upload(path, blob)) === 'refused') console.error('Розов атлас: Storage refused a photo', path);
      } catch {
        continue;
      }
      await this.drop(path);
    }
  }

  #untried(tried: ReadonlySet<string>): [string, Blob] | undefined {
    return [...this.#waiting].find(([path]) => !tried.has(path));
  }

  /** Forgets a waiting photo: uploaded, refused, or deleted before it went. */
  async drop(path: string): Promise<void> {
    await this.#store.delete(path);
    if (this.#waiting.delete(path)) this.#onChange();
  }

  /** Forgets every waiting photo of the account, on sign-out. */
  async clear(): Promise<void> {
    for (const path of [...this.#waiting.keys()]) await this.drop(path);
  }
}
