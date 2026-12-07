#!/usr/bin/env bash
# Gate 6: security proof. Everything free; nothing leaves the machine except
# the header check against the deployed URL you already own.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
FAIL=0

echo "-- 1. dependency audit (npm) --"
if [ -f package.json ]; then
  npm audit --omit=dev --audit-level=high || FAIL=1
else
  echo "no package.json: the page ships zero runtime dependencies"
fi

echo "-- 2. secrets in the working tree and git history --"
if command -v gitleaks >/dev/null 2>&1; then
  gitleaks dir . --no-banner --redact -v --exit-code 1 || FAIL=1
else
  echo "gitleaks not installed; documented patterns keep it out of scope:"
  echo "  install: brew install gitleaks | or download the release binary"
fi
# Fallback that always runs: obvious key shapes in the shipped files.
if grep -nE '(AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{36}|BEGIN [A-Z ]*PRIVATE KEY)' \
   index.html styles.css main.js 2>/dev/null; then
  echo "FAIL: possible secret in shipped files"; FAIL=1
else
  echo "no key-shaped strings in the shipped files"
fi

echo "-- 3. static analysis (SAST) --"
if command -v semgrep >/dev/null 2>&1; then
  # missing-integrity is excluded on purpose: it guards files fetched from a
  # third-party host, and this page has none. Its stylesheet and script are
  # same-origin files served with this build, and the favicon is an inline
  # data: URI, so a hash could not add protection to either.
  semgrep scan --config auto --error --quiet \
    --exclude-rule html.security.audit.missing-integrity.missing-integrity || FAIL=1
else
  echo "semgrep not installed (pip install semgrep); skipped"
fi

echo "-- 4. untrusted data sinks --"
if grep -nE '(innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function)' main.js; then
  echo "review the sinks above: untrusted data must never reach them"
else
  echo "no HTML-injection sinks in main.js"
fi

echo "-- 5. live response headers --"
URL="${SECURITY_URL:-https://m4rduk-76cyzx.freebuff.site/}"
if command -v curl >/dev/null 2>&1; then
  HEADERS="$(curl -sSI "$URL" | tr -d '\r')"
  echo "$HEADERS" | sed -n '1p'
  for h in content-security-policy x-content-type-options referrer-policy \
           strict-transport-security permissions-policy; do
    if echo "$HEADERS" | grep -qi "^$h:"; then
      echo "present: $h"
    else
      echo "MISSING: $h"; FAIL=1
    fi
  done
else
  echo "curl unavailable; header check not run"
fi

echo "-- 5b. Cloudflare allowlist still in the live CSP --"
# The free visitor counter needs script-src static.cloudflareinsights.com and
# connect-src cloudflareinsights.com. A refactor that rewrites the CSP must not
# drop them silently, and a wildcard must never be the way they are restored.
CSP="$(echo "$HEADERS" | grep -i '^content-security-policy:' | sed 's/^[^:]*:[[:space:]]*//' | tr -d '\r')"
if [ -z "$CSP" ]; then
  echo "FAIL: no content-security-policy header, so the allowlist cannot be present"
  FAIL=1
else
  for host in "https://static.cloudflareinsights.com" "https://cloudflareinsights.com"; do
    if printf '%s' "$CSP" | grep -qF "$host"; then
      echo "allowlisted: $host"
    else
      echo "FAIL: CSP no longer allows $host — the free visitor counter would be blocked"; FAIL=1
    fi
  done
  if printf '%s' "$CSP" | grep -qE '\*\.cloudflare(insights)?\.com|https?://\*'; then
    echo "FAIL: CSP uses a Cloudflare wildcard; the allowlist must stay exact hosts"; FAIL=1
  fi
  case "$CSP" in *"'unsafe-inline'"*|*"'unsafe-eval'"*)
    echo "FAIL: CSP gained 'unsafe-inline'/'unsafe-eval' alongside the allowlist"; FAIL=1;;
  esac
fi

echo "-- 5c. Cloudflare allowlist still declared in worker.js (pre-deploy) --"
# 5b only reads the deployed header, so a dropped host looks healthy until the
# next deploy. This reads the source instead. Comment lines are stripped first:
# the file explains the allowlist in prose, and prose must not satisfy a check.
if [ ! -f worker.js ]; then
  echo "FAIL: worker.js is missing, so the CSP has no source of truth"; FAIL=1
else
  SOURCE="$(grep -vE '^[[:space:]]*//' worker.js)"
  for pair in \
    "script-src|https://static.cloudflareinsights.com" \
    "connect-src|https://cloudflareinsights.com"; do
    directive="${pair%%|*}"
    host="${pair#*|}"
    line="$(printf '%s\n' "$SOURCE" | grep -E "^[[:space:]]*\"$directive " || true)"
    if printf '%s' "$line" | grep -qF "$host"; then
      echo "declared: $directive $host"
    else
      echo "FAIL: worker.js $directive no longer declares $host — the free visitor counter would be blocked once deployed"; FAIL=1
    fi
  done
  if printf '%s\n' "$SOURCE" | grep -qE '\*\.cloudflare(insights)?\.com|https?://\*'; then
    echo "FAIL: worker.js CSP uses a Cloudflare wildcard; the allowlist must stay exact hosts"; FAIL=1
  fi
  if printf '%s\n' "$SOURCE" | grep -qE "'unsafe-inline'|'unsafe-eval'"; then
    echo "FAIL: worker.js CSP gained 'unsafe-inline'/'unsafe-eval'"; FAIL=1
  fi
fi

echo "-- 6. third-party surface --"
echo "iframes at load: $(grep -c '<iframe' index.html) (players load only on click)"
echo "click-to-load posters: $(grep -c 'class=\"video-play\"' index.html)"
echo "external scripts: $(grep -c '<script[^>]*src="http' index.html)"

if [ "$FAIL" -ne 0 ]; then
  echo "SECURITY GATE FAILED"
  exit 1
fi
echo "security gate passed (with the skips noted above)"
