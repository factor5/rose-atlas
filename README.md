# Розов атлас

An installable phone web app, in Bulgarian, about roses: a catalogue of rose varieties, guides for planning and growing them, and personal lists with notes.

- **Use it:** https://factor5.github.io/rose-atlas/ — on Android, open it in Chrome and choose "Add to Home screen" (or "Install app"). It works offline after the first visit.
- **Plan and roadmap:** [docs/plan.md](docs/plan.md), with the rose data and picture sources in its Part 2.
- **Rules for contributors and agents:** [CLAUDE.md](CLAUDE.md).

## What works now

Milestone 1, the foundation: the app installs and works offline, follows the phone's light or dark theme (with a switch in Профил), and has its five tabs (Открий, Каталог, Градина, Съвети, Профил) with empty screens. The catalogue and the rest arrive in the next milestones.

## Develop

Needs Node 22 (`.nvmrc`).

```sh
npm ci
npm run dev          # http://localhost:5173/rose-atlas/
tools/check.sh       # everything CI runs: commit checks, lint, types, unit and behaviour tests, build
tools/check.sh fast  # without the browser tests
```

Tests are described in [tests/README.md](tests/README.md). App icons are rendered from `public/favicon.svg` with `node tools/icons.mjs`.

## Licences

Code under MIT. Fonts (Cormorant Garamond, Inter, Great Vibes) under the SIL Open Font License, bundled through Fontsource. Catalogue text and images will carry their own licences, listed in the app and in `DATA-LICENSES.md`.
