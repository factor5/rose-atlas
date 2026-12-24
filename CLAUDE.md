# Розов атлас: rules for agents

Розов атлас ("Rose Atlas") is an installable phone web app (PWA), in Bulgarian, for one rose lover: browse a catalogue of rose varieties, learn how to plan and grow them, and keep personal lists (Favourites, My roses, Wish list) with notes. Vite + TypeScript + Svelte 5, static files on GitHub Pages; Firebase (Google sign-in, Firestore, Storage) for personal data; the catalogue is static JSON built in this repo from openly licensed sources. `AGENTS.md` is a link to this file, so every agent reads the same rules.

Read before you change an area: `docs/plan.md` (the agreed plan: features, UI design, architecture, data model, data pipeline, roadmap, and in Part 2 the data and picture sources), `docs/specs/<feature>.md` (agreed designs beyond the plan), `README.md`, and `tests/README.md` (tests and their helpers). These rules are short on purpose; those files hold the detail.

Milestone 1 ("Foundation") is built: the app shell, themes, fonts, tab bar with empty screens, install and offline, tests and CI. Milestone 2 ("Catalogue data") is built (`docs/specs/catalogue-data.md`): the schema, the pipeline and 50 curated roses. Milestone 3 ("Catalogue UI", `docs/specs/catalogue-ui.md`) is built: the card grid, rose pages, credits, search, filters and sort. Milestone 4 ("Accounts and lists", `docs/specs/accounts-and-lists.md`) is built: sign-in, the three lists with their buttons, Градина and the lists filter, the lists' fields, "Купих я", search and sort per list, and roses she adds by hand. Milestone 5 ("Notes", `docs/specs/notes.md`) is built, in four PRs: text notes on every rose page, the note editor and Дневник in Градина; Storage (rules and emulator) and up to 4 photos per note, resized in the browser and uploaded from an offline queue; the „Мои снимки“ gallery in „Моето растение“ (`users/{uid}/photos`) and her latest photo on her cards in Градина; the backup in Профил („Изтегли копие“, „Възстанови от копие“; `backup.ts`, a JSON file checked with zod). Milestone 6 ("Guides and calendar", `docs/specs/guides-and-calendar.md`) is built, in four PRs (the eight guides' photos from part 2 still to come); part 1 is built: guides as Markdown with front matter in `data/curated/guides/`, their build checks and `public/data/guides.json`, the Съвети list, the article view with rose cards, guide links on rose pages from the classes' `guideIds`, guide photo credits, and three guides; part 2 is built: eight more guides, text only, their photos in a later PR (eleven of twelve; the `calendar` guide comes with the calendar in part 3), and every class names six guides; part 3 is built: the calendar (`data/curated/calendar.yaml`, its build checks, the `calendar` guide and the calendar screen), her place and calendar shift in Профил („Място“, `users/{uid}/settings/main`, its rules and the backup), "Този месец" on rose pages, and Открий (rose of the day, seasonal tip, "Ново в каталога", guide row); part 4 is built: the watering tip on Открий (`src/lib/weather.ts`: the Open-Meteo forecast for her place, the rule, the forecast kept in `localStorage`). Milestone 7's first part, polish (`docs/specs/polish.md`), is built, in five PRs: PR 1 (the pinned test packages), PR 2 (the axe check in `tests/features/accessibility.feature` on every screen in both themes, and the accessibility fixes), PR 3 (the motion tokens, sheets sliding, the toast, the heart, the screen fades and the card-to-photo move in `src/lib/motion.svelte.ts`; the buttons in the empty and failed screens, with „Опитай пак“) and PR 4 (`.github/workflows/lighthouse.yml` and `tools/lighthouse.ts`, `npm run lighthouse`: Lighthouse on Открий, Каталог and a rose page, Accessibility and Best practices 90, Performance 75, on PRs that change what the phone loads; Firebase starting after the first screen) and PR 5 (the photo's move only when card and page show the same picture, `src/lib/photo-move.ts`; „Опитай пак“ in Градина). For parts not built yet, follow the plan's choices rather than inventing new ones, and update this file as each part lands.

| Path | What it is |
|---|---|
| `src/App.svelte`, `src/screens/`, `src/components/` | the screens (one per tab), the tab bar and shared pieces |
| `src/lib/` | plain TypeScript logic with its Vitest tests: tabs, routes and links (`tabs.ts`), theme choice (`theme.ts`), texts (`i18n.ts`); motion (`motion.svelte.ts`: screen changes through View Transitions, the card-to-photo move, the sheets' close; `photo-move.ts`: whether the photo moves or the screen fades) |
| `src/lib/guides/` | the guides: their schema, the small Markdown they are written in (`markdown.ts`), the guide and calendar build, the calendar's rules (`calendar.ts`: the shift, the seasonal tip, today in her place) and the guides store (`store.ts`) that screens read them through; with tests |
| `src/lib/discover.ts`, `src/lib/places.ts`, `src/lib/weather.ts` | what Открий picks (rose of the day, newest roses); the Open-Meteo place search and spring temperature for „Място“; the Open-Meteo forecast, the watering rule and the kept forecast for „Поливане днес“ |
| `src/lib/catalogue/` | the catalogue schema (zod), the image licence rules, Commons parsing and the catalogue build; the catalogue store (`store.ts`) that screens read the catalogue through, with its MiniSearch search, filters and sort; with tests |
| `data/curated/` | hand-curated data: one YAML file per rose in `roses/`, plus classes (with their `guideIds`), breeders, awards and colours; one Markdown file per guide in `guides/`; the rose calendar in `calendar.yaml` |
| `data/sources/` | Wikidata and Commons snapshots written by `npm run fetch:data` (by hand, with network); committed |
| `tools/data/` | `fetch-data.ts` and `build-data.ts`: `npm run build:data` writes `public/data/catalogue.json` and `guides.json` (not committed) and `DATA-LICENSES.md`, offline, and fails on bad data |
| `src/bg.json` | every visible text, in Bulgarian, read through `t('key')` |
| `src/app.css` | design tokens for both themes (CSS custom properties) and page basics |
| `public/favicon.svg`, `public/icons/` | the icon drawing and its PNG sizes, rendered by `node tools/icons.mjs` |
| `vite.config.ts` | build, base path `/rose-atlas/`, the PWA manifest and offline cache |
| `tests/features/`, `tests/steps/` | behaviour scenarios in Bulgarian and their steps (`tests/README.md`) |
| `.github/workflows/` | CI (`tools/check.sh` on every PR), Lighthouse (on PRs that change what the phone loads, or by hand) and deploy to GitHub Pages on merge to `main` |
| `tools/check.sh`, `tools/checks/` | the one way to verify a change |
| `tools/lighthouse.ts` | `npm run lighthouse`: Lighthouse on three pages of the built app, run by `.github/workflows/lighthouse.yml` (targets in the file and in `docs/specs/polish.md`) |
| `src/lib/user/` | the user store: Firebase sign-in (`session.svelte.ts`), the allow-list check, the welcome flag, and which Firebase to use (`config.ts`: the emulator in tests, the real project once its config is filled in); the lists, her own roses, her notes and her gallery (`lists.svelte.ts` for screens, `lists-firestore.ts` for Firestore, `notes.ts` for the notes' plain logic) and what the list buttons do (`list-actions.ts`); her place and calendar shift (`settings.ts`); her backup file and its check (`backup.ts`); her photos (`photos.svelte.ts` for screens, `photo-queue.ts` for the offline upload queue, `photo-resize.ts` for resizing to WebP) |
| `firestore.rules`, `storage.rules`, `firebase.json`, `tests/rules/` | the Firestore and Storage security rules, the emulator's setup, and the rules' tests |

## Git and pull requests
- **Every task starts on a new, descriptively named branch from the latest `origin/main`** (`git fetch origin main && git switch -c <name> origin/main`), even when the session names a fixed branch such as `ccr-…`: that branch may hold old, already-merged commits. Skill: `/new-task`.
- `main` is linear and merges by rebase or squash only. Never push to `main`, never force-push, never add a merge commit. **If a push is rejected, stop and ask the author.**
- One change per pull request. Open a PR only when the author asks.
- Commit subjects: `Add <feature>`, `<Screen>: <what changed>` with the screen's name (`Catalogue: filter by fragrance`, `My garden: …`), `Fix …`, `docs: …` for docs only, `tests: …` for tests only, `ci: …` for CI only. Write the decision or reason, not "update file". `tools/checks/commits.js` checks the form.

## Every app change
- **Bulgarian only.** Every visible text goes through `t('key')` and `src/bg.json`; no language switch. Rose names stay in their registered (Latin) form, with a Bulgarian transliteration as a search synonym. Dates and numbers are formatted with `Intl` for `bg-BG`.
- **Licences.** Every catalogue image carries author, licence and source, and only CC0, CC BY, CC BY-SA or public domain are used. Never copy text or photos from HelpMeFind, ARS, RHS or breeder sites; link to them. The data build fails on missing licence data or missing Bulgarian text.
- **Offline.** The catalogue, guides and personal lists work without network. Anything that writes personal data goes through the user store, which works offline and syncs later.
- **Personal data** lives only in Firestore and Storage under the user's own `uid`, behind the security rules in the plan. Screens never talk to Firestore directly. Never point code, tests or prototypes at the real Firebase project; use the emulator.
- Light and dark themes both work; check both. Colours come from the tokens in `src/app.css`, never hard-coded in a component.
- A new file the app serves is picked up by the offline cache through the patterns in `vite.config.ts`; check that a new kind of file (a new extension, data under a new folder) is covered.

## Features
- **Never start implementation until the author says to start.** Code, package installs and build branches wait for the author's explicit go-ahead, even right after a spec or a PR is merged: "merged" about one step is not a go-ahead for the next. Propose the next step and ask.
- **No code before decisions.** `docs/plan.md` decides version 1. A new feature, or a behaviour change the plan and specs don't cover, starts with a Q&A with the author, written to `docs/specs/<feature>.md` and committed on its own as `docs: <feature> spec from the author's Q&A`; the build follows. Skill: `/feature-spec`. Bug fixes and exact instructions from the author need no spec.
- When a milestone or feature is built: mark it done in the roadmap in `docs/plan.md`, with the date and a link to the spec if there is one; update the README's user-facing text if the behaviour is visible.
- You cannot judge how a change feels on the phone; don't claim it "feels better". The author tries it on the phone.

## Tests
- Logic is tested with Vitest; what a person does on screen with Playwright BDD scenarios. Behaviour changes update or add the test in the same PR.
- Scenarios are in Bulgarian Gherkin and run on a phone and a desktop window; see `tests/README.md`.
- **No fixed waits.** Wait for a condition (`await expect(...)`, `expect.poll`), never `waitForTimeout`. The clock is fixed in tests.
- Firebase is tested against the emulator only.
- Known app bugs are marked `test.fail()` with a comment. Never skip, delete or weaken a test to get green.
- Tool versions are pinned in `package.json` and `package-lock.json` and Node in `.nvmrc`. Change them only in their own PR.

## Done means
`tools/check.sh` passes (`tools/check.sh fast` for docs-only changes). It runs what CI runs: commit checks against `origin/main`, then lint, type check and unit tests, then the data build, the app build and the browser tests, each once `package.json` defines its script. Report failures as they are, with the output. Skill: `/ship`.

## Enforced by `.claude/settings.json`
Hooks block force pushes, pushes to `main`, commits on `main`, merge commits and hand edits to `package-lock.json`. The Stop hook won't let a session finish while `tools/check.sh fast` fails. If a hook blocks something the task really needs, ask the author; don't work around it.
