#!/usr/bin/env bash
# The one way to verify a change. CI, the agent Stop hook and people all run this.
#   tools/check.sh          everything: fast checks, then the emulator tests, the build and the browser tests
#   tools/check.sh fast     no browser: commit checks, lint, type check, unit tests (seconds)
# BASE=<ref> compares the branch with another base (default origin/main).
# Steps for the app run once package.json defines the npm script; add new steps here, not in CI.
set -euo pipefail
cd "$(dirname "$0")/.."
mode="${1:-all}"; base="${BASE:-origin/main}"
step() { printf '\n== %s\n' "$1"; }
has_script() { [ -f package.json ] && node -e "process.exit(require('./package.json').scripts?.['$1'] ? 0 : 1)"; }
run_script() { if has_script "$1"; then step "$2"; npm run --silent "$1"; fi; }

if git rev-parse -q --verify "$base" >/dev/null; then
  step "Commits since $base";                         node tools/checks/commits.js "$base"
else
  echo "warning: $base not found, skipping commit checks (git fetch origin main)" >&2
fi
run_script lint       'Lint'
run_script check      'Type check (svelte-check)'
run_script test:unit  'Unit tests (Vitest)'
[ "$mode" = fast ] && exit 0

run_script test:emulator 'Security rules and user store (Firebase emulator)'
run_script build:data 'Catalogue data (build:data)'
run_script build      'Build'
run_script test:e2e   'Behaviour tests (Playwright)'
