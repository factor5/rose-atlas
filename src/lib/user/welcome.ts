// The welcome screen shows on a device until she signs in there or chooses "По-късно"
// (docs/specs/accounts-and-lists.md). Remembered on the device, like the theme.
export const STORAGE_KEY = 'welcome';

export function loadWelcomeDone(storage: Pick<Storage, 'getItem'> = localStorage): boolean {
  try {
    return storage.getItem(STORAGE_KEY) === 'done';
  } catch {
    return false;
  }
}

export function saveWelcomeDone(storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, 'done');
  } catch {
    // Private mode or storage full: the welcome screen shows again on the next start.
  }
}
