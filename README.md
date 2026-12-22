# Розов атлас

An installable phone web app, in Bulgarian, about roses: a catalogue of rose varieties, guides for planning and growing them, and personal lists with notes.

- **Use it:** https://factor5.github.io/rose-atlas/ — on Android, open it in Chrome and choose "Add to Home screen" (or "Install app"). It works offline after the first visit.
- **Plan and roadmap:** [docs/plan.md](docs/plan.md), with the rose data and picture sources in its Part 2.
- **Rules for contributors and agents:** [CLAUDE.md](CLAUDE.md).

## What works now

Milestone 1, the foundation: the app installs and works offline, follows the phone's light or dark theme (with a switch in Профил), and has its five tabs (Открий, Каталог, Градина, Съвети, Профил) with empty screens.

Milestone 2, the catalogue data: 50 roses (modern, David Austin English roses, ADR winners, old garden roses and species, among them the Kazanlak rose and the white oil rose), with openly licensed photos from Wikimedia Commons and Bulgarian texts still to be proofread.

Milestone 3, the catalogue screens ([spec](docs/specs/catalogue-ui.md)): Каталог shows every rose as a card; a rose's page has its photos (swipe, tap for full screen, pinch to zoom), facts, care notes, awards, links and photo credits; Профил → „Снимки и права“ lists the author and licence of every photo. Photos you have looked at stay available offline. The heart and list buttons are greyed out until sign-in arrives in milestone 4. Search finds a rose as you type, by its Latin name, a Bulgarian spelling, a synonym or its breeder, and the roses can be sorted by name, year or fragrance; „Филтри“ opens a sheet to narrow the roses by class, colour, fragrance, height, flowering, growth habit, shade, disease resistance, award, breeder and year, with the count shown as you choose; the Цвят, Клас and Аромат chips open it at their group. The chosen filters stay above the roses, each one removable, with „Изчисти всички“. The search, filters and sort stay while the app is open.

## Develop

Needs Node 22 (`.nvmrc`).

```sh
npm ci
npm run dev          # http://localhost:5173/rose-atlas/
tools/check.sh       # everything CI runs: commit checks, lint, types, unit and behaviour tests, build
tools/check.sh fast  # without the browser tests
```

Catalogue data (see [docs/specs/catalogue-data.md](docs/specs/catalogue-data.md)):

```sh
npm run build:data                          # data/ → public/data/catalogue.json and DATA-LICENSES.md, offline
npm run fetch:data                          # refresh data/sources/ from Wikidata and Commons (network; commit the result)
npm run fetch:data -- find "Rosa 'Peace'"   # look up a rose's Wikidata id
npm run fetch:data -- files "Rosa canina"   # list a Commons category's images and licences, to pick from
```

Behind an HTTPS proxy, run `fetch:data` with `NODE_USE_ENV_PROXY=1`.

Tests are described in [tests/README.md](tests/README.md). App icons are rendered from `public/favicon.svg` with `node tools/icons.mjs`.

## Licences

Code under MIT. Fonts (Cormorant Garamond, Inter, Great Vibes) under the SIL Open Font License, bundled through Fontsource. Catalogue text under CC BY 4.0; each catalogue image keeps its own licence, listed in [DATA-LICENSES.md](DATA-LICENSES.md) and in the app (Профил → „Снимки и права“).
