import { test, expect } from "@playwright/test";

test.describe("user journeys", () => {
  test("loads with no console or network errors", async ({ page }) => {
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("requestfailed", (r) => errors.push(`${r.url()} ${r.failure()?.errorText}`));
    // Name the URL for any 4xx/5xx, otherwise a bare "404" tells you nothing.
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
    });

    const res = await page.goto("/");
    expect(res.status()).toBe(200);
    await expect(page).toHaveTitle(/M4RDUK/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveAttribute("aria-label", "M4RDUK");
    expect(errors).toEqual([]);
  });

  test("hero social buttons point at the real profiles", async ({ page }) => {
    await page.goto("/");
    const ig = page.locator(".hero-socials a").first();
    const yt = page.locator(".hero-socials a").nth(1);
    const x = page.locator(".hero-socials a").nth(2);
    await expect(ig).toHaveAttribute("href", "https://instagram.com/m4.rduk");
    await expect(ig).toContainText("@m4.rduk");
    await expect(yt).toHaveAttribute("href", /m4rduk444/);
    await expect(yt).toContainText("@m4rduk444");
    await expect(x).toHaveAttribute("href", "https://x.com/m4rduk3");
    await expect(x).toContainText("@m4rduk3");
  });

  test("navigation reaches every section", async ({ page }) => {
    await page.goto("/");
    for (const [label, id] of [
      ["Disciplines", "work"],
      ["Ratio", "ratio"],
      ["Motion", "motion"],
      ["Music", "music"],
      ["More", "more"],
    ]) {
      await page.locator(".nav-links a", { hasText: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test("the video waits as a poster, and one click loads the player", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#music .video")).toHaveCount(1);
    await expect(page.locator("#music .video-play")).toHaveCount(1);
    // Nothing from YouTube should be embedded before a visitor asks.
    await expect(page.locator("#music iframe")).toHaveCount(0);

    const first = page.locator("#music .video-play").first();
    // Read the id and title off the facade instead of naming one track: the
    // point is that the click loads the video this button advertises, which
    // has to keep holding when the page moves on to a newer upload.
    const id = await first.getAttribute("data-id");
    const title = await first.getAttribute("data-title");
    expect(id).toMatch(/^[A-Za-z0-9_-]{11}$/);
    expect(title).toBeTruthy();
    await expect(first).toHaveAccessibleName(/^Play /);
    await first.click();

    const frame = page.locator("#music iframe").first();
    await expect(frame).toHaveCount(1);
    await expect(frame).toHaveAttribute(
      "src",
      new RegExp(`youtube-nocookie\\.com/embed/${id}`),
    );
    await expect(frame).toHaveAttribute(
      "title",
      new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
  });

  test("the closing call to action works", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#more h2")).toHaveText(/peaceful killer/i);
    await page.locator("#more a", { hasText: "Back to the top" }).click();
    await expect(page.locator("#top")).toBeInViewport();
  });
});
