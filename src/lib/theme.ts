export const THEME_CHOICES = ['auto', 'light', 'dark'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];

const STORAGE_KEY = 'theme';
const BACKGROUND = { light: '#FBF7F4', dark: '#1A1517' } as const;

/** A stored value as a choice; anything unknown or missing means "follow the phone". */
export function parseThemeChoice(value: string | null | undefined): ThemeChoice {
  return value === 'light' || value === 'dark' ? value : 'auto';
}

export function loadThemeChoice(storage: Pick<Storage, 'getItem'> = localStorage): ThemeChoice {
  try {
    return parseThemeChoice(storage.getItem(STORAGE_KEY));
  } catch {
    return 'auto';
  }
}

/** Remembers the choice on this device and applies it to the page. */
export function saveThemeChoice(choice: ThemeChoice, storage: Pick<Storage, 'setItem' | 'removeItem'> = localStorage): void {
  try {
    if (choice === 'auto') storage.removeItem(STORAGE_KEY);
    else storage.setItem(STORAGE_KEY, choice);
  } catch {
    // Private mode or storage full: the choice still applies until the page reloads.
  }
  applyThemeChoice(choice);
}

/** Sets `data-theme` on <html> (none for auto, so CSS follows prefers-color-scheme) and the browser bar colour. */
export function applyThemeChoice(choice: ThemeChoice, doc: Document = document): void {
  const root = doc.documentElement;
  if (choice === 'auto') delete root.dataset.theme;
  else root.dataset.theme = choice;
  doc.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const scheme = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = BACKGROUND[choice === 'auto' ? scheme : choice];
  });
}
