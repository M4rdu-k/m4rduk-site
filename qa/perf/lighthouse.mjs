// Performance gate: Lighthouse against the real page, mobile preset + throttling.
// Needs a Chrome binary: set CHROME_PATH, or let chrome-launcher find one.
//
// Shared CI runners are noisy: the same build can score 100 on one run and dip
// on the next. Three runs, judged on the median, keeps a single bad sample from
// deciding the gate. Every measurement is printed so nothing is hidden.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const HERE = path.dirname(fileURLToPath(import.meta.url));

const PORT = 4174;
const URL = `http://127.0.0.1:${PORT}/`;
const RUNS = Number(process.env.LH_RUNS || 3);

const ROOT = path.resolve(HERE, "../.."); // project root, where index.html lives
const server = spawn(
  "python3",
  ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "--directory", ROOT],
  { cwd: HERE, stdio: "ignore" },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(800);

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const runs = [];
let chrome;
try {
  chrome = await chromeLauncher.launch({
    chromePath: process.env.CHROME_PATH || undefined,
    chromeFlags: ["--headless", "--no-sandbox", "--disable-gpu"],
  });

  for (let i = 0; i < RUNS; i++) {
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

    runs.push({
      run: i + 1,
      performance: score("performance"),
      accessibility: score("accessibility"),
      bestPractices: score("best-practices"),
      lcp_ms: Math.round(num("largest-contentful-paint")),
      cls: Number(num("cumulative-layout-shift").toFixed(3)),
      tbt_ms: Math.round(num("total-blocking-time")),
      total_bytes: Math.round(num("total-byte-weight")),
      requests: audits["network-requests"]?.details?.items?.length ?? null,
    });

    // keep the last full report for inspection
    mkdirSync("reports", { recursive: true });
    writeFileSync("reports/lighthouse.json", JSON.stringify(result.lhr, null, 2));
  }

  const pick = (key) => median(runs.map((r) => r[key]));
  const report = {
    runs: runs.length,
    performance: pick("performance"),
    accessibility: pick("accessibility"),
    bestPractices: pick("bestPractices"),
    lcp_ms: pick("lcp_ms"),
    cls: pick("cls"),
    tbt_ms: pick("tbt_ms"),
    total_bytes: pick("total_bytes"),
    requests: pick("requests"),
  };

  writeFileSync("reports/lighthouse-runs.json", JSON.stringify({ runs, median: report }, null, 2));
  console.log(JSON.stringify({ samples: runs, median: report }, null, 2));

  const failures = [];
  if (report.lcp_ms > 2500) failures.push(`LCP median ${report.lcp_ms}ms > 2500ms`);
  if (report.cls > 0.1) failures.push(`CLS median ${report.cls} > 0.1`);
  if (report.performance < 90) failures.push(`performance median ${report.performance} < 90`);
  if (report.accessibility < 95) failures.push(`accessibility median ${report.accessibility} < 95`);
  if (report.total_bytes > 500_000) failures.push(`weight median ${report.total_bytes} > 500KB`);

  if (failures.length) {
    console.error("\nFAILED:\n" + failures.join("\n"));
    process.exitCode = 1;
  } else {
    console.log(`\nperformance gate passed (median of ${report.runs} runs)`);
  }
} finally {
  if (chrome) await chrome.kill();
  server.kill();
}
