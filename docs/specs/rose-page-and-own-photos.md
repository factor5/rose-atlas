# Spec: Rose page and her own roses' photos

Status: agreed, 2026-12-25; PR 1 built 2026-12-25; PR 2 built 2026-12-25; PR 3 built 2026-12-25. Roadmap item: **Roadmap for Claude Code → 7. Polish and grow** (a follow-up to the notes milestone, from the author's notes after using the app).

## Why

From the author's notes after trying the app on the phone:

- „Добави роза“ takes no photo, so a rose she added by hand shows only the line drawing, on its card and at the top of its page.
- She can add photos to „Моето растение“ but can't find how to remove one (it's hidden in the full-screen view).
- The rose page's UX is bad: „За розата“ sits below the notes. Two stray lines show between the last note and „За розата“. Her own rose's page has no photo at the top. The Искам я and „Моето растение“ forms are always open and editable.
- On Каталог, „50 рози“ at the end of the chip row is cut off at the right edge.

## Decisions from the author's Q&A

- **Page order: about the rose first, then hers.** This applies to both catalogue roses and her own roses.
- **List fields: a summary card and an edit sheet.** They are no longer a form that is always open.
- **Main photo: a star, for all her roses.** It is used on her own roses' cards and page top, and on catalogue roses' cards in Градина.
- **Removing photos: a × on each thumbnail, plus the full-screen view.** Both use the undo toast.
- **Her own roses' photos can be changed in any list.** Catalogue roses keep „Мои снимки“ changeable only in Имам я.
- **A catalogue rose's page top stays the catalogue gallery,** even when she starred one of her photos.
- **Up to 10 photos in the „Добави роза“ sheet** at once.
- **The two bugs are fixed inside this feature,** not in a separate PR.

## Screen

### Rose page (catalogue rose and her own)

From top to bottom:

1. **The photo gallery** (edge to edge, swipe, tap for full screen).
   - Catalogue rose: the catalogue's photos, as today, also when opened from Градина.
   - Her own rose: her photos, the starred one first, then the newest first. With no photos, the line drawing as today.
2. **Name**, registration and synonyms (catalogue roses), or „Моя роза“ (her own); the chips.
3. **The list buttons** (heart, Искам я, Имам я), as today.
4. **„За розата“.**
   - Catalogue rose: the collapsible sections Описание and Характеристики (open by default) and Грижи (closed), as today.
   - Her own rose: her description, class and colours, with „Редактирай“ and „Изтрий“, as today.
5. **The list's card**, when the rose is in Имам я or Искам я, on a page opened from Градина (as before).
6. **„Мои снимки“**, when she has photos of the rose or can add them, on a page opened from Градина only. A page opened from Каталог shows neither the card nor „Мои снимки“ (the author's choice after PR 1).
7. **„Бележки“**, as today.
8. **Съвети, Награди, Връзки, Права за снимките** (catalogue roses), as today, collapsible. For her own rose: Съвети for its class.

**Lines between sections.** Sections are separated in one consistent way, with no doubled or stray lines. This fixes the two lines between the last note and „За розата“.

**„Този месец“** keeps its place among the sections it has today.

### The list's card: a summary and an edit sheet

- **„Моето растение“ (Имам я)**
  - The card shows what she filled in: planted on, where, from where. Empty fields are not shown.
  - With nothing filled in, it shows one line, „Добави подробности“.
  - **The planting day shows only once she sets it** (the author's choice after PR 1). Adding a rose to Имам я, „Купих я“ included, no longer sets it to that day. In the sheet an unset day reads „Избери ден“. Roses added earlier keep the day stored then, until she clears it.
- **„Искам я“**
  - The card shows the priority (stars), where to buy, the price and the note.
  - „Купих я“ stays on the card.
- **„Редактирай“** on the card opens a bottom sheet with the same fields as today's form, and „Запази“ and „Откажи“.
  - „Откажи“ asks first when something changed („Да откажа ли промените?“), like the note editor.
  - Fields are saved on „Запази“, no longer as she leaves each field.
- The sheet slides, keeps focus inside and closes with Escape, like the other sheets (`docs/specs/polish.md`).

### Photos in „Добави роза“ and „Редактирай“ (her own roses)

- The sheet for adding or editing her own rose gets a „Снимки“ field with „+ Снимка“. It opens the phone's picker (camera or gallery) with several photos at once.
  - Up to 10 photos are picked in the sheet at a time. More can be added later from the page.
- Each picked photo shows as a thumbnail with:
  - a × that removes it from the sheet;
  - a star „Основна снимка“ that makes it the main photo.
- The first photo picked is the main one until she stars another.
  - On a rose that already has photos („Редактирай“), the main photo she has stays; a picked photo becomes the main one only if she stars it in the sheet (the author's choice during PR 3).
- **Saving.** Photos are resized in the browser (longest side 1600 px, WebP) and saved on „Запази“ through the existing upload queue. They show „чака връзка“ while offline, as „Мои снимки“ do today.
- „Откажи“ with picked photos asks first, as with any other change.

### „Мои снимки“

- **Who can add and remove photos**
  - Her own roses: in any list (Имам я, Искам я, Любими).
  - Catalogue roses: only while in Имам я, as today. Out of Имам я, their photos still show but can't be changed.
- **Removing.** Each thumbnail has a ×, as large as a touch target needs (48 px), at its corner; thumbnails stand three across, so the × stays clear of the thumbnail's middle, which opens the photo (the author's choice after PR 2). Tapping it removes the photo at once with the toast „Снимката е изтрита · Отмени“, as the full-screen view does today.
  - „Изтрий снимката“ in the full-screen view stays.
- **Starring.** The full-screen view gets a star button „Основна снимка“, which makes the photo shown the main one.
  - The main photo is marked with a small star on its thumbnail, and comes first in the gallery.

### The main photo

- **Where it shows**
  - On the rose's card in Градина, for her own roses and catalogue roses alike.
  - At the top of her own rose's page. A catalogue rose's page top stays the catalogue gallery.
- **Until she stars one,** her newest photo is used, as today.
- **When the main photo is deleted,** the newest remaining photo takes its place. When none is left, her own rose shows the drawing, and a catalogue rose's card shows the catalogue picture.
- **The photo move between card and page** (`docs/specs/polish.md`) follows the rule in place: it runs only when card and page show the same picture.
  - For her own rose, the main photo on the card and on the page's top is the same picture, so it moves.

### Каталог: „50 рози“

The count stands on its own line under the chip row, so it is never cut off or scrolled away. It still updates as she searches and filters (`role="status"`).

## Data

- **Firestore `users/{uid}/photos/{photoId}`** (the „Мои снимки“ gallery, `docs/specs/notes.md`) also holds her own roses' photos, with `customRoseId`, as it can today.
  - New optional field: `main: true` on at most one photo of a rose.
  - Starring a photo sets it and clears it on the rose's other photos, in one batched write.
- **The security rules** allow the `main` field (boolean). Her own roses' photos can be written whichever list the rose is in. The app decides which lists may change photos; the rules check only the owner and the fields.
- **The backup file** (`backup.ts`) carries `main` on photo records. The file's `version` stays 1: `main` is optional, so older files still import.
- Deleting her own rose still deletes its photos, notes and entries, as today.
- **Storage:** nothing new. Same paths, sizes and rules.

## Offline and other devices

- **Offline:** photos picked in the sheet wait in the upload queue and upload when the network returns. Starring, removing and saving the list's fields work offline through the user store and sync later.
- **Other devices:** a starred photo, a removed photo and edited fields appear on her other devices, like the rest of her data.

## Texts (Bulgarian)

New: „Снимки“, „Основна снимка“, „Добави подробности“, „Избери ден“, „Махни снимка 1“, „Махни снимка 2“ and so on (the ×'s label, numbered like the note editor's), „Редактирай“ on the list's card, „Запази“, „Откажи“. The rest are today's texts.

## Tests

- **Playwright scenarios in Bulgarian**
  - Adding her own rose with two photos, starring the second: her card in Градина and her page's top show it.
  - Removing a photo with the × and bringing it back with „Отмени“.
  - Her own rose in Искам я can get and lose photos. A catalogue rose out of Имам я can't.
  - The rose page's order: „За розата“ before the list's card, „Мои снимки“ and „Бележки“.
  - The list's card: the summary, then „Редактирай“, changing a field, „Запази“. „Откажи“ after a change asks first.
  - „50 рози“ visible in full on the phone.
  - The axe check on the new sheets and the rose page in both themes.
- **Vitest**
  - Which photo is the main one: starred, else newest, else none.
  - Starring clears the other star.
  - The backup with and without `main`.
  - The rules' tests for `main` and for her own roses' photos in any list.

## Pull requests

1. **The rose page:** the new order, the list's summary card with its edit sheet, the consistent lines between sections, and „50 рози“ on its own line.
2. **Her own roses' photos:** the „Снимки“ field in „Добави роза“ and „Редактирай“, her photos at the top of her own rose's page, „Мои снимки“ in any list for her own roses, and the × on thumbnails.
3. **The main photo:** the star in the sheet and in the full-screen view, `main` in Firestore, the rules and the backup, and the main photo on cards and the page top.

## Out of scope

- Reordering photos by dragging.
- Her photos at the top of a catalogue rose's page.
- „Мои снимки“ for catalogue roses outside Имам я.
- Editing or cropping photos.
- Captions on photos.
