# Spec: Catalogue UI

Status: agreed, 2026-12-22; filter details added 2026-12-22. Roadmap item: **Roadmap for Claude Code → 3. Catalogue UI**.

## Why

Milestone 2 built `catalogue.json` with 50 roses, their photos and credits, but nothing shows them yet. This milestone makes the Каталог tab useful: browse the roses, open one, search, filter and sort, and see who took each photo. The plan's "Features → Catalogue", "Search and filters", "UI design" and "Key screens" sections describe the screens; this spec adds what the author decided on top of them.

## Decisions from the author's Q&A

- **Three pull requests** (see below).
- **Heart and "+" buttons** (Favourites, Wish list, My roses) are shown on cards and on the detail page, but disabled until milestone 4 brings sign-in and lists. A disabled button does nothing when tapped; its accessible label says that lists come with sign-in.
- **"In my lists" filter**: shown in the filter sheet, disabled, like the buttons.
- **Sort by popularity** is dropped for version 1: sort by name, year and fragrance only.
- **No separate mock-up**: the real screens are built and the author tries each PR on the phone.
- **Search, filters, sort and scroll position stay** when she opens a rose and comes back, for as long as the app is open; a fresh start of the app shows the full catalogue, sorted by name.
- **Draft texts get no mark** in the app; the data build keeps reporting how many are left to proofread.

## Screens

### Каталог (card grid)

- A sticky search field on top, then a horizontal chip row (Филтри, Цвят, Клас, Аромат) and the result count, then the grid: 2 columns on a phone, 3 to 5 on wider screens.
- Each card: the first photo (4:5 portrait, cropped, lazy-loaded thumbnail about 400 px wide), the name in the registered form, the class name in Bulgarian, a dot per colour, a fragrance icon when the fragrance is 2 or more, and the disabled heart and "+" buttons.
- Tapping a card opens the rose's detail page. A floating "back to top" button appears after scrolling down.
- No results: an empty state with a sentence and a button that clears the search and filters.

### Rose detail (`#/catalogue/<rose-id>`)

- Its own address, so Back returns to the grid and a link to a rose works. An unknown id shows a short "not found" message with a link back to the catalogue.
- An edge-to-edge photo gallery that swipes sideways, with dots for the photo count; tapping a photo opens it full screen, where it can be zoomed with two fingers and swiped, and closed.
- Name in serif, the registration name and synonyms under it; a row of quick-fact chips (class, height, fragrance, repeat flowering); an action bar with the disabled heart, Wish list and My roses buttons.
- Collapsible sections: Описание (description, colour description), Характеристики (group, breeder, year, country, colours, bloom form, petal count, bloom size, fragrance and notes, height, width, habit, repeat flowering, hardiness zone, disease resistance, shade tolerance, parentage), Грижи (care notes), Награди (awards with year; hidden when there are none), Връзки (HelpMeFind, ARS, breeder, Wikipedia, Wikidata; each opens in a new tab), Снимки (each photo's author, licence with its link, and source link).
- A fact the rose has no data for is left out, not shown as empty.

### Search

- Instant search, as she types, over the name, registration name, synonyms, Bulgarian spellings (`bgNames`), breeder and description, with MiniSearch (prefix and light fuzzy matching).
- Accent- and case-insensitive in Latin and Cyrillic: "пиер дьо ронсар" finds 'Pierre de Ronsard', "zephirine" finds 'Zéphirine Drouhin', "шипка" finds Rosa canina, "Gloria Dei" finds 'Peace'.
- The index is built in the browser when the catalogue loads.

### Filter sheet and sort

- "Филтри" opens a bottom sheet with grouped chips: клас, цвят (colour swatches), аромат, височина (range), цъфтеж (once, repeat, continuous), форма на растеж (bush, climber, rambler, ground cover, patio), сянка (tolerates shade), устойчивост на болести, награди, селекционер, година (range), and the disabled "в моите списъци".
- Within one group a rose matches any chosen value; across groups it must match all. The button at the bottom shows the live count ("Покажи 12 рози") and closes the sheet.
- Active filters stay visible above the grid as removable chips, with "Изчисти всички".
- Agreed with the author on 2026-12-22, before PR 3:
  - **Height and year** are two-handle sliders (height in cm, year). A rose matches the height when its own height range overlaps the chosen one. Roses without a year are left out only while the year range is narrowed from its full width.
  - **Disease resistance** is one "at least" choice: поне 3, поне 4, 5 от 5. Choosing one leaves out roses with a lower score and roses without a score.
  - **Awards and breeders**: a chip per award and a chip per breeder; breeders with the most roses first, then by name.
  - **The Цвят, Клас and Аромат chips** above the grid open the same sheet, scrolled to that group; when the group has choices, the chip shows how many ("Цвят: 2").
- Sort (in the sheet): по име (default, Bulgarian collation of the Latin names), по година (oldest first), по аромат (strongest first). Roses without a year go last.

### Credits (`#/profile/credits`)

- Профил gets a "Снимки и права" row that opens a screen listing every catalogue photo, grouped by rose: a small thumbnail, author, licence (linked), and source link; and the CC BY 4.0 notice for the catalogue texts.

## Data

- Reads `public/data/catalogue.json` (milestone 2) through a **catalogue store** in `src/lib/catalogue/`: loads the file once (the data build has already checked it), builds the search index, and exposes search, filter, sort and lookups (class, breeder, award, colour, images by rose). Screens never parse the JSON themselves.
- Nothing is stored: no Firestore, no Storage, nothing on the device except the existing theme choice. The search, filters, sort and scroll position live in memory while the app is open.
- New dependency: `minisearch`.

## Offline

- `catalogue.json` is already precached. Commons thumbnails and full-size photos are cached on first view (cache-first, with an upper limit near the plan's 300 MB), so roses she has looked at show their photos offline. A photo not yet cached shows a calm placeholder in the photo's place, not a broken image.

## Texts (Bulgarian)

All new texts go into `src/bg.json`. Value labels the screens need, to be proofread by the author with the first PR:

| Field | Values |
|---|---|
| Group | Дива роза, Стара градинска роза, Модерна роза |
| Fragrance (0–4) | без аромат, лек, умерен, силен, много силен |
| Repeat flowering | еднократен цъфтеж, повтарящ се цъфтеж, непрекъснат цъфтеж |
| Habit | храст, катерлива, рамблер, почвопокривна, ниска (за саксия) |
| Bloom form | единичен, полуизпълнен, изпълнен, силно изпълнен |
| Shade | понася полусянка / нужда от слънце |
| Action bar | Искам я (Wish list), Имам я (My roses) |

Numbers and ranges are formatted with `Intl` for `bg-BG` ("120–150 см").

## Tests

- Vitest: the catalogue store (loading, lookups), search (Latin and Cyrillic, accents, synonyms, Bulgarian spellings), each filter, combined filters, sort, and the count.
- Playwright BDD, in Bulgarian, on phone and desktop:
  - PR 1: the grid shows the roses; opening a rose shows its facts, gallery and credits; Back returns to the same scroll spot; an unknown rose; the credits screen; disabled list buttons; both themes.
  - PR 2: search by Latin name, Cyrillic spelling, synonym and breeder; no results and clearing; sort orders; search kept after opening a rose and coming back.
  - PR 3: each filter, combined filters, the live count, removing an active chip, "Изчисти всички", and the disabled "в моите списъци".
- Tests use the real `catalogue.json` built by `build:data`; photos from Commons are answered with a local placeholder image in tests, so they never need the network.

## Pull requests

1. Catalogue store, card grid, rose detail page with gallery and full-screen zoom, credits screen, image caching.
2. Search (MiniSearch, Latin and Cyrillic) and sort, with state kept while the app is open.
3. Filter sheet with chips, active filter chips, the live count; mark milestone 3 done in the roadmap and update the README.

## Out of scope

Working heart and "+" buttons, the "in my lists" filter, and custom roses (milestone 4); links from rose pages to guides (milestone 6); the shared-element card-to-photo transition and the heart animation (milestone 7); sort by popularity.
