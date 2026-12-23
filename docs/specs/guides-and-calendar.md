# Spec: Guides and calendar

Status: agreed, 2026-12-23. Roadmap item: **Roadmap for Claude Code → 6. Guides and calendar**.

## Why

The catalogue says what each rose is; this milestone says how to grow them in her garden. It adds the twelve growing guides from the plan ("Growing guides"), a month-by-month rose calendar written for Ruse and shifted for her chosen place, a watering tip from the weather there, a place setting in Профил, and fills the Открий tab (rose of the day, seasonal tip, new roses, guide shortcuts). Rose pages link to the guides that apply to them. The plan's "Growing guides", "Navigation" and "Key screens" (Discover, Guide article) describe it; this spec adds what the author decided on top of them.

## Decisions from the author's Q&A

- **Guides are Markdown files with Commons photos.** One file per guide in `data/curated/guides/`; Claude drafts the Bulgarian text in our own words and the author proofreads it in the PR. Nothing is copied from HelpMeFind, ARS, RHS or breeder sites. A guide may show a few Wikimedia Commons photos (CC0, CC BY, CC BY-SA or public domain), with author, licence and source, checked by the data build exactly like rose photos.
- **Related roses as cards at the end** of a guide ("Рози по темата"), from a list of catalogue rose ids in the guide's front matter; the data build fails on an unknown id.
- **Calendar: 12 months, opening on the current month**, each month with a few short tasks, each linking to its guide; some tasks apply only to some classes.
- **Seasonal tip on Открий: the top task for this half of the month.**
- **Rose of the day: the same rose for the whole day on every device**, chosen from the date; no repeats until every rose with a photo has been shown.
- **Watering tip from Open-Meteo** (free, no key) with a fixed, tested rule; shown April to October only.
- **Открий follows the plan's layout**: rose of the day, watering tip, seasonal tip, "Ново в каталога", guide shortcuts.
- **Rose pages link to their class's guides and to this month's tasks for their class.**
- **Her place can be changed (not only Ruse).** This changes the plan, which fixed the location to Ruse. In Профил she searches any place (Open-Meteo's free geocoding); Ruse is the default. The watering tip uses that place's weather; the calendar stays written for Ruse, shifted by whole half-months for her place.
- **The shift is suggested, and she can change it**: from the place's 30-year average spring temperature compared with Ruse's; she can set it from −2 to +2 half-months.
- **The place is kept in her settings in Firestore** (`users/{uid}/settings/main`), so both devices use it, and it goes into the backup. Signed out: Ruse.
- **Four pull requests** (see below).

## Screens

### Съвети

- Title "Съвети". On top, a card "Календар за {place}" (her place's name) with the current month's name and its first task, opening the calendar.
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
| `calendar` | Розов календар |

The `calendar` guide is a short introduction (how the timing for Ruse is chosen: the Danube plain, last frosts in mid-April, forsythia as the signal for pruning, usually late March; winter protection from late November; how the dates move for a colder or warmer place) followed by the calendar itself (below); its item in the list opens the calendar.

`pests-diseases` covers at least black spot, powdery mildew, aphids, with photos, as the plan says.

### Calendar (`#/guides/calendar`)

- Opens on the current month (the date in her place's time zone). Below the heading area, one line says which place and shift it uses: "За Русе" or "За София · половин месец по-късно от Русе", linking to „Място“ in Профил. The month's name as the heading ("Март"), with "‹" and "›" buttons and a horizontal swipe to the previous or next month (December wraps to January).
- The month's tasks as a list, after her place's shift (see "Calendar shift"), in their order: each task is one short sentence, with "Начало на месеца" or "Края на месеца" when it has a half, a small chip naming the classes it applies to when it doesn't apply to all ("Само за катерливи и рамблери"), and a link to its guide.
- The intro text of the `calendar` guide sits above the month, collapsed after the first lines ("още").

### Открий

From top to bottom, as the plan's layout:

1. **Роза на деня**: a full-width card with the rose's photo, name, class and the first lines of its description; tapping opens its page in Каталог.
2. **Поливане днес** (April to October, see the rule below): a card with her place's name, today's maximum temperature, the rain of the last 3 days and the next 2 days, and the advice sentence. Hidden from November to March, and when there is no forecast younger than a day.
3. **Сезонен съвет**: a green card with the top task for today's half of the month, a link to its guide, and "Целият календар".
4. **Ново в каталога**: a horizontal row of the 10 catalogue roses with the newest `updatedAt` (ties by name), as Каталог cards.
5. **Съвети**: a horizontal row of the twelve guides as small cards (photo and title), in the plan's order.

Открий works signed out (with Ruse): none of it needs her account.

### Профил: "Място"

- A row "Място" with her place ("Русе, България" by default) and the shift ("Сроковете като в Русе", "Половин месец по-късно от Русе", "С месец по-рано от Русе"). Tapping opens a sheet.
- The sheet: a search field ("Търси град или село"); results from Open-Meteo geocoding in Bulgarian (name, region, country), up to 10, as she types (after 2 letters, a short pause between requests). Choosing one asks Open-Meteo's climate API for the place's average March–May temperature over 1991–2020 and suggests the shift (rule below); the sheet then shows the shift choice (−2 to +2 half-months, the suggestion picked) and "Запази".
- The shift can also be changed later without a new search.
- Offline, or if a request fails: "Няма връзка. Опитай пак, когато си онлайн." If only the climate request fails, the suggestion is 0, with "Не успях да изчисля срокове; избери ги сама."
- "Върни Русе" restores the default.
- Signed out the row shows Ruse and "Влез, за да избереш своето място." with the Google button.

### Rose page: "Съвети"

- Every catalogue rose page gets a section "Съвети" (after "Грижи"): the guides its class names in `classes.yaml` (`guideIds`), as links with their titles; then, if any, "Този месец" with the current month's tasks that apply to its class, each with its guide link.
- A rose added by hand shows the section for its class, if it has one; without a class, nothing.

## Rules

### Seasonal tip

Today's half is "early" for days 1 to 15 and "late" from day 16 (the date in her place's time zone). The tip is the first task of the current month, after the shift, in file order, whose half is today's half or not set. A month without tasks would show no card; the data build requires at least one task with no half, or one in each half, in every month.

### Calendar shift

- The year has 24 half-months. A task with a half sits in one of them; a task without a half sits in both halves of its month. A shift of n moves every half-month n places later (negative: earlier), around the year (late December +1 is early January). A task without a half that lands across two months after an odd shift shows in each, with the half named.
- The suggestion: Δ = the place's average March–May temperature minus Ruse's (Ruse's value computed the same way and kept in the code); shift = round(−Δ / 3), halves rounded away from zero, limited to −2…+2. So about 3 °C colder in spring is half a month later: from 1.5 °C colder the suggestion is half a month later, from 4.5 °C a month (and the same earlier for warmer places).
- Why 3 °C (the author's choice, 2026-12-23, replacing 2 °C after the guides' fact-check on the `research/guides-fact-check` branch): Ruse's monthly mean rises from 7.6 °C in March to 13.3 °C in April and 18.7 °C in May ([Wikipedia, Ruse climate table](https://en.wikipedia.org/wiki/Ruse,_Bulgaria)), about 5.5 °C a month, so half a month is about 2.7 °C; European phenology series give about 2.5 to 4.6 days of delay per °C ([Menzel et al. 2006](https://ui.adsabs.harvard.edu/abs/2006GCBio..12.1969M/abstract)). The `calendar` guide says the same.
- A shift she has already saved stays as saved when the rule changes: it is her choice. Only a new place search uses the new rule.
- The data build's check that every month has a tip for each half still holds after any shift, since the shift moves the whole year.
- The watering tip's months (April to October) do not shift.

### Rose of the day

- The candidates are the catalogue roses with at least one photo, sorted by id, then shuffled with a fixed seed (a small seeded shuffle in `src/lib/`, not `Math.random`). The rose for a date is the candidate at (days since 2026-01-01, in her place's time zone) mod (number of candidates).
- So both devices show the same rose all day, and every rose is shown once before any repeats. Adding roses to the catalogue reshuffles the order; that is accepted.

### Watering tip

- Weather from Open-Meteo's free forecast API for her place (its coordinates and time zone; Ruse, 43.85 N, 25.97 E, `Europe/Sofia`, by default): daily maximum temperature and rain sum, for the past 4 days, today and tomorrow.
- The rule, in one tested function, checked in this order:
  1. Rain of at least 5 mm expected today or tomorrow → "Изчакай, ще вали."
  2. Else rain of at least 10 mm in the last 3 days → "Не е нужно да поливаш днес."
  3. Else today's maximum of at least 30 °C, or no rain (under 1 mm a day) for the last 4 days and today's maximum of at least 20 °C → "Полей днес."
  4. Otherwise → "Не е нужно да поливаш днес."
- Shown from April to October; hidden from November to March.
- Fetched when Открий opens, at most once an hour; the last answer is kept on the device (`localStorage`) with the time it was fetched and the place it is for; a kept forecast for another place is not shown. Offline, the kept forecast is shown with "Прогноза от 14:30" if it is younger than a day; older, or none, hides the card. A failed request also falls back to the kept forecast or hides the card; no error message.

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

- `users/{uid}/settings/main` (the plan's Settings): `place` {`name`, `region`, `country`, `latitude`, `longitude`, `timezone`}, `calendarShift` (−2 to +2), `updatedAt`. No document means Ruse with shift 0. Written through the user store, offline first like the lists.
- The security rules allow her to read and write only her own `settings/main`, with the fields checked (shift an integer from −2 to +2, coordinates in range, strings short); the rules tests cover it.
- The backup file includes the settings; a backup without them (from before) still restores, leaving Ruse.
- The theme stays on the device as it is today.
- The weather answer is kept only in `localStorage`.

## Offline and other devices

- Guides, the calendar, rose of the day, the seasonal tip and Открий's rows work offline (static data and the service worker); guide photos are cached on first view like catalogue photos.
- The watering tip works offline only from the kept forecast, as above. The Open-Meteo request is not cached by the service worker.
- Rose of the day is the same on both devices by construction (unless her two devices are set to places in different time zones around midnight).
- Her place syncs through Firestore; changed offline, it is used at once on that device and syncs later. Searching a new place needs network.

## Texts (Bulgarian)

- Съвети: "Съвети", "Календар за {place}", "Няма такъв съвет.", "Към съветите", "Рози по темата".
- Calendar: "За {place}", "{shift} от Русе", month names from `Intl` (`bg-BG`, capitalised), "Предишен месец", "Следващ месец" (button labels), "Начало на месеца", "Края на месеца", "Само за {classes}", "още".
- Открий: "Роза на деня", "Поливане днес", "Днес до {t} °C", "Дъжд последните 3 дни: {mm} мм · следващите 2 дни: {mm} мм", "Изчакай, ще вали.", "Не е нужно да поливаш днес.", "Полей днес.", "Прогноза от {time}", "Сезонен съвет", "Целият календар", "Ново в каталога", "Съвети". Weather data credit: "Времето: Open-Meteo" with a link.
- Rose page: "Съвети", "Този месец".
- Профил: "Място", "Търси град или село", "Срокове", "Сроковете като в Русе", "Половин месец по-късно от Русе", "С месец по-късно от Русе", "Половин месец по-рано от Русе", "С месец по-рано от Русе", "Запази", "Върни Русе", "Няма връзка. Опитай пак, когато си онлайн.", "Не успях да изчисля срокове; избери ги сама.", "Влез, за да избереш своето място.", "Търсенето на места: Open-Meteo".
- Credits: "Снимки в съветите".

## Tests

- Vitest: the guide front matter schema and build checks (each failure above), the Markdown-to-view parsing including `image:` and `guide:` references, the seasonal tip choice (halves, months, fallbacks), the rose-of-the-day choice (same date gives the same rose, a full cycle has no repeats, only roses with photos), the watering rule (each branch and its thresholds, the months it shows), the forecast cache (age, place, offline fallback), the calendar shift (each value, wrap around the year, tasks without a half), the shift suggestion (rounding, limits), the settings in the backup (with and without).
- Rules tests: `settings/main` own-uid only and its field checks.
- Playwright scenarios in Bulgarian, on phone and desktop: Съвети lists the twelve guides and opens one; an article shows its photo credit, links to another guide and ends with rose cards that open the rose; an unknown guide; the calendar opens on the fixed test date's month and moves to the next and previous month; a rose page shows its class's guides and this month's tasks; Открий shows the rose of the day for the fixed date, the seasonal tip, "Ново в каталога" and the guide row, signed out; the watering card for each advice, with Open-Meteo answered by a test route (never the real API), hidden in winter, from the kept forecast when offline, hidden when the request fails with no kept forecast; in Профил, searching a place (geocoding and climate answered by test routes), saving it with the suggested shift, the calendar and seasonal tip moving with it, the place showing on a second browser context signed in to the same emulator account, and "Върни Русе".
- Both themes are checked on the new screens.

## Pull requests

1. **Guides, first part**: the guide format and its build checks, Commons snapshots for guide photos, `guides.json`, the Съвети list, the article view, rose cards at the end, guide links on rose pages (class guides), credits, and three finished guides (`planting`, `pruning`, `pests-diseases`).
2. **The other eight article guides**' text and photos, for proofreading in a smaller piece: `choosing`, `planning`, `buying`, `watering`, `feeding`, `winter`, `cuttings`, `cut-roses`. Every class then names `planting`, `watering`, `feeding`, `pruning`, `pests-diseases` and `winter` as its guides, in that order; the other guides are general and are reached from Съвети. (Decided by the author on 2026-12-23, when PR 2 began: the `calendar` guide is written in PR 3, with the calendar it introduces. Later the same day, with Wikimedia refusing the build machine's requests, the author decided that PR 2 ships the eight guides' text only, showing the rose drawing in Съвети, and their photos come in a later PR; until then the Съвети scenario checks which guides have a photo.)
3. **Calendar, place and Открий**: `calendar.yaml` and its checks, the calendar screen and the `calendar` guide, "Място" in Профил with the settings document, rules, backup and the shift, "Този месец" on rose pages, and Открий (rose of the day, seasonal tip, "Ново в каталога", guide row).
4. **Watering tip**: the Open-Meteo forecast request for her place, the rule, the kept forecast and the card on Открий.

## Out of scope

- Care reminders or notifications (a "More ideas" item).
- Calendar tasks written separately per climate zone; the shift is the only adjustment.
- Showing only the tasks for classes she grows; the calendar shows all tasks.
- A forecast beyond the watering tip.
- Using the phone's location (GPS) to choose the place.
- Several places at once (one place for all her roses).
- Shifting the watering tip's months.
- Our own drawings for the guides; milestone 7 may add them.
- Guides in any language but Bulgarian.
