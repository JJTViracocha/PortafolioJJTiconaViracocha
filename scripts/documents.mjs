import { Document, Paragraph, Packer, TextRun, ExternalHyperlink } from "docx";
import fs from "node:fs";
import QRCode from "qrcode";
import { profile } from "../src/data.ts";
const url = "https://jjtviracocha.github.io/PortafolioJJTiconaViracocha/";
await QRCode.toFile("public/branding/profile-qr.png", url, {
  width: 480,
  margin: 4,
});
const clean = (s) =>
  s.replace(/[\r\n]/g, " ").replace(/[,;]/g, (x) => "\\" + x);
fs.writeFileSync(
  "public/documents/julian.vcf",
  [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "FN:" + clean(profile.name),
    "N:" + clean(profile.name) + ";;;;",
    "URL:" + url,
    ...Object.entries(profile.social).flatMap(([k, v]) =>
      k === "Email"
        ? ["EMAIL:" + v.slice(7)]
        : k === "Tel"
          ? ["TEL;TYPE=CELL:" + v.slice(4)]
          : k === "LinkedIn" || k === "GitHub"
            ? ["URL:" + v]
            : [],
    ),
    "END:VCARD",
    "",
  ].join("\r\n"),
);
export async function word(file, rows) {
  const children = rows.map(({ kind, text, link }) => {
    const run = new TextRun({
      text,
      font: "Arial",
      size: { name: 39, heading: 24, role: 26, meta: 19 }[kind] || 21,
      bold: !["meta", "text"].includes(kind),
      color: ["heading", "role", "page"].includes(kind) ? "AD1027" : "18181B",
    });
    return new Paragraph({
      children: [link ? new ExternalHyperlink({ children: [run], link }) : run],
      pageBreakBefore: kind === "page",
      spacing: {
        before: kind === "heading" ? 190 : kind === "title" ? 90 : 0,
        after: kind === "meta" ? 10 : 56,
        line: 254,
      },
    });
  });
  const margin = { top: 820, bottom: 820, right: 900, left: 900 };
  const doc = new Document({
    creator: profile.name,
    sections: [{ properties: { page: { margin } }, children }],
  });
  fs.writeFileSync(file, await Packer.toBuffer(doc));
}
