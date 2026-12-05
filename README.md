# M4RDUK — site

The page: a depth-driven parallax portfolio for M4RDUK — software developer, growth hacker, gamer and music producer.

Plain HTML, CSS and JavaScript. No build step, no framework, no runtime dependencies: three files and a worker that adds security headers.

## Structure

```
index.html     markup (one document, five sections)
styles.css     all styling, reduced-motion rules at the end
main.js        pointer + scroll parallax engine, golden-ratio spiral, click-to-load embeds
worker.js      optional edge worker that adds the security-header policy
manifest.json  deployment manifest for the Freebuff Sites host
qa/            the six-gate harness (unit, e2e, UI, performance, security)
```

## Run it locally

```bash
python3 -m http.server 4173      # then open http://127.0.0.1:4173
```

## The six gates

Every build is measured, and a gate only counts when it actually ran.

```bash
cd qa && npm install && npx playwright install chromium && cd ..
bash qa/verify.sh
```

| Gate | Tool | What it proves |
|---|---|---|
| 1. CI/CD | GitHub Actions | the workflow runs on every push (`.github/workflows/delivery.yml`) |
| 2. Unit | `node --test` | depth range, facade markup, noopener, asset versions, heading order, no third-party scripts, payload budget |
| 3. End-to-end | Playwright | page loads clean, nav reaches every section, posters load a player only on click, CTA works |
| 4. UI / a11y | Playwright + axe | zero WCAG 2.1 AA violations in this document, skip link, visible focus, reduced motion, no overflow at 360/768/1440, 44px tap targets |
| 5. Performance | Lighthouse (mobile, throttled) | LCP ≤ 2500ms, CLS ≤ 0.1, score ≥ 90, weight ≤ 500KB |
| 6. Security | gitleaks + semgrep + curl | no leaked secrets, no SAST findings, no HTML-injection sinks, live security headers present |

Current numbers on the deployed build: Lighthouse 100 / 100 / 100, LCP 1.2s, CLS 0, 91KB total, 5 requests.

Optional scanners used by gate 6 (both free): `gitleaks` and `semgrep` (`python3 -m pip install semgrep`). The gate reports them as skipped if they are missing rather than pretending to pass.

## Deploying

- **GitHub Pages**: `.github/workflows/pages.yml` publishes `index.html`, `styles.css` and `main.js` on every push to `main`. Enable it once under Settings → Pages → Source: GitHub Actions.
- **Freebuff Sites**: `worker.js` + `manifest.json` are the deployment pair; the worker serves the static files and adds `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and HSTS. Note that GitHub Pages cannot set response headers, so a Pages deployment gets the page without that policy.

## Custom domain (CNAME)

For GitHub Pages, put the domain in a file named `CNAME` at the repository root (a single line, no protocol, for example `m4rduk.com`), then at your DNS provider point the domain at GitHub:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | m4rdu-k.github.io |

Then enable **Enforce HTTPS** in Settings → Pages. The `CNAME` file is deliberately not committed yet — it needs the real domain, and a placeholder would break the Pages build.

If you host on Freebuff Sites instead, the domain is added in the Sites panel, which gives you the exact DNS record to paste; no `CNAME` file is involved on that host.

## Licence

MIT — see [LICENSE](LICENSE).
