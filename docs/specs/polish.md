# Spec: Polish

Status: agreed, 2026-12-24. Roadmap item: **Roadmap for Claude Code → 7. Polish and grow** (the first part: animations, empty states, accessibility pass, the Lighthouse check; the catalogue's growth to 200 roses and the first "More ideas" come later, each with its own spec).

## Why

Milestones 1 to 6 built every screen of version 1. This part makes them pleasant and dependable to use: calm motion where she touches the app, a way out of every empty or failed screen, an accessibility check that keeps working after this PR, and the plan's Lighthouse target ("Lighthouse PWA and accessibility scores of 90 or more") checked automatically. The plan's "UI design" (Motion, Accessibility, Empty states) already describes the look; this spec adds what the author decided on top of it.

## Decisions from the author's Q&A

- **Motion: the plan's two animations, plus sheets, the toast and screen fades.** The author chose the liveliest of the three options offered.
- **Empty states: a button where it helps**, not on every one; screens that already have a button keep it.
- **Accessibility: an automatic check in the tests (axe) plus fixes by hand.**
- **Lighthouse: a separate CI workflow, run only when needed**, decided automatically from the files a PR changes, and startable by hand. A score under the target fails that check on the PR (90 for Accessibility and Best practices, 75 for Performance; see "Lighthouse"). It is not part of `tools/check.sh`.
- **Five pull requests** (see below): four, and a fifth after PR 3 for the answers decided then; the two new test packages come on their own, as CLAUDE.md requires for tool versions.

## Motion

Every animation below is skipped when the phone's "reduce motion" setting is on (`prefers-reduced-motion: reduce`; `src/app.css` already shortens all animations and transitions to nothing then). Durations come from two new tokens in `src/app.css`: `--motion-short` (150 ms) and `--motion-medium` (250 ms).

- **Card to rose page.** Opening a rose from its card (Каталог, Градина, Открий's rows, a guide's "Рози по темата") moves the card's photo into the rose page's top photo; going back moves it back. Only when the two are the same picture: from a card in Градина that shows her own photo the page opens with the fade, and going back after swiping the gallery to another photo uses the fade too (decided after PR 3, below). Built on the browser's View Transitions; a browser without them opens the page at once.
- **Heart bloom.** Tapping „Любими“ to add a rose: the heart grows a little and settles (`--motion-medium`); removing it has no animation.
- **Sheets** (filters, „Място“, the note editor, the custom rose sheet, the list menu): slide up from the bottom over a fading backdrop when they open, and back down when they close.
- **Toast** ("Добавена в Искам я · Отмени"): slides up above the tab bar and fades out when it goes.
- **Screen fades.** A short cross-fade (`--motion-short`) on every screen change: switching tabs, opening or leaving a rose page (her own roses' too), a guide, the calendar or „Снимки и права“, and leaving the welcome screen. When a rose is opened from its card, the card-to-photo transition takes the place of the fade.
- Nothing else moves: no animated lists, no parallax, no animation on load.

## Empty and failed screens

Every one keeps the rose drawing and its sentence (`EmptyState`). The button under it:

| Screen | Sentence (as today) | Button |
|---|---|---|
| Каталог, nothing matches | "Няма рози, които отговарят на търсенето и филтрите." | „Покажи всички“ (as today, moved into the empty state) |
| Градина, a list is empty | "Още нямаш … рози." | „Разгледай каталога“ (as today) |
| Градина, signed out | "Влез, за да виждаш…" | the Google button (as today) |
| Градина, list search finds nothing | "Няма рози в списъка, които отговарят на търсенето." | „Изчисти търсенето“: empties the search field |
| Дневник, no notes at all | "Още нямаш бележки…" | „Разгледай каталога“ (as today) |
| Дневник, none of the chosen type | "Няма бележки от избрания вид." | „Покажи всички“: clears the type filter |
| Rose page, no notes yet | "Още няма бележки за тази роза." | none: the „Бележка“ button is already next to it |
| A rose that isn't in the catalogue | "Тази роза не е в каталога." | „Към каталога“ |
| An unknown guide | "Няма такъв съвет." | „Към съветите“ (as today, moved into the empty state) |
| Каталог, Градина, Съвети or Открий failed to load | "… Провери връзката и опитай пак." | „Опитай пак“: loads the data again, without reloading the page; a failed load is not remembered, so a second try really asks again |

## Accessibility

- An **axe** check (the open-source `@axe-core/playwright`, pinned) runs in a Playwright scenario on each screen, in light and dark themes, on the phone and the desktop window, and fails on any violation of WCAG 2.1 A and AA rules. Screens checked: Открий, Каталог, the filter sheet, a rose page, Градина signed out and with a list, Дневник, the note editor, Съвети, a guide, the calendar, Профил, „Място“, „Снимки и права“, the welcome screen.
- The pass fixes what axe finds and checks by hand what it can't: the plan's text contrast of at least 4.5:1 in both themes (also for muted text on cards and the green tip card), 48 px touch targets, a label on every icon button, a visible focus ring, headings in order on each screen, the sheets' focus kept inside while open and returned to the button that opened them, and Escape closing a sheet on the desktop.
- A rule that can't be fixed yet is turned off for that one place in the check, with a comment saying why; never for the whole app.

## Lighthouse

- A separate GitHub Actions workflow, `.github/workflows/lighthouse.yml`, builds the app as `tools/check.sh` does, serves it with `vite preview`, and runs Lighthouse (pinned) with its phone settings on Открий, Каталог and a rose page.
- It fails when Accessibility or Best practices is under 90, or Performance under 75, on any of them; it uploads the reports to the run. (Newer Lighthouse versions have no separate PWA score, so these three replace the plan's "PWA and accessibility".)
- **Why Performance is 75** (the author's choice, 2026-12-24, after PR 4's measurements): Performance came out at 80–88 on the three pages, held back by the web fonts (the text appears at about 4 s under Lighthouse's slow-4G phone simulation; without the fonts the pages scored 95–98). Reaching 90 would mean fewer font weights, no Great Vibes, or system fonts on the first visit, and the author kept the fonts as they are. 75 sits a few points under the lowest score, so run-to-run noise doesn't fail it, while a real slowdown, such as a large library on the first screen, still does. Accessibility and Best practices were 100.
- **When it runs:** on a pull request that changes what the phone loads: `src/`, `public/`, `index.html`, `vite.config.ts`, `package.json`, `package-lock.json` or `data/curated/` (the catalogue's size counts); not on one that only changes docs, tests or tools. It can also be started by hand from the Actions tab (`workflow_dispatch`).
- Open-Meteo, Commons and Firebase are not reached: the run serves the app with the emulator build or blocks those hosts, so the scores depend only on the app.

## Data

Nothing new is stored: no catalogue, Firestore or Storage changes.

## Offline and other devices

Nothing changes. Animations are CSS and the browser's View Transitions, with no new files to cache; „Опитай пак“ offline fails again and shows the same screen.

## Texts (Bulgarian)

New: "Изчисти търсенето", "Покажи всички" (Дневник), "Към каталога", "Опитай пак". The rest are today's texts.

## Tests

- Playwright scenarios in Bulgarian: the axe check on each screen above in both themes; „Изчисти търсенето“, „Покажи всички“ in Дневник, „Към каталога“ and „Опитай пак“ (the catalogue answered by a test route that fails once, then succeeds); a sheet closing with Escape and focus returning to its button on the desktop.
- Motion is not tested frame by frame. The scenarios run with reduce motion on, so no scenario waits on an animation; one scenario checks that with reduce motion off a sheet still opens and closes.
- Vitest: the data stores forget a failed load (so „Опитай пак“ asks again); whether a screen change moves the photo or fades: the move only when the card's photo and the rose page's shown photo are the same picture (decided after PR 3).
- After PR 3: „Опитай пак“ in Градина, in a scenario like Каталог's.
- The Lighthouse workflow is its own check, as above.

## Pull requests

1. **The two test packages**: `@axe-core/playwright` and `lighthouse`, pinned in `package.json` and `package-lock.json`, nothing else.
2. **Accessibility**: the axe scenario and the fixes it and the hand check need.
3. **Animations and empty states**: the motion tokens, the transitions above, the buttons in the empty and failed screens, and their scenarios.
4. **Lighthouse**: the workflow and whatever fixes it needs to reach the targets on all three pages.
5. **Follow-up to PR 3** (decided after PR 3, below): the fade in place of the photo move from a card with her own photo and after swiping the gallery, and „Опитай пак“ in Градина.

## Out of scope

- New illustrations; the empty states keep the existing rose drawing.
- Haptic feedback or sounds.
- Animations beyond the list above.
- Growing the catalogue to 200 roses, care reminders, the bloom diary and the garden map (the rest of milestone 7).
- Lighthouse in `tools/check.sh` or on every PR.

## Decided after PR 3

Left open after PR 3 and decided by the author on 2026-12-24, after trying it on the phone; the sections above say what was chosen. Answers 2 to 4 change the app and are built in PR 5 (2026-12-24).

1. **Where the screen fade runs.** It runs on every screen change, so also on „Снимки и права“, her own rose pages and leaving the welcome screen. The spec lists only tabs, rose pages, guides and the calendar. Keep it everywhere, or limit it to those? **Decided: everywhere.** No code change.
2. **The photo move from Градина's cards.** Those cards show her own latest photo, so the move there goes from her photo to the rose page's catalogue photo, two different pictures. Keep it, or show no move (only the fade) from a card with her own photo? **Decided: only the fade from a card with her own photo**; cards with the catalogue photo keep the move.
3. **Which photo flies back after swiping.** If she swiped the rose page's gallery to another photo, that photo flies back to the card, not the first one (the card's photo). Keep it, or always move the first photo back? **Decided: the fade.** Going back with the first photo showing still moves it into the card; going back from another photo uses only the fade.
4. **„Опитай пак“ in Градина.** When the catalogue fails to load there, Градина shows the same "Провери връзката и опитай пак" sentence as Каталог, but no button; the table above doesn't list Градина. Add „Опитай пак“ there too? **Decided: yes**, the same button as in Каталог.
