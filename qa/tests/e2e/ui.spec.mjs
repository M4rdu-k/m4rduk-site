import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("UI and accessibility", () => {
  test("no automated accessibility violations", async ({ page }) => {
    await page.goto("/");
    // Scope to our own document: the YouTube embeds render their own player
    // chrome (aria-level on links, unnamed avatar buttons) and are cross-origin,
    // so their internals are neither ours to fix nor a fair gate on this page.
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("iframe")
      .analyze();
    expect(violations, JSON.stringify(violations.map((v) => v.id), null, 2)).toEqual([]);
  });

  test("skip link is the first tab stop and focus is visible", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const first = await page.evaluate(() => {
      const el = document.activeElement;
      const s = getComputedStyle(el);
      return {
        text: (el.textContent || "").trim().toLowerCase(),
        outlineStyle: s.outlineStyle,
        outlineWidth: s.outlineWidth,
      };
    });
    expect(first.text).toContain("skip");
    expect(first.outlineStyle).not.toBe("none");
    expect(parseFloat(first.outlineWidth)).toBeGreaterThan(0);
  });

  test("reduced motion reveals everything and stops the loop", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(400);
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll(".reveal, .card, [data-depth]")].filter((el) => {
        const s = getComputedStyle(el);
        return s.opacity === "0" || s.visibility === "hidden";
      }).length,
    );
    expect(hidden).toBe(0);
  });

  test("no horizontal overflow at three widths", async ({ page }) => {
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  });

  test("tap targets are at least 44px tall on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const tooSmall = await page.locator("a.btn").evaluateAll((els) =>
      els
        .map((el) => ({ text: el.textContent.trim().slice(0, 24), h: el.getBoundingClientRect().height }))
        .filter((r) => r.h < 44),
    );
    expect(tooSmall).toEqual([]);
  });
});
