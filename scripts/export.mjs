import { createHash } from "node:crypto";
import fs from "node:fs";
import { items } from "../src/data.ts";
import { site, langs } from "../src/model.ts";
const xml = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const urls = [];
for (const l of langs) {
  for (const file of fs
    .readdirSync("out/" + l, { recursive: true })
    .filter((s) => s.endsWith("index.html"))) {
    const location = "out/" + l + "/" + file;
    const html = fs
      .readFileSync(location, "utf8")
      .replace("<html", '<html lang="' + l + '"');
    fs.writeFileSync(location, html);
    urls.push(site + "/" + l + "/" + file.slice(0, -10));
  }
  fs.writeFileSync(
    "out/" + l + "/feed.xml",
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Julian Viracocha</title><link>' +
      site +
      "/" +
      l +
      "/blog/</link><description>Blog · Julian Viracocha</description>" +
      items
        .filter((i) => i.section === "blog")
        .map(
          (i) =>
            "<item><title>" +
            xml(i.title[l]) +
            "</title><link>" +
            site +
            "/" +
            l +
            "/blog/" +
            i.id +
            "/</link><description>" +
            xml(i.body[l]) +
            "</description></item>",
        )
        .join("") +
      "</channel></rss>",
  );
}
fs.writeFileSync("out/.nojekyll", "");
fs.writeFileSync(
  "out/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => "<url><loc>" + xml(u) + "</loc></url>").join("") +
    "</urlset>",
);
fs.writeFileSync(
  "out/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "/sitemap.xml\n",
);
const font = fs
  .readdirSync("out/_next/static/media")
  .find(
    (n) => n.startsWith("manrope-latin-wght-normal.") && n.endsWith(".woff2"),
  );
const preload = font
  ? '<link rel="preload" href="' +
    (process.env.NEXT_PUBLIC_BASE_PATH || "") +
    "/_next/static/media/" +
    font +
    '" as="font" type="font/woff2" crossorigin="anonymous"/>'
  : "";
// Static hosting allows per-page hashes without a server or inline script exceptions.
for (const file of fs
  .readdirSync("out", { recursive: true })
  .filter((f) => f.endsWith(".html"))) {
  const location = "out/" + file;
  const html = fs.readFileSync(location, "utf8");
  const hashes = Array.from(
    html.matchAll(/<script(?![^>]* src=)[^>]*>(.*?)<\/script>/gs),
    (m) =>
      "'sha256-" + createHash("sha256").update(m[1]).digest("base64") + "'",
  );
  const policy =
    "default-src 'self'; script-src 'self' " +
    hashes.join(" ") +
    "; base-uri 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'none'; frame-src 'self'";
  fs.writeFileSync(
    location,
    html
      .replace(/<link data-next-font="" rel="preconnect" href="\/"[^>]*>/g, "")
      .replace(
        "<head>",
        "<head>" +
          preload +
          '<meta http-equiv="Content-Security-Policy" content="' +
          policy +
          '"/><meta name="referrer" content="strict-origin-when-cross-origin"/>',
      ),
  );
}
fs.writeFileSync(
  "out/version.json",
  JSON.stringify({ sha: process.env.GITHUB_SHA || "local" }),
);
