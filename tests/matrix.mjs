import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const base =
  process.env.TEST_URL ||
  "http://127.0.0.1:3000" + (process.env.NEXT_PUBLIC_BASE_PATH || "");
const files = fs
  .readdirSync("out", { recursive: true })
  .filter((x) => /^(en|es)\/.*index.html$/.test(x));
const dir = ".cache/" + (process.env.TEST_URL ? "live" : "matrix");
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const axe = fs.readFileSync("node_modules/axe-core/axe.min.js", "utf8");
try {
  await Promise.all(
    [0, 1, 2].map(async (worker) => {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      for (const f of files.filter((_, n) => n % 3 === worker)) {
        const route = f.slice(0, -10);
        await page.goto(base + "/" + route);
        await page.waitForSelector("html[data-ready]");
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            Array.from(document.images, (img) => {
              img.loading = "eager";
              return img.decode();
            }),
          );
        });
        for (const theme of ["light", "dark"]) {
          await page.evaluate(
            (t) => (document.documentElement.dataset.theme = t),
            theme,
          );
          for (const width of [360, 390, 768, 1024, 1440, 1920]) {
            await page.setViewportSize({ width, height: 900 });
            if (
              await page.evaluate(
                () => document.documentElement.scrollWidth > innerWidth,
              )
            )
              errors.push([route, theme, width]);
            if (width === (theme === "dark" ? 1440 : 390))
              await page.screenshot({
                path: dir + "/" + route.replaceAll("/", "-") + theme + ".jpg",
                quality: 80,
                fullPage: true,
              });
          }
        }
        if (!process.env.TEST_URL) {
          await page.evaluate(axe);
          const issues = await page.evaluate(async () =>
            (
              await window.axe.run(document, {
                runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
              })
            ).violations.map((x) => [x.id, x.nodes[0].target]),
          );
          if (issues.length) errors.push([route, issues]);
        }
        console.log(route);
      }
    }),
  );
  console.log(files.length * 12, "views", JSON.stringify(errors));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
