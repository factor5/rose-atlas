// What the catalogue remembers while the app is open, and forgets on a fresh start
// (docs/specs/catalogue-ui.md): the search, filters and sort, the grid's scroll position to return to,
// and whether the open rose page was reached from the grid (so its back link can go back in history).
import { noFilters, type CatalogueQuery } from './store.ts';

export const catalogueSession: { query: CatalogueQuery; scrollY: number; openedFromGrid: boolean } = {
  query: { text: '', sort: 'name', filters: noFilters() },
  scrollY: 0,
  openedFromGrid: false,
};
