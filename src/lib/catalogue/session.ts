// What the catalogue remembers while the app is open, and forgets on a fresh start
// (docs/specs/catalogue-ui.md): the grid's scroll position to return to, and whether the open
// rose page was reached from the grid (so its back link can go back in history).
export const catalogueSession = {
  scrollY: 0,
  openedFromGrid: false,
};
