# Rose flower info and picture sources

> Copied from the Claude Doc [Rose flower info and picture sources](https://claude.ai/artifact/LeoqY8JW7hR4iW51oAdewj) on 2026-12-21. Edit this file from now on, or copy changes over from the doc.

## App plan: Розов атлас

Розов атлас ("Rose Atlas", also "pink satin") is a beautiful, installable web app (PWA) for one rose lover: browse a catalogue of rose varieties, learn how to plan and grow them, and keep personal lists of favourites, roses she owns and roses she wants, with notes. Part 1 of this doc is the app plan; Part 2, from “Overview” on, lists the data and picture sources.

| Item | Decision |
|---|---|
| Users | One user (my wife) with her own Google account; no shared editing, no public sign-up |
| Platform | Mobile-first web app, installed on Android from Chrome (“Add to Home screen”); also works on desktop |
| Language | Bulgarian only: every screen, guide, description and care text is in Bulgarian, with no language switch; rose names stay in their registered form (Latin script), with a Bulgarian transliteration as a search synonym |
| Hosting | GitHub Pages, static files only |
| Backend | Firebase: Google sign-in plus Firestore for personal lists and notes, synced across devices |
| Catalogue data | Static JSON in the repo, built from open sources (Part 2), bundled with the app and cached offline |
| Images | Openly licensed images (Wikimedia Commons, iNaturalist CC licences) with author and licence shown; her own photos uploaded to Firebase Storage |
| Offline | Catalogue, guides and her lists usable without network |

Version 1 scope: catalogue with search and filters, rose detail page, growing guides, three personal lists (Favourites, My roses, Wish list), notes on My roses, everything in Bulgarian, light and dark themes, care calendar and weather tips for Ruse, Bulgaria (cold winters, hot and dry summers on the Danube plain), install on Android.

## Features for version 1

### Catalogue

- Grid of rose cards: photo, name, class, colour dot, fragrance icon, heart and “+” buttons.
- Rose detail page: photo gallery with swipe and full-screen zoom; name, registration code and synonyms; class, breeder, year, country; colour, bloom form, petal count, bloom size; fragrance strength and notes; height and width; repeat flowering; hardiness zone; disease resistance; shade tolerance; awards (ADR, RHS AGM, Hall of Fame); short description; care summary; links to HelpMeFind, ARS and the breeder page; image credits.
- Species roses and old garden roses in the same catalogue, marked by group (Species, Old Garden, Modern).

### Search and filters

- Instant text search over names, synonyms, breeder and description, accent- and case-insensitive, in Latin and Cyrillic, so typing "Пиер дьо Ронсар" finds ‘Pierre de Ronsard’.
- Filters as chips in a bottom sheet: class, colour, fragrance, height range, repeat flowering, growth habit (bush, climber, rambler, ground cover, patio), sun or shade, disease resistance, awards, breeder, year range, “in my lists”.
- Sort by name, year, fragrance, popularity.
- Active filters stay visible as removable chips; the result count updates live.

### Growing guides

Short illustrated articles in Bulgarian, each a few screens long:

1. Choosing a rose for your spot (sun, space, use)
2. Planning a rose bed: spacing, companions, colour combinations
3. Buying: bare-root, container, grafted or own-root
4. Planting step by step
5. Watering: how much, how often, by season
6. Feeding and soil
7. Pruning by rose type
8. Pests and diseases: black spot, mildew, aphids, with photos
9. Winter protection
10. Propagation from cuttings
11. Cut roses for the vase
12. Rose calendar: a month-by-month task list timed for Ruse (for example pruning when forsythia blooms, usually late March; winter protection from late November)

Each rose detail page links to the guides that apply to its class.

### Personal lists

| List | Purpose | Extra fields |
|---|---|---|
| Favourites | Roses she likes | None |
| Wish list | Roses she wants to buy | Priority, where to buy, price, notes |
| My roses | Roses she grows | Planting date, location in garden, source, own photos, notes journal |

- One tap adds or removes from Favourites; a “+” menu moves a rose between Wish list and My roses (“Bought it” moves it with today’s date).
- Each list has its own search, sort and filter.
- A rose not in the catalogue can be added by hand to any list.

### Notes on My roses

- A dated journal per rose: text, optional photos, and a type tag (planted, pruned, fed, sprayed, first bloom, problem, other).
- A timeline view of all notes across her roses.
- Notes sync between devices and work offline, uploading when back online.

### General

- Light and dark themes, following the phone setting by default.
- Install prompt and offline support.
- Export and import of all personal data as a JSON file, as a backup.

## More ideas for later versions

Each row is a candidate feature after version 1; effort is a rough guess (S under a day, M a few days, L a week or more).

| Idea | What it does | Effort |
|---|---|---|
| Garden map | Draw beds on a simple grid and place her roses in them; tap a spot to open the rose and its notes | L |
| Care reminders | Seasonal reminders (prune in March, feed in April and June, spray against black spot) plus per-rose reminders; Android push via Firebase Cloud Messaging | M |
| Weather-aware watering tip | Uses a free forecast API (such as Open-Meteo) for Ruse and suggests whether to water today | M |
| Rose of the day | A random catalogue rose on the home screen, with a short story | S |
| Bloom diary | Log first bloom per rose each year; compare years | S |
| Photo timeline | Her own photos per rose in a swipeable timeline, season after season | M |
| Rose identification helper | Guided questions (colour, petals, scent, habit) that narrow the catalogue; later, photo identification of species via the Pl@ntNet API | M to L |
| Colour palette planner | Pick roses and see their colours side by side to plan a bed | S |
| Companion plants | Suggestions such as lavender, catmint, salvia, clematis, with notes | S |
| Shopping helper | Links per rose to Bulgarian and EU nurseries that sell it; price notes on the wish list | M |
| Sharing | Share a rose card or her wish list as an image or link (gift ideas for family) | S |
| Rose stories | History and trivia: Redouté plates, the Kazanlak oil rose, famous breeders, named roses | S per story |
| Gardens to visit | Map of rose gardens (Kazanlak, Sangerhausen, Bagatelle, Vienna Volksgarten) with best visiting months | M |
| Problem doctor | Pick a symptom (yellow leaves, black spots, holes) and get likely causes and fixes | M |
| Statistics | Counts by colour, class and breeder in her collection; bloom calendar chart | S |
| Quiz | “Guess the rose” from a photo, using catalogue images | S |
| Home screen widget | Shows the rose of the day or next care task (later, if the app is wrapped as a native shell) | L |

## UI design

The look is a quiet botanical journal: large photos, soft colours, generous white space, elegant serif headings. The photos carry the colour; the interface stays calm around them.

### Visual style

| Token | Light theme | Dark theme | Use |
|---|---|---|---|
| Background | #FBF7F4 (warm paper) | #1A1517 (deep plum-black) | Page |
| Surface | #FFFFFF | #251E21 | Cards, sheets |
| Primary | #B23A5B (rose red) | #E0849C (soft rose) | Buttons, active tab, hearts |
| Secondary | #55734F (leaf green; #5E7D5A until 2026-12-24, darkened for 4.5:1 contrast on the page, [polish](specs/polish.md)) | #9DBB95 | Care and guide accents, success |
| Accent | #D9A441 (stamen gold) | #E8C06A | Awards, wish-list star |
| Text | #2B2326 | #F2E9EC | Body |
| Muted text | #7A6A70 | #A8979D | Labels, captions |

- Typography: Cormorant Garamond for headings (Light for large titles, Regular or Medium for smaller ones); Inter for body text, labels and lists; Great Vibes only for the app's name (header and splash screen). All three support Cyrillic, are under the SIL Open Font License and are bundled with the app so they work offline.
- Shapes: 16 px card corners, 24 px for bottom sheets, pill-shaped chips; soft shadows in light theme, none in dark.
- Imagery: 4:5 portrait photos in cards; a thin hand-drawn rose line illustration for empty states and the splash screen.
- Motion: shared-element transition from card to detail photo; subtle heart “bloom” animation when favouriting; respects reduced-motion settings.
- Accessibility: contrast at least 4.5:1 for text, 48 px touch targets, labels on all icons.

### Navigation

A bottom tab bar with five tabs:

1. **Discover**: home with rose of the day, seasonal tip from the calendar, “new in catalogue”, shortcuts to guides.
2. **Catalogue**: search bar on top, filter chips, card grid (2 columns on phone, 3 to 5 on desktop).
3. **My garden**: segmented control for My roses, Wish list, Favourites; notes timeline.
4. **Guides**: growing guide articles and the month-by-month calendar.
5. **Profile**: sign-in, theme, export and import, about and image credits.

### Key screens

| Screen | Layout |
|---|---|
| Discover | Full-width hero card for rose of the day; horizontal carousels below; seasonal tip card in green |
| Catalogue | Sticky search field; horizontal chip row (Filters, Colour, Class, Fragrance); masonry or 2-column grid of cards; floating “back to top” |
| Filter sheet | Bottom sheet with grouped chips, colour swatches, height range slider, “Show 124 roses” button |
| Rose detail | Edge-to-edge photo gallery; name in serif; row of quick facts as icon chips (class, height, fragrance, repeat); action bar with heart, wish list, “I have it”; collapsible sections: Description, Characteristics, Care, Awards, Links, Credits |
| My rose detail | Same as detail plus a “My plant” card (location, planted date, source) and the notes journal with a “+ note” button |
| Note editor | Full-screen sheet: date, type chips, text, add photo from camera or gallery |
| Guide article | Reading view, large serif title, illustrations, step lists, links to related roses |
| Empty states | Line illustration plus one sentence and a button, e.g. “No favourites yet. Browse the catalogue” |

### Design deliverables

Before coding, make a clickable mock-up of Discover, Catalogue, Filter sheet, Rose detail and My garden in both themes, then build a small component library (card, chip, sheet, tab bar, fact chip, note item) from it.

## Architecture

A static single-page app on GitHub Pages reads the catalogue from bundled JSON and stores personal data in Firebase. This is the same proven setup as the sci-fi awards app (GitHub Pages, Google sign-in, Firestore, BDD tests in CI), so its patterns can be reused.

### Stack

| Layer | Choice | Why |
|---|---|---|
| Build | Vite + TypeScript | Fast, simple static output |
| UI framework | Svelte 5 (chosen) | Small bundle, smooth animations, little boilerplate |
| Routing | Hash or path router with GitHub Pages 404 fallback | Works on static hosting |
| Styling | CSS custom properties for design tokens, plus scoped component CSS | Easy light/dark switch |
| PWA | vite-plugin-pwa (Workbox): manifest, icons, service worker | Install on Android, offline |
| Search | MiniSearch, client-side index built at load | Instant fuzzy search, no server |
| i18n | One Bulgarian strings file (bg.json); no language switch | All UI text in one place for proofreading; dates and numbers formatted with Intl for bg-BG |
| Auth | Firebase Authentication, Google sign-in | One tap on Android |
| Personal data | Cloud Firestore with offline persistence | Syncs lists and notes between phone and desktop |
| Own photos | Firebase Storage, resized in the browser before upload (max 1600 px, WebP) | Keeps storage small |
| Catalogue images | Wikimedia Commons thumbnails by URL (no rehosting), cached by the service worker | Licence-friendly, low storage |
| Tests | Playwright with BDD-style feature files; Vitest for logic | Same approach as the sci-fi app |
| CI/CD | GitHub Actions: lint, test, build, deploy to Pages on merge to main; protected main, branch plus pull request | Safe changes from the phone |

### How the parts fit

1. **Static app (GitHub Pages)** serves HTML, JS, CSS, icons, guide articles and `catalogue.json`.
2. **Service worker** precaches the app shell, catalogue and guides; caches catalogue images on first view (cache-first, limited to about 300 MB).
3. **Catalogue store** loads `catalogue.json`, builds the MiniSearch index and exposes filter and sort functions.
4. **User store** wraps Firestore: lists, list entries, notes, settings; works offline and syncs later.
5. **Data pipeline (Node scripts in the repo)** fetches open data from Wikidata, Commons and iNaturalist, merges hand-curated YAML, validates it and writes `catalogue.json` plus image credit records.

### Firestore structure and security

- `users/{uid}/lists/{listId}/entries/{roseId}`: list entries with extra fields.
- `users/{uid}/notes/{noteId}`: notes with `roseId`, date, type, text, photo paths.
- `users/{uid}/customRoses/{id}`: roses she added by hand.
- `users/{uid}/settings/main`: her place and calendar shift (Ruse by default; see [guides-and-calendar](specs/guides-and-calendar.md)); the theme stays on the device.
- Security rules: a user may read and write only under their own `uid`; an allow-list holding only her Google account. Storage rules follow the same path.

### Performance targets

- First load under 2.5 s on a mid-range Android phone over 4G; repeat loads instant from cache.
- Catalogue JSON under 1 MB gzipped for about 1,000 roses; images lazy-loaded at card size (about 400 px wide).
- Lighthouse scores of 90 or more for accessibility and best practices, and 75 or more for performance (lowered from 90 on 2026-12-24, [polish](specs/polish.md); newer Lighthouse has no PWA score).

## Data model

Catalogue entities live in the repo as JSON; personal entities live in Firestore and reference catalogue roses by `roseId`.

All text shown in the app is Bulgarian. Fields marked {bg, en} keep the English source next to the Bulgarian translation only inside the data pipeline, for checking; the build ships only the bg values, and fails if any is missing.

### Catalogue (static)

| Entity | Key fields |
|---|---|
| Rose | `id` (slug), `name`, `registrationName`, `synonyms[]`, `group` (species, old garden, modern), `classId`, `breederId`, `year`, `country`, `colors[]` (from a fixed palette), `colorDescription`, `bloomForm`, `petalCount`, `bloomSizeCm`, `fragrance` (0 to 4), `fragranceNotes`, `heightCm` [min, max], `widthCm` [min, max], `habit`, `repeatFlowering` (once, repeat, continuous), `hardinessZone`, `shadeTolerant`, `diseaseResistance` (1 to 5), `awards[]`, `description` {bg, en}, `careNotes` {bg, en}, `imageIds[]`, `links` {helpmefind, ars, breeder, wikipedia, wikidata}, `parentage`, `updatedAt` |
| RoseClass | `id`, `name` {bg, en}, `code` (HT, F, S, Cl, R, Min, Gal, Dam...), `description`, `guideIds[]` |
| Breeder | `id`, `name`, `country`, `website` |
| Award | `id`, `name`, `issuer` (ADR, RHS, WFRS), `year` |
| Image | `id`, `url`, `thumbUrl`, `width`, `height`, `author`, `license`, `sourceUrl`, `roseId` |
| Guide | `id`, `title` {bg, en}, `slug`, `markdown` {bg, en}, `appliesToClasses[]`, `months[]` |
| CalendarTask | `month`, `task` {bg, en}, `guideId`, `appliesToClasses[]` |

### Personal (Firestore)

| Entity | Key fields |
|---|---|
| ListEntry | `roseId` or `customRoseId`, `list` (favourites, wish, mine), `addedAt`, wish fields: `priority`, `shop`, `price`; mine fields: `plantedAt`, `location`, `source`, `photoPaths[]` |
| Note | `id`, `roseId`, `date`, `type` (planted, pruned, fed, sprayed, bloom, problem, other), `text`, `photoPaths[]`, `createdAt`, `updatedAt` |
| CustomRose | `id`, `name`, `classId`, `colors[]`, `description`, `photoPaths[]` |
| Settings | `place`, `calendarShift` (see [guides-and-calendar](specs/guides-and-calendar.md)); language fixed to Bulgarian; the theme is kept on the device |

A rose may sit in Favourites and in one of Wish list or My roses at the same time; Wish list and My roses exclude each other.

## Repository layout and data pipeline

One repository (`rose-atlas`) holds the data, the pipeline scripts and the app.

### Pipeline steps

1. `fetch-wikidata`: list Rosa species and cultivars with Bulgarian and English labels, Commons category, GBIF and iNaturalist ids.
2. `fetch-images`: for each rose, take up to 6 images from its Commons category (and iNaturalist for species), keep only CC0, CC BY, CC BY-SA or public domain, record author and licence.
3. Hand-curate and translate: write each description and care note in Bulgarian (draft with Claude from the English sources, then proofread; use Bulgarian rose terms, e.g. чайно-хибридна, флорибунда, вистраща роза), and add class, breeder, fragrance, height and other facts in `data/curated/*.yaml`, checking HelpMeFind or the breeder page by hand; keep source links.
4. `build-catalogue`: merge everything, validate against the schema, fail the build on missing licence data or missing Bulgarian text, write the JSON.
5. Start with 100 to 200 well-documented roses (popular modern varieties, David Austin English roses, ADR winners, classic old roses, the Kazanlak rose, main species) and grow from there.

Licences: code under MIT; catalogue text written by us under CC BY; each image keeps its own licence, listed in the app’s credits screen and in `DATA-LICENSES.md`.

## Roadmap for Claude Code

Build in seven milestones, each ending in a working, deployed app and passing tests. Each milestone can become one or more pull requests.

1. **Foundation** (built 2026-12-21)
   - Create the repo, Vite + Svelte + TypeScript app, design tokens for both themes, fonts, bottom tab bar with empty screens.
   - PWA manifest, icons, service worker; deploy to GitHub Pages; CI with lint, unit tests and Playwright smoke test; protected main.
   - Done when: the empty app installs on Android and works offline.
2. **Catalogue data** (built 2026-12-21; spec: [catalogue-data](specs/catalogue-data.md))
   - Schema (zod), pipeline scripts, first 50 curated roses with licensed images and credits.
   - Done when: `npm run build:data` produces a valid `catalogue.json` and fails on missing licences.
3. **Catalogue UI** (built 2026-12-22; spec: [catalogue-ui](specs/catalogue-ui.md))
   - Card grid, rose detail page with gallery, search (MiniSearch, Latin and Cyrillic), filter sheet, sort, credits screen.
   - Done when: BDD scenarios for search, each filter and detail page pass.
4. **Accounts and lists** (built 2026-12-22; spec: [accounts-and-lists](specs/accounts-and-lists.md))
   - Firebase project, Google sign-in, Firestore with offline persistence and security rules.
   - Favourites, Wish list, My roses with their extra fields; “Bought it” flow; custom roses.
   - Done when: lists sync between two devices and work offline.
5. **Notes** (built 2026-12-22; spec: [notes](specs/notes.md); part 1 of 4, text notes and Дневник, built 2026-12-22; part 2, Storage and note photos with offline upload, built 2026-12-22; part 3, the „Мои снимки“ gallery and her photo on cards, built 2026-12-22; part 4, backup export and restore in Профил, built 2026-12-22)
   - Notes journal per rose, note editor with photo upload to Storage, timeline across roses, export and import JSON.
6. **Guides and calendar** (built 2026-12-23, except the eight guides' photos; spec: [guides-and-calendar](specs/guides-and-calendar.md); part 1 of 4, the guide format and its build checks, Съвети and the guide article, rose cards and guide links on rose pages, credits, and three guides (planting, pruning, pests and diseases), built 2026-12-23; part 2, the other eight article guides (choosing, planning, buying, watering, feeding, winter, cuttings, cut roses), their text without photos yet, and six guides on every rose page, built 2026-12-23; part 3, the calendar with its guide and the shift for her place, „Място“ in Профил (settings, rules, backup), "Този месец" on rose pages, and Открий with the rose of the day, the seasonal tip, "Ново в каталога" and the guides, built 2026-12-23; part 4, the watering tip on Открий from the Open-Meteo forecast for her place, with the kept forecast offline, built 2026-12-23)
   - Twelve guide articles in Bulgarian, month-by-month calendar for Ruse, weather-based watering tip for Ruse, Discover home with rose of the day and seasonal tip; links from rose pages to guides.
7. **Polish and grow** (part 1, polish: [spec](specs/polish.md), in five PRs; PR 1, the test packages, built 2026-12-24; PR 2, the axe check on every screen and the accessibility fixes, built 2026-12-24; PR 3, the animations and the empty and failed screens' buttons, built 2026-12-24; PR 4, the Lighthouse workflow (Accessibility and Best practices 90, Performance 75) and Firebase loading after the first screen, built 2026-12-24; PR 5, the follow-up to PR 3 (the fade in place of the photo's move from a card with her own photo and after a swipe in the gallery, and „Опитай пак“ in Градина), built 2026-12-24; part 1 done; rose page and her own roses' photos: [spec](specs/rose-page-and-own-photos.md), in three PRs; PR 1, the rose page's order, the list's summary card with its edit sheet, one kind of line between sections and „50 рози“ on its own line, built 2026-12-25; PR 2, her own roses' photos in „Добави роза“ and „Редактирай“, at the top of their page and in „Мои снимки“ in any list, and the × on thumbnails, built 2026-12-25; PR 3, the main photo: the star in the sheet and in the full-screen view, `main` in Firestore, the rules and the backup, and the main photo on cards in Градина and at the top of her own rose's page, built 2026-12-25; done)
   - Animations, empty states, accessibility pass, the Lighthouse check; expand catalogue to 200 roses; pick the first ideas from “More ideas” (suggested: care reminders, bloom diary, garden map).

Decisions:

- Framework: Svelte 5.
- App name: Розов атлас (decided 2026-12-21); the repository stays `rose-atlas`.
- Fonts: Cormorant Garamond for headings, Inter for body text, Great Vibes for the app's name (decided 2026-12-21, from a sample page of open-source Cyrillic fonts).
- Tab names: Открий (Discover), Каталог (Catalogue), Градина (My garden), Съвети (Guides), Профил (Profile).
- Theme: follows the phone's light or dark setting by default; Профил has a switch Автоматично, Светла, Тъмна, remembered on the device.
- Accounts: she uses her own account only; no shared editing.
- Language: Bulgarian only, all content translated. Location: Ruse, Bulgaria, by default for weather and calendar timing; she can choose another place in Профил (decided 2026-12-23, [guides-and-calendar](specs/guides-and-calendar.md)).

## Overview

This is a catalogue of public websites with rose information and rose pictures, collected as starting material for the rose-atlas data and app repository. Each entry says what the site holds and how useful it is as a data or image source.

The best text data comes from HelpMeFind Roses and the ARS Modern Roses database. The best freely reusable pictures come from Wikimedia Commons, iNaturalist and GBIF, which publish licence information per image. Most other sites are readable but their photos are copyrighted, so link to them rather than copying.

## Rose databases and registries

These are the core sources for cultivar data: names, class, breeder, year, colour, parentage and photos.

| Site | What it holds | Pictures | Use for the app |
|---|---|---|---|
| [HelpMeFind Roses](https://www.helpmefind.com/rose/) | Over 28,000 heritage and modern roses, plus nurseries, public gardens, breeders, books and societies; member ratings and comments | Over 42,000 member photos, each owned by its uploader | Richest single reference; cultivar pages, parentage, synonyms. No public API; premium membership unlocks more data |
| [ARS Modern Roses](https://rose.org/modernroses) | The official international registry: more than 37,000 registered roses with registration name, code name, class, colour, breeder | Few | Authoritative names and classes. The American Rose Society is the International Cultivar Registration Authority for roses |
| [Europa-Rosarium Sangerhausen rose database](https://europa-rosarium.de/en/our-rosarium/rose-collection/the-sangerhausen-rose-database) | Free database of the world’s largest rose collection (about 8,600 species and varieties); search and filters, bed locations | Yes, own photos | Historical and wild roses; German Gene Bank for Roses data |
| [Genesys PGR, Rosa](https://www.genesys-pgr.org/t/Rosa) | Gene-bank accession records, including about 4,264 Sangerhausen accessions | No | Open data export; species and cultivar accession lists |
| [USDA GRIN, genus Rosa](https://npgsweb.ars-grin.gov/gringlobal/taxon/taxonomygenus?id=10544) | US National Plant Germplasm System taxonomy and about 1,679 rose accessions | Some | Species names, synonyms, germplasm |
| [Heritage Rose Foundation resources](https://www.heritagerosefoundation.org/resources) | Free Excel downloads indexing historical rose articles and rose illustrations | Index only | Bibliography and historical illustration lookup |
| [WUR FLORES image database](https://wur.nl/en/show/flores-image-database-1.htm) | Research image database for finding similar rose varieties | Yes (research) | Background for image-similarity features |

## Rose societies, trials and awards

Societies and trial programmes are the source for awards, ratings and recommended-variety lists, which make good filters in the app.

| Site | What it holds | Pictures | Use for the app |
|---|---|---|---|
| [American Rose Society](https://rose.org/) | US national society, founded 1892; registrar of rose names; ratings handbook, forum, care articles | Some, copyrighted | Ratings, class definitions, award history |
| [World Federation of Rose Societies](https://www.worldrose.org/) | Umbrella body for national rose societies, founded 1968; Rose Hall of Fame, Old Rose Hall of Fame, Award of Garden Excellence, member society directory | Some | Hall of Fame lists; links to every national society ([members page](https://www.worldrose.org/?p=14)) |
| [RHS roses and Find a Plant](https://www.rhs.org.uk/plants/roses) | UK Royal Horticultural Society genus guide, growing guides, Find a Plant database (over 300,000 plants), 234 roses with the Award of Garden Merit | Yes, plant photos, copyrighted | Care data, height and width, AGM flag |
| [ADR rose trial](https://www.adr-rose.de/) | German General Rose Novelty Trial: varieties tested 3 to 4 years at 11 sites without spraying; over 2,000 tested, about 190 on the current ADR list ([Bundessortenamt](https://www.bundessortenamt.de/bsa/en/press-and-public-relations/further-information/general-test-for-new-roses-adr)) | Few | Disease-resistance and hardiness flag |
| [Wikipedia: ADR rose list](https://en.wikipedia.org/wiki/ADR_rose) | Table of ADR winners with breeder, year, group and image | Yes, Commons images | Easy seed list with open images |
| [Heritage Rose Foundation](https://www.heritagerosefoundation.org/) | US foundation for old and heritage roses; supports HelpMeFind data | Some | Old garden rose context |
| National societies | Examples: Gesellschaft Deutscher Rosenfreunde (Germany), National Rose Society of Australia, Canadian Rose Society, Rosa Belgica, Danish and Swedish rose societies | Varies | Local varieties, regional awards and gardens |

For Bulgaria, the [Rose Museum in Kazanlak](https://tourism.government.bg/bg/tourist-destinations/2800/5738) and the Institute of Roses, Essential and Medical Cultures cover the oil-bearing Kazanlak rose, a descendant of Rosa damascena.

## Botanical and taxonomic references

These cover the wild species of genus Rosa (about 150 to 200 accepted species, depending on the authority) rather than garden cultivars. Most are open data with APIs.

| Site | What it holds | Pictures | Use for the app |
|---|---|---|---|
| [Plants of the World Online (Kew)](https://powo.science.kew.org/) | Accepted names, synonyms, native distribution for every Rosa species; data CC BY 3.0 | Kew photos and herbarium scans, licence per image | Canonical species names and ranges |
| [World Flora Online, Rosa](https://wfoplantlist.org/taxon/wfo-4000033476-2024-12) | Global plant checklist with stable WFO ids for every Rosa name | No | Stable identifiers, synonym resolution |
| [GBIF, genus Rosa](https://gbif.org/species/8395064) | Backbone taxonomy plus millions of occurrence records worldwide; open API | Yes, via occurrence media (often from iNaturalist) | Species list, maps, images through the API |
| [Trees and Shrubs Online: Rosa](https://www.treesandshrubsonline.org/articles/rosa/) | Long expert article on the genus: botany, classification, species descriptions | Some | Species descriptions and classification text to link to |
| [Wikipedia: Rose](https://en.wikipedia.org/wiki/Rose) and [Category:Roses](https://en.wikipedia.org/wiki/Category:Roses) | Articles on the genus, classes, many individual cultivars and species; text CC BY-SA | Yes, from Commons | Summaries you may reuse with attribution |
| [Wikidata](https://www.wikidata.org/) | Structured items for Rosa species and many cultivars, with links to Commons, GBIF, POWO ids; SPARQL endpoint; CC0 | Links to Commons images | Free, queryable seed dataset that joins all the ids |
| [World Plants checklist](https://www.worldplants.de/world-plants-complete-list/complete-plant-list/?name=Rosa) | Synonymic checklist of Rosa, in cooperation with Catalogue of Life | No | Cross-checking names |

## Breeder and nursery catalogues

Breeders publish the most accurate descriptions of their own varieties (fragrance, height, health, awards) and high-quality photos, but all photos are copyrighted and many varieties are patented. Use them for facts and outbound links.

| Site | What it holds | Pictures | Use for the app |
|---|---|---|---|
| [David Austin Roses](https://www.davidaustinroses.co.uk/) | Over 400 varieties for sale, including nearly 200 English Roses; fragrance notes, height, health ratings; yearly handbook PDFs on [Issuu](https://issuu.com/davidaustinrosesuk) | Excellent, copyrighted | English Rose data, registration codes like ‘Auscanary’ |
| [Kordes Rosen](https://www.rosen.de/en/) | German breeder founded 1887, bred ‘Iceberg’ and ‘Crimson Glory’; founder of ADR trials; full catalogue as [PDF](https://www.rosen.de/download/Kordes-Rosen_Katalog_2023.pdf) | Yes, copyrighted | Health-focused modern varieties, ADR winners |
| [Rosen Tantau](https://www.rosen-tantau.com/en/) | German breeder of ‘Fragrant Cloud’ and ‘Super Star’; garden and cut roses, ADR list | Yes, copyrighted | Variety data and ADR flags |
| [Meilland](https://meilland.com/) | French breeder, company since 1918; ‘Papa Meilland’, ‘Bonica’; English catalogue [PDF](https://meilland.com/wp-content/uploads/Meilland-Roses_Catalogue-Rosiers-EN.pdf) lists awards per variety | Yes, copyrighted | Award counts, French varieties |
| [Agel Rosen](https://www.agel-rosen.de/en/) | German nursery with filterable catalogue by breeder, class, colour and ADR status | Yes, copyrighted | Good model for filters in your app |
| [Heirloom Roses](https://heirloomroses.com/) | US own-root nursery with old garden roses and David Austin collection | Yes, copyrighted | Old rose availability |
| Other breeders | Harkness (UK), Delbard and Guillot (France), Poulsen (Denmark), Weeks and Star Roses (USA), Interplant and Lex+ (Netherlands, cut roses) | Yes, copyrighted | Expand the breeder list as needed |

## Picture sources you can reuse

These are the sources whose images come with a stated licence, so the app can store or show them with attribution. Sorted from most to least useful for a rose app.

| Source | What it holds | Licence | How to get images |
|---|---|---|---|
| [Wikimedia Commons: Rosa cultivars](https://commons.wikimedia.org/wiki/Category:Rosa_(cultivars)) | Thousands of named cultivar photos, organised by group, colour, breeder, year and award (e.g. Category:Rosa cultivars in the Northern Hemisphere in June holds over 1,100 files) | Per file, mostly CC BY-SA, CC BY or public domain | MediaWiki API; link from Wikidata items |
| [Wikimedia Commons: Rosa species](https://commons.wikimedia.org/wiki/Category:Rosa_canina) | One category per species, split into buds, leaves, prickles, hips | Per file, mostly CC BY-SA | MediaWiki API |
| [iNaturalist](https://www.inaturalist.org/taxa/47153-Rosa) | Community observations of wild and garden roses with photos; default photo licence CC BY-NC | Per photo: CC0, CC BY, CC BY-NC and others, or all rights reserved | [API](https://api.inaturalist.org/v1/docs/) filterable by photo licence, capped at 100 requests per minute (60 recommended); bulk photos via the [iNaturalist Open Data on AWS](https://github.com/inaturalist/inaturalist-open-data) |
| [GBIF occurrence images](https://www.gbif.org/occurrence/gallery?taxon_key=8395064) | Images attached to Rosa occurrence records, many from iNaturalist and herbaria | Per record; CC0, CC BY or CC BY-NC datasets, image terms may be stricter | `api.gbif.org/v1/occurrence/search?media_type=StillImage&taxon_key=8395064`; [image cache API](https://techdocs.gbif.org/en/openapi/images) for thumbnails |
| [Pl@ntNet](https://identify.plantnet.org/) | Plant photos by organ (flower, leaf, fruit) per Rosa species; data shared to GBIF | Per observation | [Identification API](https://my.plantnet.org/doc) with free key; could power a “which rose is this” feature for species |
| [Redouté, Les Roses (1817 to 1824)](https://www.c82.net/redoute/roses/alpha) | 169 historical rose plates, restored, browsable A to Z, by colour and timeline | Public domain | High-resolution scans at [Library of Congress](https://www.loc.gov/item/50049695/), [NYPL Digital Collections](https://digitalcollections.nypl.org/collections/b6309a70-c647-012f-d6d0-58d385a7bc34) and Biodiversity Heritage Library |
| [Biodiversity Heritage Library](https://www.biodiversitylibrary.org/) | Old rose books and botanical plates, e.g. Willmott’s The Genus Rosa (1914) | Mostly public domain | BHL API and Flickr albums |
| [Unsplash](https://unsplash.com/s/photos/rose) | Thousands of artistic rose photos (one-rose search alone lists about 5,500) | Unsplash Licence, free use; Unsplash+ images excluded | Unsplash API (key required); varieties are rarely named |
| [Pixabay](https://pixabay.com/images/search/rose/) | Large set of generic rose photos | Pixabay Content Licence, free use | Pixabay API (key required); varieties rarely named |

Not reusable without permission: HelpMeFind member photos, RHS, breeder and nursery photos, Europa-Rosarium photos. Link to these pages instead of copying images.

## Rose gardens, communities and other resources

Gardens give the app a “where to see it” feature; communities are good for identification help and real-world growing notes.

| Site | What it holds | Pictures | Use for the app |
|---|---|---|---|
| [WFRS Award of Garden Excellence](https://www.worldrose.org/wfrs-award-of-garden-excellence-2/) | Descriptions of award-winning rose gardens worldwide (42 gardens per [Wikipedia](https://en.wikipedia.org/wiki/Rose_garden)) | Some | Seed list of gardens with locations |
| [Wikipedia: Rose garden](https://en.wikipedia.org/wiki/Rose_garden) | Public rose gardens by country: Rosedal de Palermo, Volksgarten Vienna, Roseraie du Val-de-Marne, Kortrijk and more | Commons images | Garden names, history, open images |
| [Europa-Rosarium Sangerhausen](https://europa-rosarium.de/en/our-rosarium/rose-collection) | Largest rose collection: about 1,350 historical varieties, 70+ classes, 150+ ADR roses on display | Copyrighted | Garden plus database (see above) |
| [David Austin Rose Garden](https://www.davidaustinroses.com/david-austin-rose-gardens) | National Collection of English Roses, Shropshire; free entry | Copyrighted | Garden entry |
| [RHS Gardens roses](https://www.rhs.org.uk/gardens/articles/roses-at-the-rhs-gardens) | Rose collections at RHS Rosemoor (2,000+ roses, 200+ cultivars), Hyde Hall and others | Copyrighted | Garden entries |
| [International Rose Test Garden, Portland](https://www.portland.gov/parks/washington-park-international-rose-test-garden) | Major US trial and display garden | Copyrighted | Garden entry |
| [Rose Museum, Kazanlak](https://visitbulgaria.com/rose-museum-kazanlak/) | Museum of oil-rose production with 15,000+ exhibits; Rose Festival every first weekend of June | Copyrighted | Bulgarian rose content |
| [HelpMeFind gardens list](https://www.helpmefind.com/rose/) | Thousands of public and private gardens with their rose lists | Member photos | Which garden grows which cultivar |
| [garden.org Roses forum](https://garden.org/forums/view/roses/) | Active rose forum of the National Gardening Association; plant database | Member photos | Community growing notes |
| [Reddit r/Roses](https://www.reddit.com/r/Roses/) | Large community, many identification requests | Member photos | ID help, trends |
| [Houzz (ex-GardenWeb) Roses and Antique Roses forums](https://www.houzz.com/discussions/roses) | Long-running rose discussions archive | Member photos | Historical discussions |
| [ARS forum](https://forum.rose.org/) | American Rose Society community forum | Some | Q and A with rosarians |

## Notes for building the app

Start from open, API-backed sources and treat everything else as outbound links.

1. Seed the dataset from Wikidata (CC0): species and cultivars with ids for Commons, GBIF, POWO and iNaturalist.
2. Pull images from Wikimedia Commons and iNaturalist, keeping only CC0, CC BY and CC BY-SA if you want commercial freedom; store author, licence and source URL with every image.
3. Enrich species with POWO or WFO names and GBIF occurrence maps.
4. Add cultivar facts (class, breeder, year, colour) by hand or from small open lists such as the Wikipedia ADR table; link each cultivar to its HelpMeFind and ARS Modern Roses page rather than copying their data.
5. Add flags for awards: ADR, RHS Award of Garden Merit, WFRS Rose Hall of Fame.

Etiquette and limits:

- iNaturalist API: stay at or below 60 requests per minute; downloading more than 5 GB of media per hour or 24 GB per day risks a permanent block.
- GBIF: images can carry stricter terms than the record; check the media licence field.
- HelpMeFind, ARS, RHS, breeder sites: no open licence or public API; do not scrape or rehost their photos.
- Many modern varieties are patented or trademarked; this affects propagation, not describing them.

## Sources

Compiled from web searches on 21 December 2026; figures come from these pages: [HRF on HelpMeFind](https://www.heritagerosefoundation.org/helpmefindcomroses), [ARS Modern Roses](https://rose.org/modernroses), [Sangerhausen rose database](https://europa-rosarium.de/en/our-rosarium/rose-collection/the-sangerhausen-rose-database), [Bundessortenamt on ADR](https://www.bundessortenamt.de/bsa/en/press-and-public-relations/further-information/general-test-for-new-roses-adr), [RHS rose review](https://www.rhs.org.uk/plants/trials-awards/using-award-winning-plants/rose-review), [iNaturalist developers](https://inaturalist.org/pages/developers), [GBIF image API](https://techdocs.gbif.org/en/openapi/images), [Redouté digital edition](https://www.c82.net/redoute/about).
