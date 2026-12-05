#!/usr/bin/env bash
# Six delivery gates for the M4RDUK page. Free tools only.
# Usage: bash qa/verify.sh          (from the project root)
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/qa"
mkdir -p reports
FAIL=0
line() { printf '%-14s %s\n' "$1" "$2"; }
check() { if [ "$1" -ne 0 ]; then line "$2" "FAILED"; FAIL=1; else line "$2" "passed"; fi; }

echo "== Gate 1: CI/CD =="
if [ -f ../.github/workflows/delivery.yml ] && [ -f ../.github/workflows/pages.yml ]; then
  line "pipeline" "workflows present: delivery (gates) + pages (deploy)"
else
  line "pipeline" "NOT RUN (no workflow in .github/workflows)"
fi

echo "== Gate 2: unit =="
# Node's runner takes files or globs, not a bare directory.
node --test tests/unit/*.test.mjs 2>&1 | tail -20
check $? "unit"

echo "== Gate 3: end-to-end =="
npx playwright test tests/e2e/journeys.spec.mjs 2>&1 | tail -30
check $? "e2e"

echo "== Gate 4: UI / accessibility =="
npx playwright test tests/e2e/ui.spec.mjs 2>&1 | tail -30
check $? "ui"

echo "== Gate 5: performance =="
node perf/lighthouse.mjs 2>&1 | tail -25
check $? "performance"

echo "== Gate 6: security proof =="
bash security/scan.sh 2>&1 | tail -40
check $? "security"

echo
if [ "$FAIL" -eq 0 ]; then echo "ALL GATES PASSED"; else echo "ONE OR MORE GATES FAILED"; fi
exit "$FAIL"
