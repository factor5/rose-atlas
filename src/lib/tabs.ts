import type { TextKey } from './i18n';

export const TABS = ['discover', 'catalogue', 'garden', 'guides', 'profile'] as const;
export type Tab = (typeof TABS)[number];

export const DEFAULT_TAB: Tab = 'discover';

/** Where a location hash points: a tab and the parts after it, as in `#/catalogue/peace`. */
export interface Route {
  tab: Tab;
  path: string[];
}

/** The route a location hash such as `#/catalogue/peace` points at; an unknown tab opens the default tab. */
export function routeFromHash(hash: string): Route {
  const [name, ...rest] = hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (!(TABS as readonly string[]).includes(name)) return { tab: DEFAULT_TAB, path: [] };
  return { tab: name as Tab, path: rest.filter(Boolean).map(decodeURIComponent) };
}

/** The tab a location hash such as `#/garden` points at; anything else opens the default tab. */
export function tabFromHash(hash: string): Tab {
  return routeFromHash(hash).tab;
}

export function hashForTab(tab: Tab): string {
  return `#/${tab}`;
}

/** The address of a rose's page in Каталог, or in Градина for a rose in her lists. */
export function hashForRose(roseId: string, tab: 'catalogue' | 'garden' = 'catalogue'): string {
  return `#/${tab}/${encodeURIComponent(roseId)}`;
}

/** The address of a guide in Съвети. */
export function hashForGuide(slug: string): string {
  return `#/guides/${encodeURIComponent(slug)}`;
}

export const CREDITS_HASH = '#/profile/credits';
/** „Място“ in Профил. */
export const PLACE_HASH = '#/profile/place';

export function tabLabel(tab: Tab): TextKey {
  return `tab.${tab}`;
}
