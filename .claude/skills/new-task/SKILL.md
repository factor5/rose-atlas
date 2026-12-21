---
name: new-task
description: Start any new task in the rose-atlas (Розов атлас) repo on a fresh branch from origin/main. Use at the start of every task that will change files, before the first edit.
---

1. `git status --porcelain`. If there are uncommitted changes that are not yours, stop and ask the author.
2. `git fetch origin main`.
3. Pick a short, descriptive kebab-case branch name for the task (`catalogue-filters`, `wish-list`, `fix-search-cyrillic`). Never reuse a branch that already had a PR merged; never reuse the session's fixed `ccr-…` branch.
4. `git switch -c <name> origin/main`.
5. Read what the task touches (see CLAUDE.md): the part of `docs/plan.md` it belongs to, `docs/specs/<feature>.md` if there is one, and `tests/README.md` (once it exists) before writing tests.
6. A new feature, or a behaviour change that neither `docs/plan.md` nor a spec decides? Run `/feature-spec` before writing code.
