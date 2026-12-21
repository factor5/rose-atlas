#!/usr/bin/env bash
# SessionStart hook: start every session from the same state. What it prints is added to Claude's context.
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0
# cloud sessions: install the pinned dependencies once the app exists (a quick no-op when they already are)
if [ "${CLAUDE_CODE_REMOTE:-}" = true ] && [ -f package-lock.json ]; then
  if [ ! -d node_modules ] || [ package-lock.json -nt node_modules ]; then
    npm ci --no-audit --no-fund >/dev/null 2>&1 || echo 'warning: npm ci failed; run it by hand before testing.'
  fi
fi
git fetch -q origin main 2>/dev/null || echo 'warning: git fetch origin main failed; origin/main may be stale.'
branch="$(git branch --show-current)"
echo "Repository state: branch '${branch:-detached}', $(git rev-list --count HEAD..origin/main 2>/dev/null || echo '?') commit(s) behind origin/main, $(git status --porcelain | wc -l) uncommitted file(s)."
echo 'Rules: CLAUDE.md. Plan and roadmap: docs/plan.md. Each new task starts on a new branch from origin/main (skill /new-task). Verify with tools/check.sh.'
