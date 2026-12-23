# Spec: Guides and calendar

Status: agreed, 2026-12-23. Roadmap item: **Roadmap for Claude Code → 6. Guides and calendar**.

## Why

The catalogue says what each rose is; this milestone says how to grow them in her garden in Ruse. It adds the twelve growing guides from the plan ("Growing guides"), a month-by-month rose calendar for Ruse, a watering tip from the weather in Ruse, and fills the Открий tab (rose of the day, seasonal tip, new roses, guide shortcuts). Rose pages link to the guides that apply to them. The plan's "Growing guides", "Navigation" and "Key screens" (Discover, Guide article) describe it; this spec adds what the author decided on top of them.

## Decisions from the author's Q&A

- **Guides are Markdown files with Commons photos.** One file per guide in `data/curated/guides/`; Claude drafts the Bulgarian text in our own words and the author proofreads it in the PR. Nothing is copied from HelpMeFind, ARS, RHS or breeder sites. A guide may show a few Wikimedia Commons photos (CC0, CC BY, CC BY-SA or public domain), with author, licence and source, checked by the data build exactly like rose photos.
- **Related roses as cards at the end** of a guide ("Рози по темата"), from a list of catalogue rose ids in the guide's front matter; the data build fails on an unknown id.
- **Calendar: 12 months, opening on the current month**, each month with a few short tasks, each linking to its guide; some tasks apply only to some classes.
- **Seasonal tip on Открий: the top task for this half of the month.**
- **Rose of the day: the same rose for the whole day on every device**, chosen from the date; no repeats until every rose with a photo has been shown.
- **Watering tip from Open-Meteo** (free, no key) with a fixed, tested rule; shown April to October only.
- **Открий follows the plan's layout**: rose of the day, watering tip, seasonal tip, "Ново в каталога", guide shortcuts.
- **Rose pages link to their class's guides and to this month's tasks for their class.**
- **Four pull requests** (see below).

## Screens

### Съвети

- Title "Съвети". On top, a card "Календар за Русе" with the current month's name and its first task, opening the calendar.
- Below, the twelve guides in the plan's order, as a list: each item has the guide's photo (its first image, or the line drawing of a rose when it has none), its title and a one-line summary. Tapping opens the article at `#/guides/<slug>`.

### Guide article (`#/guides/<slug>`)

- A reading view, as the plan says: a back link to Съвети, the large serif title, the text (headings, paragraphs, numbered and bulleted step lists, bold), and its photos, each with a short caption and a credit line (author, licence, link to the source) as on the rose page.
- Links inside the text to other guides (`[Резитба](guide:pruning)`) open that guide; the data build fails on an unknown guide.
- At the end, if the guide lists roses: "Рози по темата" with the roses' cards (the Каталог card, with its list buttons); tapping opens the rose page in Каталог.
- An unknown slug shows "Няма такъв съвет." with a link to Съвети.

### The twelve guides

| Slug | Title (Bulgarian) |
|---|---|
| `choosing` | Как да избера роза за мястото си |
| `planning` | Планиране на розова леха |
| `buying` | Купуване: голи корени, контейнер, присадени или на собствен корен |
| `planting` | Засаждане стъпка по стъпка |
| `watering` | Поливане |
| `feeding` | Торене и почва |
| `pruning` | Резитба според вида роза |
| `pests-diseases` | Болести и неприятели |
| `winter` | Зимна защита |
| `cuttings` | Размножаване с резници |
| `cut-roses` | Рози за ваза |
| `calendar` | Розов календар за Русе |

The `calendar` guide is a short introduction (how the timing for Ruse is chosen: the Danube plain, last frosts in mid-April, forsythia as the signal for pruning, usually late March; winter protection from late November) followed by the calendar itself (below); its item in the list opens the calendar.

`pests-diseases` covers at least black spot, powdery mildew, aphids, with photos, as the plan says.

### Calendar (`#/guides/calendar`)

- Opens on the current month (the date in Ruse, `Europe/Sofia`). The month's name as the heading ("Март"), with "‹" and "›" buttons and a horizontal swipe to the previous or next month (December wraps to January).
- The month's tasks as a list, in their order: each task is one short sentence, with "Начало на месеца" or "Края на месеца" when it has a half, a small chip naming the classes it applies to when it doesn't apply to all ("Само за катерливи и рамблери"), and a link to its guide.
- The intro text of the `calendar` guide sits above the month, collapsed after the first lines ("още").

### Открий

From top to bottom, as the plan's layout:

1. **Роза на деня**: a full-width card with the rose's photo, name, class and the first lines of its description; tapping opens its page in Каталог.
2. **Поливане днес** (April to October, see the rule below): a card with today's maximum temperature, the rain of the last 3 days and the next 2 days, and the advice sentence. Hidden from November to March, and when there is no forecast younger than a day.
3. **Сезонен съвет**: a green card with the top task for today's half of the month, a link to its guide, and "Целият календар".
4. **Ново в каталога**: a horizontal row of the 10 catalogue roses with the newest `updatedAt` (ties by name), as Каталог cards.
5. **Съвети**: a horizontal row of the twelve guides as small cards (photo and title), in the plan's order.

Открий works signed out: none of it needs her account.

### Rose page: "Съвети"

- Every catalogue rose page gets a section "Съвети" (after "Грижи"): the guides its class names in `classes.yaml` (`guideIds`), as links with their titles; then, if any, "Този месец" with the current month's tasks that apply to its class, each with its guide link.
- A rose added by hand shows the section for its class, if it has one; without a class, nothing.

## Rules

### Seasonal tip

Today's half is "early" for days 1 to 15 and "late" from day 16 (the date in Ruse). The tip is the first task of the current month, in file order, whose half is today's half or not set. A month without tasks would show no card; the data build requires at least one task with no half, or one in each half, in every month.

### Rose of the day

- The candidates are the catalogue roses with at least one photo, sorted by id, then shuffled with a fixed seed (a small seeded shuffle in `src/lib/`, not `Math.random`). The rose for a date is the candidate at (days since 2026-01-01, in Ruse) mod (number of candidates).
- So both devices show the same rose all day, and every rose is shown once before any repeats. Adding roses to the catalogue reshuffles the order; that is accepted.

### Watering tip

- Weather from Open-Meteo's free forecast API for Ruse (43.85 N, 25.97 E, time zone `Europe/Sofia`): daily maximum temperature and rain sum, for the past 4 days, today and tomorrow.
- The rule, in one tested function, checked in this order:
  1. Rain of at least 5 mm expected today or tomorrow → "Изчакай, ще вали."
  2. Else rain of at least 10 mm in the last 3 days → "Не е нужно да поливаш днес."
  3. Else today's maximum of at least 30 °C, or no rain (under 1 mm a day) for the last 4 days and today's maximum of at least 20 °C → "Полей днес."
  4. Otherwise → "Не е нужно да поливаш днес."
- Shown from April to October; hidden from November to March.
- Fetched when Открий opens, at most once an hour; the last answer is kept on the device (`localStorage`) with the time it was fetched. Offline, the kept forecast is shown with "Прогноза от 14:30" if it is younger than a day; older, or none, hides the card. A failed request also falls back to the kept forecast or hides the card; no error message.

## Data

### Catalogue (static, built by `npm run build:data`)

- `data/curated/guides/<slug>.md`: YAML front matter, then the Bulgarian Markdown body.
  - `title` (bg), `summary` (bg, one line), `order` (1 to 12), `appliesToClasses[]` (optional), `months[]` (optional), `roses[]` (catalogue rose ids, optional), `images[]`: each a Commons file name with a Bulgarian `caption`. An image appears in the text where the body says `![](image:1)` (its place in `images`), or after the text if not placed.
- `data/curated/calendar.yaml`: a list of tasks, each `month` (1 to 12), optional `half` (`early`, `late`), `task` {bg, en}, `guideId`, optional `appliesToClasses[]`.
- `data/curated/classes.yaml`: each class gets `guideIds[]` (the plan's RoseClass field).
- `npm run fetch:data` also snapshots the guides' Commons files into `data/sources/` (author, licence, sizes), as for roses.
- The build writes `public/data/guides.json` (guides with their rendered or parsed body, images with credits, and the calendar) next to `catalogue.json`, so the existing `data/*.json` pattern in `vite.config.ts` caches it offline. It fails on: missing Bulgarian text, an image without allowed licence data, an unknown rose, class, guide or image reference, a duplicate slug or order, a month without a tip for either half.
- Guide image credits are added to `DATA-LICENSES.md` and to the credits screen in Профил, under their own heading "Снимки в съветите".

### Firestore and Storage

Nothing new. The weather answer is kept only in `localStorage`.

## Offline and other devices

- Guides, the calendar, rose of the day, the seasonal tip and Открий's rows work offline (static data and the service worker); guide photos are cached on first view like catalogue photos.
- The watering tip works offline only from the kept forecast, as above. The Open-Meteo request is not cached by the service worker.
- Rose of the day is the same on both devices by construction; nothing syncs.

## Texts (Bulgarian)

- Съвети: "Съвети", "Календар за Русе", "Няма такъв съвет.", "Към съветите", "Рози по темата".
- Calendar: month names from `Intl` (`bg-BG`, capitalised), "Предишен месец", "Следващ месец" (button labels), "Начало на месеца", "Края на месеца", "Само за {classes}", "още".
- Открий: "Роза на деня", "Поливане днес", "Днес до {t} °C", "Дъжд последните 3 дни: {mm} мм · следващите 2 дни: {mm} мм", "Изчакай, ще вали.", "Не е нужно да поливаш днес.", "Полей днес.", "Прогноза от {time}", "Сезонен съвет", "Целият календар", "Ново в каталога", "Съвети". Weather data credit: "Времето: Open-Meteo" with a link.
- Rose page: "Съвети", "Този месец".
- Credits: "Снимки в съветите".

## Tests

- Vitest: the guide front matter schema and build checks (each failure above), the Markdown-to-view parsing including `image:` and `guide:` references, the seasonal tip choice (halves, months, fallbacks), the rose-of-the-day choice (same date gives the same rose, a full cycle has no repeats, only roses with photos), the watering rule (each branch and its thresholds, the months it shows), the forecast cache (age, offline fallback).
- Playwright scenarios in Bulgarian, on phone and desktop: Съвети lists the twelve guides and opens one; an article shows its photo credit, links to another guide and ends with rose cards that open the rose; an unknown guide; the calendar opens on the fixed test date's month and moves to the next and previous month; a rose page shows its class's guides and this month's tasks; Открий shows the rose of the day for the fixed date, the seasonal tip, "Ново в каталога" and the guide row, signed out; the watering card for each advice, with Open-Meteo answered by a test route (never the real API), hidden in winter, from the kept forecast when offline, hidden when the request fails with no kept forecast.
- Both themes are checked on the new screens.

## Pull requests

1. **Guides, first part**: the guide format and its build checks, Commons snapshots for guide photos, `guides.json`, the Съвети list, the article view, rose cards at the end, guide links on rose pages (class guides), credits, and three finished guides (`planting`, `pruning`, `pests-diseases`).
2. **The other nine guides**' text and photos, for proofreading in a smaller piece.
3. **Calendar and Открий**: `calendar.yaml` and its checks, the calendar screen and the `calendar` guide, "Този месец" on rose pages, and Открий (rose of the day, seasonal tip, "Ново в каталога", guide row).
4. **Watering tip**: the Open-Meteo request, the rule, the kept forecast and the card on Открий.

## Out of scope

- Care reminders or notifications (a "More ideas" item).
- Showing only the tasks for classes she grows; the calendar shows all tasks.
- A forecast beyond the watering tip, or weather for any place but Ruse.
- Our own drawings for the guides; milestone 7 may add them.
- Guides in any language but Bulgarian.
