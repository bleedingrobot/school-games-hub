#!/usr/bin/env bash
# Runs the tests a change can affect, not all ~1,100 (21 Dec 2026: GitHub Actions minutes cost too much to run every
# test on every push). Used by "Site checks", "Test and publish" and `npm run test:changed`.
#   1. vitest --changed: every test file that imports, directly or not, a file changed since BASE. A change to
#      package-lock.json, vite.config.ts, vitest.slow.ts or src/test-setup.ts runs them all (forceRerunTriggers).
#   2. Tests that read files straight from disk (migrations, voice lines, pictures, the test budget, the ladder guard):
#      vitest can't see what those depend on, so they always run. They take about 20 seconds.
# With no BASE (or one git doesn't know) every test runs. The weekly "Full tests" run catches anything this misses.
# Usage: scripts/ci-tests.sh [<base commit>]
set -euo pipefail
base="${1:-}"
export TESTS=all

if [ -z "$base" ] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  echo "No base commit, so every test runs."
  exec npx vitest run
fi

echo "Tests touched by changes since ${base:0:9}:"
# TEMPORARY (finding the crash): the website tests four times over, to catch the worker dying and its reason.
export NODE_OPTIONS="--import $PWD/scripts/vitest-worker-errors.mjs --trace-exit"
bad=0
for i in 1 2 3 4; do echo "Round $i"; npx vitest run --project screens --changed "$base" --passWithNoTests || bad=1; done
exit $bad

echo "Tests that read files from disk (always run):"
mapfile -t disk < <(git grep -lE 'readFileSync|readdirSync|readFile\(|globSync|existsSync' -- '*.test.ts' '*.test.tsx')
npx vitest run "${disk[@]}"
