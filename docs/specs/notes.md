# Spec: Notes

Status: agreed, 2026-12-22. Roadmap item: **Roadmap for Claude Code → 5. Notes**.

## Why

Her lists hold roses, but not what happened to them: when she pruned, what she sprayed, when the first bloom came, what went wrong. This milestone adds a dated journal of notes per rose, a timeline of all notes in Градина, her own photos (in notes and in a gallery per plant) in Firebase Storage, and a JSON backup she can export and import. The plan's "Notes on My roses", "General" (export and import) and "Key screens" (My rose detail, Note editor) describe it; this spec adds what the author decided on top of them.

## Decisions from the author's Q&A

- **Photos in Firebase Storage, on the Blaze plan.** New Storage buckets need the paid Blaze plan even within the free amount; the author accepted that, with a budget alert. Photos are resized in the browser to at most 1600 px and saved as WebP, as the plan says.
- **Two kinds of photos**: up to 4 photos in each note, and a separate **"Мои снимки"** gallery in "Моето растение". Her newest gallery photo stands in for the catalogue picture on her cards in Градина.
- **Notes always stay.** A note belongs to a rose, not to a list entry: removing a rose from Имам я, or moving it to Искам я, keeps its notes and gallery, and any rose with notes shows them on its page. This changes the milestone 4 confirmation, which said the notes would go.
- **Notes on every rose page**, in any list or none: "+ Бележка" is offered on every rose page while signed in, so she can note a rose she saw at a show.
- **A rose added by hand takes its notes with it**: deleting it, or taking it out of its last list, deletes its notes and photos too, after a confirmation that says so.
- **Edit, and delete with undo**: tapping a note opens it in the editor; "Изтрий" deletes at once with an undo toast.
- **Note date**: today by default; any date, past or future (to plan ahead).
- **Type tags**: Засаждане, Резитба, Торене, Пръскане, Първи цвят, Проблем, Друго; one per note.
- **The timeline is a fourth segment, "Дневник"**, in Градина.
- **Photos offline**: a photo added without network is kept on the phone and uploaded by itself later.
- **Backup**: one JSON file, photos listed by their Storage path, not copied. **Import replaces** her data after a warning.
- **Four pull requests** (see below).

## Screens

### Rose page: "Бележки"

- Every rose page (catalogue rose or one added by hand, in a list or not) has a section "Бележки" below "Моето растение" (or below the action bar when the rose is not in Имам я), with "+ Бележка" and the rose's notes, newest date first.
- A note item: the date ("22 декември 2026"), the type as a small chip, the text (the first lines, "още" to show all), and up to 4 photo thumbnails. Tapping the item opens it in the editor; tapping a thumbnail opens the photo full screen (the existing photo viewer).
- No notes yet: "Още няма бележки за тази роза." with "+ Бележка".
- Signed out, the section shows "Влез, за да пишеш бележки." with the Google button.

### Note editor

- A full-screen sheet, as the plan says: title "Нова бележка" or "Бележка"; the rose's name; date (today by default, any date); type chips (Друго chosen by default); text; photos with "+ Снимка" (up to 4).
- "+ Снимка" opens the phone's own picker, which offers the camera or the gallery; several photos can be picked at once, up to the limit. Each photo is resized in the browser (max 1600 px, WebP) before it is kept. A photo in the editor can be removed with its ×.
- "Запази" saves and closes; a note needs text or at least one photo ("Напиши нещо или добави снимка."). "Откажи" closes without saving, asking first if something was changed ("Да откажа ли промените?").
- An existing note's editor also has "Изтрий": it closes the editor, deletes the note at once and shows "Бележката е изтрита · Отмени". Its photos are deleted from Storage only when the toast closes without "Отмени".

### "Мои снимки" (in "Моето растение")

- "Моето растение" on a rose in Имам я gets a gallery "Мои снимки": thumbnails, newest first, and "+ Снимка" (same picker and resizing as the editor). Tapping a photo opens it full screen; there it can be deleted ("Изтрий снимката", with an undo toast).
- The gallery stays with the rose when it leaves Имам я: the photos still show on its page, in their own "Мои снимки" section, but can be added or deleted only while the rose is in Имам я.
- Her newest gallery photo replaces the catalogue picture (or the placeholder drawing of a rose added by hand) on the rose's cards in Градина. Каталог cards and the rose page's own gallery keep the catalogue pictures.

### Градина: "Дневник"

- The segmented control gets a fourth segment: Имам я, Искам я, Любими, **Дневник**.
- Дневник lists all her notes across roses, newest date first (so future-dated notes are on top), grouped by month ("Декември 2026"). Each item is a note item as on the rose page, with the rose's name above it as a link to the rose's page.
- Type chips on top filter the list (any chosen type matches; none chosen shows all).
- Empty: "Още нямаш бележки. Добави първата от страницата на роза." with "Разгледай каталога". Signed out: the same signed-out state as the lists.
- A note whose catalogue rose no longer exists in the catalogue shows its stored rose id as the name, without a link.

### Removing and deleting roses (changes to milestone 4)

- Removing a catalogue rose from Имам я, or moving it to Искам я, keeps its notes and gallery. The confirmation now reads: "Да махна ли „{name}“ от Имам я? Датата, мястото и откъде е ще изчезнат; бележките и снимките остават."
- Deleting a rose added by hand, or taking it out of its last list, deletes its notes and photos as well. If it has notes or photos, the action always asks first, also from Любими and Искам я, where it was an undo toast so far: "Да изтрия ли „{name}“? Ще изчезне от всичките ти списъци, с бележките и снимките към нея." Without notes or photos it behaves as today.

### Профил: "Резервно копие"

- A section "Резервно копие" while signed in, with "Изтегли копие" and "Възстанови от копие".
- **"Изтегли копие"** downloads `rozov-atlas-YYYY-MM-DD.json` with her lists and their fields, the roses added by hand, the notes and the gallery records. Photos are not in the file; it holds their Storage paths. Works offline, from the data on the device.
- **"Възстанови от копие"** picks a `.json` file, checks it, and then asks: "Това ще замени всичките ти списъци, бележки, снимки и рози, добавени на ръка, с тези от копието от {date}. Продължи?" After "Замени" her data is replaced and a toast says "Копието е възстановено.". A file that is not a Розов атлас backup, or is broken, gives "Файлът не е копие от Розов атлас." and changes nothing. Restoring needs the network ("Няма връзка. Опитай отново, когато има интернет.").
- Import does not delete photo files from Storage, so an older backup can still bring its photos back; photos whose files are gone show the placeholder.

## Data

### Firestore

- `users/{uid}/notes/{noteId}`: `roseId` or `customRoseId`, `date` (`YYYY-MM-DD`), `type` (`planted`, `pruned`, `fed`, `sprayed`, `firstBloom`, `problem`, `other`), `text` (up to 5,000 characters), `photos[]` (up to 4, each `{ path, width, height }`), `createdAt`, `updatedAt`.
- `users/{uid}/photos/{photoId}`: the "Мои снимки" gallery: `roseId` or `customRoseId`, `path`, `width`, `height`, `addedAt`. A collection of its own (in place of the plan's `photoPaths[]` on the Имам я entry), because the gallery outlives the entry.
- Deleting a rose added by hand deletes its entries, notes and gallery records in one batched write; the Storage files are deleted after it.
- Rules (`firestore.rules`): the same access as the lists, plus field checks for both collections (type, date format, text length, at most 4 photos, paths under the user's own folder).

### Storage

- `users/{uid}/photos/{photoId}.webp`, for note and gallery photos alike.
- Storage rules (`storage.rules`, in the repo): read and write only under the user's own `uid`, only for an account in the Firestore allow-list (checked from the rules with `firestore.exists`), only `image/webp`, at most 2 MB per file.
- The service worker caches her photos on first view (cache-first), so seen photos show offline.

### On the device

- A photo picked without network is resized and kept in IndexedDB with its target path, and shown from there with a small "чака връзка" mark. The note or gallery record is written to Firestore at once (Firestore queues it offline as usual); the file is uploaded when the network returns, or on the next start of the app while signed in.
- "Изход" with photos still waiting asks first: "Има снимки, които още не са качени. Ако излезеш сега, ще се загубят. Излез?"

### Backup file

- JSON: `{ "app": "rozov-atlas", "version": 1, "exportedAt", "lists": { "favourites", "wish", "mine" }, "customRoses", "notes", "photos" }`, with the same fields as in Firestore (times as ISO strings). Checked with zod on import; a newer `version` is refused.
- Import replaces all of `lists`, `customRoses`, `notes` and `photos` under her uid, in batched writes.

### App code

- The user store in `src/lib/user/` gains notes, the gallery, the photo upload queue, and export and import; screens never talk to Firestore or Storage directly.
- The Firebase emulator gains Storage for tests and local development.

## Offline and other devices

- Notes and gallery records work offline like the lists: shown from the local cache, changes saved on the device and sent later, changes from another device appearing live.
- Photos added offline wait on the device and upload by themselves; another device shows the placeholder for a photo that is not uploaded yet.
- Same note changed on two devices: the last write wins per field.

## Firebase checklist for the author (comes with PR 2)

1. Switch the project to the Blaze plan and set a budget alert (for example 1 €).
2. Storage: create the default bucket in an EU region.
3. Deploy the Storage rules and the updated Firestore rules with `firebase deploy --only storage,firestore:rules`.

## Texts (Bulgarian)

All new texts go into `src/bg.json`, to be proofread by the author with the first PR that uses them. The main ones: "Бележки", "+ Бележка", "Нова бележка", "Бележка", the type names (Засаждане, Резитба, Торене, Пръскане, Първи цвят, Проблем, Друго), "Дата", "+ Снимка", "Запази", "Откажи", "Изтрий", "Напиши нещо или добави снимка.", "Да откажа ли промените?", "Бележката е изтрита · Отмени", "Още няма бележки за тази роза.", "Влез, за да пишеш бележки.", "Мои снимки", "Изтрий снимката", "чака връзка", "Дневник", "Още нямаш бележки. Добави първата от страницата на роза.", "Резервно копие", "Изтегли копие", "Възстанови от копие", "Замени", "Копието е възстановено.", "Файлът не е копие от Розов атлас.", and the changed confirmations above. Dates with `Intl` for `bg-BG`.

## Tests

- **Rules**, against the emulator: notes and photos records only under one's own uid and with valid fields; Storage files only under one's own uid, only WebP, at most 2 MB, refused without an allow-list document.
- **Vitest**: resizing (longest side 1600 px, WebP); the upload queue (kept while offline, uploaded when online, removed after upload); notes and gallery in the user store against the emulator; deleting a rose added by hand takes its notes and photos; export builds the file from the store's data; import checks the file (a broken file, a wrong `app`, a newer `version`) and replaces the data.
- **Playwright BDD**, in Bulgarian, on phone and desktop, with the emulators:
  - PR 1: add a note on a rose page (in Имам я and not in any list); edit it; delete it and undo; a future date; Дневник with month groups and type filter; notes stay after removing a rose from Имам я; the hand-added rose confirmation; a note added on one page appears on a second.
  - PR 2: add photos to a note (a test image file); see them full screen; the photo limit; add a photo offline, see "чака връзка", and see it upload when the network returns.
  - PR 3: add and delete gallery photos; the newest stands on the rose's card in Градина; the gallery stays after leaving Имам я and cannot be changed there.
  - PR 4: download a backup and restore it after changes; a broken file changes nothing.

## Pull requests

1. Text notes: the notes collection and its rules, "Бележки" on the rose page, the editor without photos, Дневник, and the changed removal confirmations.
2. Storage: the emulator, Storage rules and their tests, resizing, the upload queue, note photos, the photo cache in the service worker, and the checklist.
3. The "Мои снимки" gallery and her photo on cards.
4. Export and import in Профил.

## Out of scope

- A ZIP backup with the photos; deleting photo files that no backup or record refers to.
- Reminders from future-dated notes (the plan's "care reminders" idea, for milestone 7).
- Search in Дневник; notes on Каталог cards; sharing notes.
- Editing photos (crop, rotate) beyond the phone's own picker.
