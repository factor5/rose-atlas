import { describe, expect, it } from 'vitest';
import { PhotoQueue, type PendingPhoto, type PendingStore, type Upload } from './photo-queue';

/** The device's store (IndexedDB in the app), kept in memory; it outlives a queue, as IndexedDB outlives the app. */
function memoryStore(): PendingStore {
  const photos = new Map<string, PendingPhoto>();
  return {
    all: async () => [...photos.values()],
    put: async (photo) => void photos.set(photo.path, photo),
    delete: async (path) => void photos.delete(path),
  };
}

/** Storage, as the queue sees it: takes a file, refuses one, or fails without network. */
function storage(answer: () => 'uploaded' | 'refused' | 'offline' = () => 'uploaded') {
  const uploaded: string[] = [];
  const upload: Upload = async (path) => {
    const result = answer();
    if (result === 'offline') throw new Error('storage/retry-limit-exceeded');
    if (result === 'uploaded') uploaded.push(path);
    return result;
  };
  return { uploaded, upload };
}

const photo = (name: string) => new Blob([name], { type: 'image/webp' });
const PATH = 'users/rose/photos/a.webp';

describe('the photo upload queue', () => {
  it('keeps a photo on the device while offline, also for the next start of the app', async () => {
    const store = memoryStore();
    const { uploaded, upload } = storage();
    const queue = new PhotoQueue(store, upload, () => false);
    await queue.add(PATH, photo('a'));
    expect(uploaded).toEqual([]);
    expect(queue.waiting(PATH)).toBe(true);

    const restarted = new PhotoQueue(store, upload, () => false);
    await restarted.load('users/rose/');
    expect(restarted.waiting(PATH)).toBe(true);
    expect(await restarted.blob(PATH)?.text()).toBe('a');
  });

  it('uploads waiting photos once online, and forgets them after', async () => {
    const store = memoryStore();
    const { uploaded, upload } = storage();
    let online = false;
    const queue = new PhotoQueue(store, upload, () => online);
    await queue.add(PATH, photo('a'));
    await queue.add('users/rose/photos/b.webp', photo('b'));

    online = true;
    await queue.flush();
    expect(uploaded).toEqual([PATH, 'users/rose/photos/b.webp']);
    expect(queue.waiting(PATH)).toBe(false);
    expect(await store.all()).toEqual([]);
  });

  it('uploads at once when online', async () => {
    const { uploaded, upload } = storage();
    const queue = new PhotoQueue(memoryStore(), upload, () => true);
    await queue.add(PATH, photo('a'));
    expect(uploaded).toEqual([PATH]);
    expect(queue.waiting(PATH)).toBe(false);
  });

  it('uploads a photo added while another is on its way', async () => {
    const { uploaded, upload } = storage();
    const queue = new PhotoQueue(memoryStore(), upload, () => true);
    await Promise.all([queue.add(PATH, photo('a')), queue.add('users/rose/photos/b.webp', photo('b'))]);
    expect(uploaded).toEqual([PATH, 'users/rose/photos/b.webp']);
    expect(queue.count).toBe(0);
  });

  it('keeps a photo whose upload failed for want of network, for the next try', async () => {
    let answer: 'uploaded' | 'offline' = 'offline';
    const { uploaded, upload } = storage(() => answer);
    const queue = new PhotoQueue(memoryStore(), upload, () => true);
    await queue.add(PATH, photo('a'));
    expect(queue.waiting(PATH)).toBe(true);

    answer = 'uploaded';
    await queue.flush();
    expect(uploaded).toEqual([PATH]);
    expect(queue.waiting(PATH)).toBe(false);
  });

  it('drops a photo Storage refuses, so it is not tried for ever', async () => {
    const store = memoryStore();
    const queue = new PhotoQueue(store, storage(() => 'refused').upload, () => true);
    await queue.add(PATH, photo('a'));
    expect(queue.waiting(PATH)).toBe(false);
    expect(await store.all()).toEqual([]);
  });

  it("loads only the signed-in account's photos", async () => {
    const store = memoryStore();
    await store.put({ path: PATH, blob: photo('a') });
    await store.put({ path: 'users/other/photos/b.webp', blob: photo('b') });
    const { uploaded, upload } = storage();
    const queue = new PhotoQueue(store, upload, () => true);
    await queue.load('users/rose/');
    expect(uploaded).toEqual([PATH]);
  });

  it('forgets a waiting photo that was deleted, and all of them on clear', async () => {
    const store = memoryStore();
    const { uploaded, upload } = storage();
    let online = false;
    const queue = new PhotoQueue(store, upload, () => online);
    await queue.add(PATH, photo('a'));
    await queue.add('users/rose/photos/b.webp', photo('b'));
    await queue.add('users/rose/photos/c.webp', photo('c'));
    await queue.drop(PATH);
    expect(queue.waiting(PATH)).toBe(false);
    expect(queue.count).toBe(2);

    await queue.clear();
    online = true;
    await queue.flush();
    expect(uploaded).toEqual([]);
    expect(await store.all()).toEqual([]);
  });

  it('tells when what is waiting changes', async () => {
    const seen: number[] = [];
    let online = false;
    const queue = new PhotoQueue(memoryStore(), storage().upload, () => online, () => seen.push(queue.count));
    await queue.add(PATH, photo('a'));
    online = true;
    await queue.flush();
    expect(seen).toEqual([1, 0]);
  });
});
