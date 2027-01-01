import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const origin =
  process.env.TEST_URL ||
  "http://127.0.0.1:3000" + (process.env.NEXT_PUBLIC_BASE_PATH || "");
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  fs.mkdirSync(".cache/screens", { recursive: true });
  const axe = fs.readFileSync("node_modules/axe-core/axe.min.js", "utf8");
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origin + "/es/");
    await page.waitForSelector("html[data-ready] .hero");
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({
      path: ".cache/screens/home-" + width + ".png",
      fullPage: true,
    });
    if (width === 390 || width === 1440) {
      await page.evaluate(axe);
      const issues = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
          })
        ).violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
      );
      assert.deepEqual(issues, []);
    }
  }
  await page.keyboard.press("Control+k");
  await page
    .locator('dialog[open] input[type="search"]')
    .fill("Servidores Linux");
  await page.locator("dialog[open] a").first().click();
  await page.waitForURL("**/linux/");
  await page.waitForSelector("html[data-ready]");
  await page.locator("a[hreflang=en]").click();
  await page.waitForURL("**/en/projects/linux/");
  await page.waitForSelector("html[data-ready]");
  await page.locator('button[aria-label^="Change theme"]').click();
  await page.waitForSelector("html[data-ready]");
  await page.locator('button[aria-label^="Change theme"]').click();
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await page.goto(origin + "/en/");
  await page.screenshot({ path: ".cache/screens/light.png" });
  await page.goto(origin + "/es/ciberseguridad/");
  await page.waitForSelector("html[data-ready]");
  await page.locator("main input").fill("255");
  assert.match(await page.locator("output").innerText(), /FF/);
  for (const l of ["es", "en"])
    for (const f of ["general", "software", "security"]) {
      const r = await page.request.get(
        origin + "/documents/cv/" + f + "-" + l + ".pdf",
      );
      assert.equal((await r.body()).subarray(0, 4).toString(), "%PDF");
    }
  await page.goto(origin + "/es/credenciales/");
  await page.waitForSelector("html[data-ready]");
  await page.locator("main input").fill("Digital Awareness");
  await page.locator(".record").first().click();
  await page.waitForURL("**/digital-awareness/");
  assert.match(
    await page.locator("main a[href*=credly]").getAttribute("href"),
    /^https:\/\/www\.credly\.com/,
  );
  await page.goto(origin + "/es/credenciales/ensamblaje/");
  await page.waitForSelector("html[data-ready]");
  await page.locator(".gallery a").first().click();
  const viewer = page.locator("dialog.viewer[open]");
  await viewer.locator("input").focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await viewer.locator("input").inputValue(), "110");
  await page.keyboard.press("Escape");
  await viewer.waitFor({ state: "hidden" });
  await page.goto(origin + "/es/contacto/");
  await page.waitForSelector(".contactGrid");
  assert.equal(
    await page
      .locator(".contactGrid img")
      .evaluate((im) => im.naturalWidth > 0),
    true,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
