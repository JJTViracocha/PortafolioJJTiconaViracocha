import fs from "node:fs";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { site, path } from "../src/model.ts";
const base = path("");
const files = fs
  .readdirSync("out", { recursive: true })
  .filter((f) => f.endsWith(".html"));
let links = 0;
for (const file of files) {
  const html = fs.readFileSync("out/" + file, "utf8");
  const lang = file.split("/")[0];
  if (["es", "en"].includes(lang)) {
    assert(
      !/<a\b(?![^>]*\bhref="[^"]+")[^>]*>/i.test(html),
      "Enlace sin destino en " + file,
    );
    assert(html.includes('<html lang="' + lang + '"'), file);
    assert.equal(html.match(/<h1\b/g)?.length, 1, file);
    assert(
      html.includes(
        'rel="canonical" href="' + site + "/" + file.slice(0, -10) + '"',
      ),
      file,
    );
    for (const part of [
      'name="description"',
      'property="og:image"',
      'hrefLang="es"',
      'hrefLang="en"',
      "application/ld+json",
    ])
      assert(
        html.toLowerCase().includes(part.toLowerCase()),
        part + " " + file,
      );
    const json = JSON.parse(
      html.match(
        /<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s,
      )[1],
    );
    assert(json["@context"] === "https://schema.org");
  }
  for (const [, u] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!u.startsWith("/")) continue;
    assert(u.startsWith(base + "/"), file + " " + u);
    const relative = decodeURIComponent(
      u.slice(base.length).split("#")[0].split("?")[0],
    );
    const dest =
      "out" + relative + (relative.endsWith("/") ? "index.html" : "");
    assert(fs.existsSync(dest), file + " " + dest);
    links++;
  }
}
const cv = "out/documents/cv";
const pdfs = fs.readdirSync(cv).filter((s) => s.endsWith(".pdf"));
assert.equal(pdfs.length, 6);
for (const f of pdfs) {
  const doc = await PDFDocument.load(fs.readFileSync(cv + "/" + f));
  assert(doc.getPageCount() <= 2 && doc.getPageCount() > 0 && doc.getAuthor());
}
console.log(
  files.length,
  "HTML ·",
  links,
  "enlaces y recursos internos ·",
  pdfs.length,
  "PDF",
);
for (const file of fs.readdirSync("out", { recursive: true })) {
  assert(
    !/(^|\/)(?:Evidencia|private|studio\/server\.mjs|\.git|\.env)(?:\/|$)/i.test(
      file,
    ),
    file,
  );
  if (file.startsWith("images/certificates/") && file.endsWith(".webp")) {
    const { default: sharp } = await import("sharp");
    const meta = await sharp("out/" + file).metadata();
    assert(!meta.exif && !meta.xmp && !meta.iptc && !meta.icc, file);
  }
}
for (const name of pdfs)
  assert(fs.existsSync(cv + "/" + name.replace(".pdf", ".docx")));
