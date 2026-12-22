// What the catalogue remembers while the app is open, and forgets on a fresh start
// (docs/specs/catalogue-ui.md): the search and sort, the grid's scroll position to return to, and
// whether the open rose page was reached from the grid (so its back link can go back in history).
import type { SortKey } from './store.ts';

export const catalogueSession: { text: string; sort: SortKey; scrollY: number; openedFromGrid: boolean } = {
  text: '',
  sort: 'name',
  scrollY: 0,
  openedFromGrid: false,
};
