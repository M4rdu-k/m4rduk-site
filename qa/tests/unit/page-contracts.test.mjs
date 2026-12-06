import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Every assertion below is grounded in a fact measured from these files by
// tools/audit.py or read directly from the markup. Nothing is assumed.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const read = (f) => readFileSync(path.join(root, f), "utf8");

const html = read("index.html");
const css = read("styles.css");
const js = read("main.js");

const depths = [...html.matchAll(/data-depth="(\d+)"/g)].map((m) => Number(m[1]));
const iframes = [...html.matchAll(/<iframe\b[^>]*>/g)].map((m) => m[0]);
const blankLinks = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((m) => m[0]);
const headings = [...html.matchAll(/<(h[1-6])\b/g)].map((m) => Number(m[1][1]));

test("depth values stay inside the documented range and stay varied", () => {
  assert.ok(depths.length >= 6 && depths.length <= 16, `planes: ${depths.length}`);
  for (const d of depths) assert.ok(d >= 4 && d <= 140, `depth ${d}px outside 4-140`);
  const back = Math.min(...depths);
  const front = Math.max(...depths);
  assert.ok(front / back >= 4, `depth range too flat: ${back} to ${front}`);
});

test("embeds are click-to-load posters, not iframes at load", () => {
  assert.equal(iframes.length, 0, `iframes present at load: ${iframes.length}`);

  const facades = [...html.matchAll(/<button class="video-play"[^>]*>/g)].map((m) => m[0]);
  assert.equal(facades.length, 1, `video facades: ${facades.length}`);
  for (const tag of facades) {
    assert.match(tag, /data-id="[A-Za-z0-9_-]{11}"/, "facade without a video id");
    assert.match(tag, /data-title="[^"]+"/, "facade without a title for the player");
    assert.match(tag, /aria-label="Play [^"]+"/, "facade without a play label");
  }

  const posters = [...html.matchAll(/<img src="https:\/\/i\.ytimg\.com[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert.equal(posters.length, 1, `posters: ${posters.length}`);
  for (const tag of posters) {
    assert.match(tag, /loading="lazy"/, "poster without lazy loading");
    assert.match(tag, /width="\d+" height="\d+"/, "poster without intrinsic size (CLS risk)");
  }

  assert.match(js, /youtube-nocookie\.com\/embed/, "JS does not build the privacy-friendly player URL");
});

test("new-tab links carry noopener", () => {
  assert.equal(blankLinks.length, 4, `target=_blank links: ${blankLinks.length}`);
  for (const tag of blankLinks) {
    assert.match(tag, /rel="[^"]*noopener/, `unsafe target=_blank: ${tag.slice(0, 60)}`);
  }
});

test("asset URLs are versioned and in step", () => {
  const cssV = html.match(/styles\.css\?v=(\d+)/)?.[1];
  const jsV = html.match(/main\.js\?v=(\d+)/)?.[1];
  assert.ok(cssV, "stylesheet not versioned");
  assert.ok(jsV, "script not versioned");
  assert.equal(cssV, jsV, `version drift: css v${cssV}, js v${jsV}`);
});

test("one h1 and no skipped heading levels", () => {
  assert.equal(headings.filter((h) => h === 1).length, 1);
  let prev = 0;
  for (const level of headings) {
    if (prev) assert.ok(level <= prev + 1, `heading jump h${prev} to h${level}`);
    prev = level;
  }
});

test("no inline event handlers", () => {
  assert.doesNotMatch(html, /\son[a-z]+="/i, "inline handler found");
});

test("no third-party scripts", () => {
  assert.doesNotMatch(html, /<script[^>]+src="https?:\/\//, "external script found");
});

test("reduced motion is handled in CSS and in JS", () => {
  assert.match(css, /prefers-reduced-motion/, "no CSS block");
  assert.match(js, /prefers-reduced-motion/, "no JS branch");
  assert.match(css, /scroll-behavior:\s*auto/, "smooth scroll not disabled under reduced motion");
});

test("one animation loop", () => {
  const calls = js.match(/requestAnimationFrame/g) ?? [];
  assert.equal(calls.length, 2, `expected 2 call sites (1 loop), found ${calls.length}`);
});

test("keyboard affordances exist", () => {
  assert.match(html, /class="skip"[^>]*href="#top"/, "skip link missing");
  assert.equal((css.match(/:focus-visible/g) ?? []).length >= 2, true, "focus-visible rules missing");
  assert.match(css, /\.skip\b/, "skip link not styled");
});

test("payload stays inside the budget", () => {
  const total = [html, css, js]
    .reduce((n, src) => n + gzipSync(Buffer.from(src), { level: 9 }).length, 0);
  const kb = total / 1024;
  assert.ok(kb < 100, `gzipped payload ${kb.toFixed(1)} KB over the 100 KB budget`);
});
