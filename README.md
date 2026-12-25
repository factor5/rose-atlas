# Розов атлас

An installable phone web app, in Bulgarian, about roses: a catalogue of rose varieties, guides for planning and growing them, and personal lists with notes.

- **Use it:** https://factor5.github.io/rose-atlas/ — on Android, open it in Chrome and choose "Add to Home screen" (or "Install app"). It works offline after the first visit.
- **Plan and roadmap:** [docs/plan.md](docs/plan.md), with the rose data and picture sources in its Part 2.
- **Rules for contributors and agents:** [CLAUDE.md](CLAUDE.md).

## What works now

Milestone 1, the foundation: the app installs and works offline, follows the phone's light or dark theme (with a switch in Профил), and has its five tabs (Открий, Каталог, Градина, Съвети, Профил) with empty screens.

Milestone 2, the catalogue data: 50 roses (modern, David Austin English roses, ADR winners, old garden roses and species, among them the Kazanlak rose and the white oil rose), with openly licensed photos from Wikimedia Commons and Bulgarian texts still to be proofread.

Milestone 3, the catalogue screens ([spec](docs/specs/catalogue-ui.md)): Каталог shows every rose as a card; a rose's page has its photos (swipe, tap for full screen, pinch to zoom), facts, care notes, awards, links and photo credits; Профил → „Снимки и права“ lists the author and licence of every photo. Photos you have looked at stay available offline. Search finds a rose as you type, by its Latin name, a Bulgarian spelling, a synonym or its breeder, and the roses can be sorted by name, year or fragrance; „Филтри“ opens a sheet to narrow the roses by class, colour, fragrance, height, flowering, growth habit, shade, disease resistance, award, breeder and year, with the count shown as you choose; the Цвят, Клас and Аромат chips open it at their group. The chosen filters stay above the roses, each one removable, with „Изчисти всички“. The search, filters and sort stay while the app is open.

Milestone 4, accounts and lists ([spec](docs/specs/accounts-and-lists.md)): sign-in with Google is built (a welcome screen on the first start, with „По-късно“, and „Вход“ / „Изход“ in Профил) and appears in the app once the Firebase project below is set up. The lists work: the heart on a card or a rose's page puts the rose in Любими, the „+“ menu puts it in Искам я or Имам я (a rose is in one of the two at a time), and each change shows a toast with „Отмени“; taking a rose out of Имам я asks first. Signed out, a list button asks to sign in and then does what was tapped. Градина shows Имам я, Искам я and Любими, newest first, each with its own search and a sort (по име, по дата на добавяне, and for Искам я по приоритет), and Каталог's filters can show only the roses in chosen lists. A rose's page in Градина has a card for its list, which shows what she filled in, with „Редактирай“ opening a sheet that saves on „Запази“: for Имам я („Моето растение“) the planting date, its place in the garden and where it came from; for Искам я a priority of 1 to 3 stars, where to buy it (a link opens in a new tab), the price in euros and a note. „Купих я“ (on that card, or in a card's „+“ menu, or „Имам я“ on the rose's page) moves a wished-for rose to Имам я. „Добави роза“ in Градина adds a rose that is not in the catalogue: a name (required), and if she likes a class, colours and a short description, in the list she picks; its page shows a line drawing in place of photos, her facts, the list's card, and „Редактирай“ and „Изтрий розата“. Such a rose shows only in Градина, and taking it out of its last list deletes it („Отмени“ brings it back). The lists work offline and appear on her other devices.

Milestone 5, notes ([spec](docs/specs/notes.md)): every rose's page, in Каталог or Градина and in any list or none, has „Бележки“ with „+ Бележка“. A note has a date (today by default, any day, also in the future), a type (Засаждане, Резитба, Торене, Пръскане, Първи цвят, Проблем, Друго) and text; tapping a note opens it to change it or „Изтрий“ it („Отмени“ brings it back), and closing the editor with changes asks first. „Дневник“, the fourth segment in Градина, shows all notes by month, the latest first, with chips to show only some types; each note's rose name opens the rose's page. A note can hold up to 4 photos: „+ Снимка“ opens the phone's camera or gallery, the photos are made smaller on the phone, and a tap on a thumbnail shows the photo full screen. A photo added without network shows „чака връзка“ and uploads by itself when the network returns; „Изход“ asks first while any wait. A rose in Имам я has „Мои снимки“ under „Моето растение“, her own photos of the plant, the latest first: „+ Снимка“ adds them the same way, and „Изтрий снимката“ in the full-screen view deletes one („Отмени“ brings it back). Her latest photo stands in for the catalogue picture on the rose's cards in Градина. A rose's notes and photos stay when it leaves Имам я (the photos still show on its page, but can no longer be added or deleted); a rose added by hand takes its notes and photos with it, and asks first. Notes and photos work offline and appear on her other devices. Профил → „Резервно копие“ has „Изтегли копие“, which downloads a file `rozov-atlas-YYYY-MM-DD.json` with her lists and their fields, the roses she added by hand, her notes and which photos she has (the photos themselves stay in her account), also without network; and „Възстанови от копие“, which checks a picked file and, after asking, replaces all of that with what the copy holds (it needs the network). A file that is not a copy from Розов атлас changes nothing.

Milestone 6, guides and calendar ([spec](docs/specs/guides-and-calendar.md)), part 1: Съвети lists the growing guides, each with its photo (or the rose drawing), title and a line about it; a guide opens as an article with headings, step lists and photos, each photo with its caption, author and licence. Links in the text open other guides, and the article ends with „Рози по темата“, catalogue roses on its topic, each opening its page. Every rose's page (and a rose added by hand, if it has a class) has „Съвети“ with six guides: planting, watering, feeding, pruning, pests and diseases, and winter protection. Профил → „Снимки и права“ lists the guides' photos under „Снимки в съветите“. Part 2: eleven of the twelve guides are written, to proofread: choosing a rose, planning a bed, buying, planting, watering, feeding and soil, pruning, pests and diseases, winter protection, cuttings and cut roses for the vase. The eight new ones have no photos yet and show the rose drawing in the list; their photos come in a later PR. Part 3: Съвети opens with a card for the rose calendar, with this month's first task, and the twelfth guide, „Розов календар“, opens the calendar: a short introduction (folded under „още“), which place it follows, and a month's tasks, opening on this month; „‹“ and „›“ or a sideways swipe move between months. A task may name its half of the month, the classes it is only for, and its guide. Профил → „Място“ (signed in) searches any town or village, suggests from its spring temperature how many half-months the calendar moves from Ruse's, lets her change that, and keeps it on her other devices and in the backup; „Върни Русе“ goes back. Every rose's page shows under „Съвети“ this month's tasks for its class. Открий shows the rose of the day (the same all day, every rose with a photo in turn), the seasonal tip for this half of the month, „Ново в каталога“ and the guides; it works signed out, for Ruse. Part 4: from April to October, Открий shows „Поливане днес“ under the rose of the day: today's highest temperature at her place, the rain of the last 3 days and of today and tomorrow, and whether to water (from Open-Meteo, asked at most once an hour); without a connection it shows the last forecast, younger than a day, with the time it is from.

Milestone 7, polish ([spec](docs/specs/polish.md)), so far: every screen passes an automatic accessibility check in both themes. Opening a rose from its card moves the card's photo into the rose's page, and back, when both show the same picture (a card in Градина with her own photo, or a page swiped to another photo, fades instead); tabs and pages change with a short fade; sheets slide up and down, the toast slides up and fades, and the heart grows a little when a rose goes into Любими. With the phone's "reduce motion" setting on, nothing moves. Empty and failed screens offer a way on: „Изчисти търсенето“ in a list, „Покажи всички“ in Дневник, „Към каталога“ for a rose that is not in the catalogue, and „Опитай пак“ when Каталог, Градина, Съвети or Открий could not load, which tries again without reloading the app.

Rose page and her own roses' photos ([spec](docs/specs/rose-page-and-own-photos.md)): a rose's page shows the rose first (its description, characteristics and care, or for her own rose „За розата“), then hers: in Градина the card of its list (what she filled in, the planting day only once she sets it, and „Редактирай“) and „Мои снимки“, then „Бележки“, and last the guides, awards, links and photo credits. Каталог shows the number of roses on its own line under the filter buttons. „Добави роза“ and „Редактирай“ take up to 10 photos at a time (each with a × to drop it before „Запази“); her own rose's photos stand at the top of its page, her main photo first, then the newest, in place of the drawing, and „Мои снимки“ on its page adds and deletes them whatever list it is in. Every thumbnail in „Мои снимки“ has a × that deletes the photo („Отмени“ brings it back). A star „Основна снимка“ makes a photo her main one: on each photo in the sheet (the first picked is the main one until she stars another; on a rose that already has photos, its main photo stays unless she stars a new one) and in the full-screen view of „Мои снимки“. The main photo comes first, with a small star on its thumbnail, and stands on the rose's card in Градина, for catalogue roses too; until she stars one, her newest photo does, and when the main photo is deleted the newest left takes its place.

## Develop

Needs Node 22 (`.nvmrc`) and, for the Firebase emulator, Java 25 or later.

```sh
npm ci
npm run dev          # http://localhost:5173/rose-atlas/
tools/check.sh       # everything CI runs: commit checks, lint, types, unit and behaviour tests, build
tools/check.sh fast  # without the browser tests
npm run dev:emulator # the app against a local Firebase emulator, with a made-up Google sign-in
npm run test:emulator # the security rules and the user store against the emulator
npm run lighthouse   # after build:data and build: Lighthouse on three pages (its own CI workflow, not check.sh)
```

Catalogue data (see [docs/specs/catalogue-data.md](docs/specs/catalogue-data.md)):

```sh
npm run build:data                          # data/ → public/data/catalogue.json, guides.json and DATA-LICENSES.md, offline
npm run fetch:data                          # refresh data/sources/ from Wikidata and Commons (network; commit the result)
npm run fetch:data -- find "Rosa 'Peace'"   # look up a rose's Wikidata id
npm run fetch:data -- files "Rosa canina"   # list a Commons category's images and licences, to pick from
```

Behind an HTTPS proxy, run `fetch:data` with `NODE_USE_ENV_PROXY=1`.

Tests are described in [tests/README.md](tests/README.md). App icons are rendered from `public/favicon.svg` with `node tools/icons.mjs`.

## Firebase setup

Personal data lives in Firebase (Google sign-in, Firestore, and Storage for her photos). Code and tests only ever use the local emulator; the deployed app hides sign-in until the steps below are done. For the author, once:

1. In the [Firebase console](https://console.firebase.google.com/), create a project (Spark plan, no Analytics) and add a web app. Copy its config object into `FIREBASE_WEB_CONFIG` in `src/lib/user/config.ts` (it is public by design; the security rules guard the data), in its own pull request.
2. Authentication → Sign-in method: enable Google. Settings → Authorised domains: add `factor5.github.io`.
3. Firestore Database: create it in an EU region (e.g. `europe-west3`, Frankfurt), in production mode.
4. In Firestore, create a collection `allowed` with one empty document per Google account that may use the app, its id the account's email address. Never put these addresses in the repo.
5. Deploy the rules from this repo: `npx firebase login`, then `npx firebase deploy --only firestore:rules --project <project-id>`. Do it again whenever `firestore.rules` changes.

For photos in notes (milestone 5, [notes spec](docs/specs/notes.md)), once more:

6. Switch the project to the Blaze plan (Storage needs it, even within the free amount) and set a budget alert, for example 1 €, under Billing → Budgets & alerts.
7. Storage: create the default bucket in an EU region (e.g. `europe-west3`), in production mode.
8. Deploy the Storage rules and the updated Firestore rules: `npx firebase deploy --only storage,firestore:rules --project <project-id>`. The first time, the deploy asks to let the Storage rules read Firestore (they check the `allowed` list); answer yes. Do it again whenever `storage.rules` or `firestore.rules` changes.
9. Let the app read her photos from the bucket (CORS). The app asks for them with CORS, so the service worker can keep them for offline use, and a new bucket refuses that: photos upload but show as a grey square. Once, from [Cloud Shell](https://shell.cloud.google.com/?project=rose-atlas) (it works on a phone), with the bucket from `storageBucket` in `src/lib/user/config.ts` and the settings in `storage-cors.json`:
   ```
   echo '[{"origin":["https://factor5.github.io"],"method":["GET"],"maxAgeSeconds":3600}]' > cors.json
   gcloud storage buckets update gs://rose-atlas.firebasestorage.app --cors-file=cors.json
   ```

## Licences

Code under MIT. Fonts (Cormorant Garamond, Inter, Great Vibes) under the SIL Open Font License, bundled through Fontsource. Catalogue and guide text under CC BY 4.0; each catalogue and guide image keeps its own licence, listed in [DATA-LICENSES.md](DATA-LICENSES.md) and in the app (Профил → „Снимки и права“).
