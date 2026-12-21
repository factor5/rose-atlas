import type { TextKey } from './i18n';

export const TABS = ['discover', 'catalogue', 'garden', 'guides', 'profile'] as const;
export type Tab = (typeof TABS)[number];

export const DEFAULT_TAB: Tab = 'discover';

/** The tab a location hash such as `#/garden` points at; anything else opens the default tab. */
export function tabFromHash(hash: string): Tab {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0];
  return (TABS as readonly string[]).includes(name) ? (name as Tab) : DEFAULT_TAB;
}

export function hashForTab(tab: Tab): string {
  return `#/${tab}`;
}

export function tabLabel(tab: Tab): TextKey {
  return `tab.${tab}`;
}
