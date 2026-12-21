---
name: ship
description: Finish a change in the rose-atlas (Розов атлас) repo - docs, full checks, commits in house style, push to the task branch. Use when the work for a task is done.
---

1. Confirm you are on the task's own branch, not `main` or a fixed `ccr-…` branch (otherwise run `/new-task` and move your changes).
2. Update in the same PR: every visible text in Bulgarian in `src/bg.json`; BDD scenarios or unit tests for every behaviour change (no fixed waits); the roadmap in `docs/plan.md` (mark the milestone or item done, with the date and the spec link) when a feature is finished; the README's user-facing text if the behaviour is visible.
3. Run `tools/check.sh` (or `tools/check.sh fast` for docs only). Fix failures; never skip, disable or weaken a test or check. If one cannot pass, stop and report it with the output.
4. Commit with house-style subjects (CLAUDE.md, "Git and pull requests"): docs-only parts as `docs: …`, test-only fixes as `tests: …`.
5. `git push -u origin <branch>`. If the push is rejected, stop and ask; never force-push or merge.
6. Open a PR only if the author asked. Fill in `.github/pull_request_template.md`. Say what to try on the phone: you can't judge how it feels.
