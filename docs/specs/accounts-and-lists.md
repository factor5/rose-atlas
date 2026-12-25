# Spec: Accounts and lists

Status: agreed, 2026-12-22. Roadmap item: **Roadmap for Claude Code → 4. Accounts and lists**.

## Why

The catalogue works, but the heart and "+" buttons are greyed out: she can look at roses but not keep them. This milestone adds Google sign-in, Firestore with offline persistence and security rules, and the three personal lists (Любими, Искам я, Имам я) with their extra fields, the "Купих я" move and roses added by hand. The plan's "Personal lists", "Architecture → Firestore structure and security" and "Data model → Personal" sections describe the lists; this spec adds what the author decided on top of them.

## Decisions from the author's Q&A

- **Sign-in on first open, with "Later".** The author worried that greyed-out buttons would mean she never signs in. The first start on a device shows a welcome screen that asks her to sign in, with a small "По-късно". Sign-in is kept on the device (Firebase keeps it until she signs out or clears the site's data), so it is asked for **once per device, not every time the app opens**.
- **Allow-list in Firestore, not in the repo.** The repo is public, so no email address is written in the rules or the code. Only accounts with a hand-made `allowed/{email}` document may read or write; anyone else who signs in is refused.
- **Add now, edit later.** One tap adds a rose to a list; the extra fields are filled in later on the rose's page.
- **Search and sort per list**; the full filter sheet stays in Каталог, where "в моите списъци" now works.
- **Her own photos wait for milestone 5**, together with note photos: this milestone uses Firestore only, no Storage.
- **Wish list priority** as 1 to 3 stars; **price** in euros.
- **Removing**: Любими and Искам я remove at once with an undo toast; Имам я asks first.
- **Custom roses**: a name and optional facts, added from My garden.
- **The Firebase project does not exist yet**: PR 1 brings a checklist for the author; rules are deployed by hand.
- **Four pull requests** (see below).

## Screens

### Welcome (first start)

- Shown when the app starts on a device where she has never signed in and has not chosen "По-късно". The app's name, a line illustration, one sentence ("Влез, за да пазиш любимите си рози и градината си на всички устройства."), a "Влез с Google" button and a small "По-късно" link.
- "По-късно" opens Открий and is remembered on the device; the welcome screen is not shown again there. She can still sign in from Профил, and the list buttons ask her to sign in (below).
- After a successful sign-in the app opens Открий.

### Signing in and out

- Sign-in uses Firebase Authentication with Google (a popup, which works for an installed app on GitHub Pages).
- Профил shows, when signed out, a "Вход" section with "Влез с Google"; when signed in, her name, photo and email, and "Изход".
- "Изход" signs out and clears the personal data cached on the device; the lists then show the signed-out state.
- An account without an allow-list document is signed out again at once, with the message "Този профил няма достъп до Розов атлас." on the welcome screen or Профил.
- Signing in needs the network; if she is offline, the button shows "Няма връзка. Опитай отново, когато има интернет."

### List buttons (Каталог cards and rose page)

- The buttons from milestone 3 now work when signed in. While signed out, tapping one opens a small sheet: "Влез с Google, за да пазиш списъците си", with the Google button; after sign-in the tapped action is done.
- **Heart** (card and rose page): adds to or removes from Любими, filled when the rose is in it.
- **"+" on a card** opens a small menu: "Искам я" (Wish list), "Имам я" (My roses), "Купих я" (only while the rose is in Искам я), and "Махни от …" for the list it is in. The "+" shows a mark (star or tick) when the rose is in one of the two lists.
- **Rose page action bar**: heart, "Искам я", "Имам я", each showing whether the rose is in that list. Tapping "Имам я" while the rose is in Искам я is "Купих я".
- Adding shows a toast ("Добавена в Искам я · Отмени"). Wish list and My roses exclude each other: adding to one takes the rose out of the other (the toast says so); a rose can also be in Любими at the same time.
- **"Купих я"** moves the rose from Искам я to Имам я with today's date as the planting date; the wish fields are dropped.
- **Removing**: from Любими or Искам я at once, with "Премахната · Отмени"; from Имам я only after a confirmation ("Да махна ли 'Name' от Имам я? Датата, мястото и бележките към нея ще изчезнат."), since its fields (and, from milestone 5, its notes) go with it.

### Градина (My garden)

- A segmented control: Имам я, Искам я, Любими (Имам я first). The chosen segment is kept while the app is open.
- Each list: a search field (the same search as Каталог, over the roses in that list, custom roses included by name) and a sort: по име, по дата на добавяне (newest first; default), and for Искам я also по приоритет (highest first, then newest).
- Roses show as the catalogue's cards; a custom rose shows a placeholder drawing in place of the photo.
- Empty list: the empty state with one sentence and a button, e.g. "Още нямаш любими рози." with "Разгледай каталога". Signed out: one sentence and "Влез с Google".
- A "+ Добави роза" button adds a custom rose (below).
- Tapping a rose opens its page in My garden (below).

### My rose page and Wish list page (`#/garden/<rose-id>`)

- The catalogue rose page, plus a card for the list it is in, with the fields editable in place and saved as she leaves each field (no Save button; since 2026-12-25 a read-only card with „Редактирай“ and a sheet that saves on „Запази“, [rose-page-and-own-photos](rose-page-and-own-photos.md)):
  - **Имам я** ("Моето растение"): planted on (a date, default the day it was added; since 2026-12-25 not set until she sets it, [rose-page-and-own-photos](rose-page-and-own-photos.md)), place in the garden (free text), where it came from (free text).
  - **Искам я**: priority (1 to 3 gold stars, default 2), where to buy (free text or a link, opened in a new tab), price (optional, in euros, shown as "18,50 €"), note (short text).
- The list buttons work here too; "Купих я" is offered on a Wish list rose.
- A custom rose has the same page with its own facts in place of the catalogue sections, and "Редактирай" to change them.

### Custom roses

- "+ Добави роза" in Градина opens a full-screen sheet: name (required), class (pick from the catalogue's classes, optional), colours (the catalogue's colour swatches, optional), a short description (optional), and which list (Имам я, Искам я or Любими; the current segment by default).
- A custom rose is shown only in Градина, not in Каталог. It can be edited and deleted (with a confirmation) from its page; deleting removes it from every list.
- No photo until milestone 5; a placeholder drawing is shown.
- After saving a new custom rose, the sheet closes and its page opens (`#/garden/custom-<id>`), ready for the list's fields. (Decided 2026-12-22, with PR 4.)
- A custom rose lives only in her lists: taking it out of its last list deletes it too, in the same write. From Любими or Искам я the toast's "Отмени" brings both back; from Имам я the confirmation says the rose will be deleted. (Decided 2026-12-22, with PR 4.)

### Каталог: "в моите списъци"

- The filter group is enabled: chips Любими, Искам я, Имам я; a rose matches any chosen list. While signed out the group stays disabled with the hint "Влез, за да филтрираш по списъците си."

## Data

### Firestore

Following the plan's structure:

- `users/{uid}/lists/{list}/entries/{entryId}`, with `list` one of `favourites`, `wish`, `mine`. `entryId` is the catalogue `roseId`, or `custom-<customRoseId>` for a custom rose.
  - All entries: `roseId` or `customRoseId`, `addedAt` (server time).
  - `wish`: `priority` (1–3), `shop` (string), `price` (number, euros), `note` (string).
  - `mine`: `plantedAt` (date as `YYYY-MM-DD`), `location`, `source`. (`photoPaths[]` comes with milestone 5.)
- `users/{uid}/customRoses/{id}`: `name`, `classId`, `colors[]`, `description`, `createdAt`, `updatedAt`.
- `allowed/{email}`: an empty document per allowed Google account, created by hand in the Firebase console, never in the repo.
- Moves between `wish` and `mine` ("Купих я", or adding to one while in the other) are one batched write, so the two lists never both hold a rose.
- Theme stays on the device, as today; no settings document yet.

### Security rules (`firestore.rules`, in the repo)

- A request is allowed only when signed in with a verified email that has an `allowed/{email}` document, and only under `users/{request.auth.uid}/…`.
- A signed-in user may `get` only their own `allowed/{email}` document (so the app can tell "no access" from other errors); nobody may list or write `allowed` from the app.
- Field checks: list names, `priority` 1–3, `price` a non-negative number, strings with sensible length limits, and a small size limit per document.
- Rules are deployed by hand by the author with `firebase deploy --only firestore:rules`; Storage stays off until milestone 5.

### App code

- A **user store** in `src/lib/user/` wraps Firebase Auth and Firestore: sign-in state, the three lists, custom roses, and the add, move, remove and edit actions. Screens never talk to Firestore directly.
- The Firebase web config (public by design) is committed in one file; in tests and local development the store points at the Firebase emulator.
- New dependencies: `firebase` (app) and `firebase-tools` (emulator, dev only).

## Offline and other devices

- Firestore runs with its persistent local cache: lists, entries and custom roses she has seen are shown offline, and changes made offline are saved on the device and sent when the network returns. Nothing shows a spinner while offline.
- Changes from another device appear live while the app is open.
- If both devices change the same entry, the last write wins per field.
- Sign-in itself needs the network once per device; after that the app works offline signed in.

## Firebase checklist for the author (comes with PR 1)

1. Create the Firebase project (Spark plan) and a web app; send the public web config.
2. Authentication: enable Google; add `factor5.github.io` to the authorised domains.
3. Firestore: create the database in an EU region (e.g. `europe-west3`), production mode.
4. Create `allowed/<email>` documents for her account and the author's.
5. Deploy the rules from the repo with `firebase deploy --only firestore:rules`.

## Texts (Bulgarian)

All new texts go into `src/bg.json`, to be proofread by the author with the first PR that uses them. The main ones: "Влез с Google", "По-късно", "Изход", "Този профил няма достъп до Розов атлас.", "Влез с Google, за да пазиш списъците си", "Купих я", "Махни от Искам я", "Добавена в Имам я · Отмени", "Премахната · Отмени", "Моето растение", "Засадена на", "Място в градината", "Откъде е", "Приоритет", "Къде да я купя", "Цена", "Бележка", "+ Добави роза", "Името е задължително.", the sort names "по дата на добавяне" and "по приоритет", and the empty states. Dates are formatted with `Intl` for `bg-BG` ("22 декември 2026"), prices as "18,50 €".

## Tests

- **Rules**, against the emulator (`@firebase/rules-unit-testing`): an allowed user reads and writes only under their own uid; another uid, a signed-out user and a signed-in user without an allow-list document are refused; `allowed` cannot be listed or written; field checks refuse bad values.
- **Vitest** for the user store against the emulator: add, remove, move, "Купих я" as one write, edit fields, custom roses, list search and sort.
- **Playwright BDD**, in Bulgarian, on phone and desktop, with the Auth and Firestore emulators (a test Google account from the emulator, never a real one):
  - PR 1: the welcome screen and "По-късно"; sign in and out on Профил; a refused account; signed-in state kept after a reload.
  - PR 2: heart and "+" on a card and the rose page; the signed-out sign-in sheet; the three lists in Градина; Wish list and My roses exclude each other; undo and the My roses confirmation; "в моите списъци"; a list change on one browser page appears on a second one; adding while offline and seeing it after the network returns.
  - PR 3: editing wish and mine fields; "Купих я"; search and sort in each list.
  - PR 4: adding, editing and deleting a custom rose; required name.
- CI starts the emulator for the tests (it needs Java, added to the workflow).

## Pull requests

1. Firebase, emulator, rules with their tests, the user store's sign-in part, the welcome screen and sign-in on Профил, and the checklist.
2. Heart and "+" working, the sign-in sheet, the three lists in Градина, undo and confirmation, "в моите списъци".
3. Wish list and My roses fields on the rose page in Градина, "Купих я", search and sort per list.
4. Custom roses.

## Out of scope

- Her own photos, Firebase Storage and its rules (milestone 5, with note photos).
- Notes, the timeline, export and import (milestone 5).
- A filter sheet per list; reminders; sharing a list.
- Settings in Firestore (the theme stays on the device).
- Deploying rules from CI.
