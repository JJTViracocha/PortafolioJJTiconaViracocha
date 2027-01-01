import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".vcf": "text/vcard",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".jpg": "image/jpeg",
  ".avif": "image/avif",
};
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const root = path.resolve("out");
http
  .createServer((req, res) => {
    try {
      const p = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      const file = path.resolve(
        root,
        "." + p.slice(base.length) + (p.endsWith("/") ? "index.html" : ""),
      );
      if (
        !p.startsWith(base + "/") ||
        !file.startsWith(root + path.sep) ||
        !fs.statSync(file).isFile()
      )
        throw Error();
      res.setHeader("Content-Type", mime[path.extname(file)] || "text/plain");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-Frame-Options", "SAMEORIGIN");
      fs.createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404, { "Content-Type": "text/html" });
      res.end(fs.readFileSync("out/404.html"));
    }
  })
  .listen(3000, "127.0.0.1");
