// Performance gate: Lighthouse against the real page, mobile preset + throttling.
// Needs a Chrome binary: set CHROME_PATH, or let chrome-launcher find one.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const HERE = path.dirname(fileURLToPath(import.meta.url));

const PORT = 4174;
const URL = `http://127.0.0.1:${PORT}/`;

const ROOT = path.resolve(HERE, "../.."); // project root, where index.html lives
const server = spawn(
  "python3",
  ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", ROOT],
  { cwd: HERE, stdio: "ignore" },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(800);

let chrome;
try {
  chrome = await chromeLauncher.launch({
    chromePath: process.env.CHROME_PATH || undefined,
    chromeFlags: ["--headless", "--no-sandbox", "--disable-gpu"],
  });

  const result = await lighthouse(URL, {
    port: chrome.port,
    output: "json",
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    formFactor: "mobile",
    screenEmulation: { mobile: true, width: 390, height: 844, deviceScaleFactor: 3, disabled: false },
    throttling: { rttMs: 150, throughputKbps: 1638.4, cpuSlowdownMultiplier: 4 },
  });

  const { categories, audits } = result.lhr;
  const score = (c) => Math.round(categories[c].score * 100);
  const num = (id) => audits[id].numericValue;

  const report = {
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    lcp_ms: Math.round(num("largest-contentful-paint")),
    cls: Number(num("cumulative-layout-shift").toFixed(3)),
    tbt_ms: Math.round(num("total-blocking-time")),
    total_bytes: Math.round(num("total-byte-weight")),
    requests: audits["network-requests"]?.details?.items?.length ?? null,
  };

  mkdirSync("reports", { recursive: true });
  writeFileSync("reports/lighthouse.json", JSON.stringify(result.lhr, null, 2));
  console.log(JSON.stringify(report, null, 2));

  const failures = [];
  if (report.lcp_ms > 2500) failures.push(`LCP ${report.lcp_ms}ms > 2500ms`);
  if (report.cls > 0.1) failures.push(`CLS ${report.cls} > 0.1`);
  if (report.performance < 90) failures.push(`performance ${report.performance} < 90`);
  if (report.accessibility < 95) failures.push(`accessibility ${report.accessibility} < 95`);
  if (report.total_bytes > 500_000) failures.push(`weight ${report.total_bytes} > 500KB`);

  if (failures.length) {
    console.error("\nFAILED:\n" + failures.join("\n"));
    process.exitCode = 1;
  } else {
    console.log("\nperformance gate passed");
  }
} finally {
  if (chrome) await chrome.kill();
  server.kill();
}
