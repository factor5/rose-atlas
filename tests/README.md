# Tests

Two kinds, both run by `tools/check.sh` (and CI):

| Kind | Where | Run one | What it covers |
|---|---|---|---|
| Unit (Vitest) | `src/**/*.test.ts`, next to the code | `npx vitest run src/lib/tabs.test.ts` | logic: tabs and links, theme choice, texts; the backup file and its check; the catalogue schema, licence rules and data build, and the catalogue store (lookups, search, filters, sort) on the real data (`src/lib/catalogue/`); the guides' Markdown, their and the calendar's build checks, the calendar's shift and seasonal tip, and the guides store on the real data (`src/lib/guides/`); the rose of the day and newest roses (`discover.ts`); reading Open-Meteo's answers (`places.ts`); the watering rule, its months and the kept forecast (`weather.ts`); her settings (`src/lib/user/settings.ts`) |
| Firebase emulator (Vitest) | `tests/rules/*.test.ts`, `src/**/*.emulator.test.ts` | `npm run test:emulator` | the Firestore and Storage security rules (`firestore.rules`, `storage.rules`) and the user store (the allow-list check, the lists and their fields, her own roses, notes, the gallery, her place, making and restoring a backup) against the emulator |
| Behaviour (Playwright BDD) | `tests/features/*.feature`, in Bulgarian | `npm run test:e2e -- -g "Тема"` | what a person does on screen |

## Behaviour scenarios

- Features are written in Bulgarian Gherkin (`# language: bg`): `Функционалност`, `Сценарий`, `Рамка на сценарий` with `Примери`, and steps `Дадено`, `Когато`, `То`, `И`, `Но`.
- Quoted values use Bulgarian quotation marks and the `{текст}` parameter: `Когато докосна раздела „Профил“`. Steps match what a person sees (tab names, headings, button labels), never CSS classes.
- Step definitions live in `tests/steps/`; shared setup in `tests/steps/fixtures.ts`. A step the scenarios need goes there, not into a feature as code.
- `bddgen` turns the features into Playwright tests in `.features-gen/` (not committed) before every run.
- Every scenario runs twice: on a phone (`Pixel 7`) and on a desktop window. Each starts with a fresh browser (no stored theme, no service worker).
- The clock is fixed at 15 June 2026, 10:00, Sofia (`fixtures.ts`), and the locale is `bg-BG`.
- Catalogue and guide photos from Wikimedia Commons are answered with a local stand-in image (`fixtures.ts`, through the browser context, so the service worker's requests are caught too); tests never reach Commons.
- Open-Meteo (place search, climate and forecast) is never reached: every request to it fails as if offline (`fixtures.ts`), unless a scenario's step answers it with a made-up place and spring temperature (`places.steps.ts`) or a made-up forecast for Ruse (`weather.steps.ts`).
- The scenarios use the real `public/data/catalogue.json` and `guides.json`, so run `npm run build:data` first (`tools/check.sh` does).
- Playwright builds the app and serves it with `vite preview` at `http://localhost:4173/rose-atlas/`, so the service worker and offline behaviour are the real ones.
- No fixed waits: wait for a condition with `expect(...)` or `expect.poll`.
- Every scenario runs with the phone's "reduce motion" setting on (`playwright.config.ts`), so none waits on an animation; „телефонът не намалява движението“ turns it off (`motion.feature`).
- „каталогът не се зарежда при първия опит“ (or „съветите не се зареждат…“) fails the page's first request for that data file, as offline, for „Опитай пак“ (`empty-states.feature`).
- Accessibility: „екранът минава проверката за достъпност“ runs axe (`@axe-core/playwright`) on the screen as it is, against WCAG 2.1 A and AA and axe's heading-order rule, and lists each problem with its place (`accessibility.steps.ts`). `accessibility.feature` runs it on every screen in light and dark themes; a new screen or sheet gets a line there.
- Firebase is the local emulator only (Auth, Firestore and Storage; `firebase.json`, demo project `demo-rose-atlas`), never the real project. Playwright starts it next to the app, and builds the app with `--mode emulator` (`.env.emulator`) so it talks to the emulator. It needs Java 25 or later.
- Every scenario gets its own made-up Google account (`googleAccount` in `fixtures.ts`), since scenarios run side by side on one emulator. „Влез с Google“ signs in with it through the emulator, without the Google popup (which would need the network). The step „имам профил в Google с достъп до приложението“ writes its allow-list document.
- A second device (`secondDevice` in `fixtures.ts`) is another browser with the same account, for changes that should reach other devices: „съм влязла със същия профил и на друго устройство“ signs it in.
- Photos from the phone are PNG files made in the steps (`photos.ts`), each of its own colour, larger than the app keeps, and picked through the browser's file chooser; uploaded ones are read back from the Storage emulator.
- The welcome screen is passed (as after „По-късно“) in every scenario except those tagged `@първо-отваряне`.
