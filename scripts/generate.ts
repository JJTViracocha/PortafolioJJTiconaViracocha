import { word } from "./documents.mjs";
import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from "pdf-lib";
import fs from "node:fs";
import { items, profile } from "../src/data.ts";
import { langs } from "../src/model.ts";
import { focuses, resume, type Focus } from "../src/cv.ts";
fs.mkdirSync("public/documents/cv", { recursive: true });
for (const lang of langs)
  for (const f of Object.keys(focuses) as Focus[]) {
    const pdf = await PDFDocument.create({ updateMetadata: false });
    pdf.setTitle(profile.name + " - " + focuses[f][lang]);
    pdf.setAuthor(profile.name);
    const regular = await pdf.embedFont(StandardFonts.Helvetica),
      bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const red = rgb(0.69, 0.05, 0.18),
      ink = rgb(0.09, 0.09, 0.13);
    let page = pdf.addPage([595, 842]),
      y = 808;
    const rows = resume(lang, f, items, profile);
    await word("public/documents/cv/" + f + "-" + lang + ".docx", rows);
    for (const { kind, text, link } of rows) {
      if (kind === "page") {
        page = pdf.addPage([595, 842]);
        y = 808;
      }
      const font = ["text", "meta"].includes(kind) ? regular : bold;
      const size =
        (
          { name: 23, role: 14, heading: 12, meta: 10 } as Record<
            string,
            number
          >
        )[kind] || 11.5;
      const color = ["heading", "role"].includes(kind) ? red : ink;
      y -= kind === "heading" ? 16 : kind === "title" ? 8 : 3;
      const lines: string[] = [];
      for (const word of text.split(" ")) {
        if (
          !lines.length ||
          font.widthOfTextAtSize(lines.at(-1) + " " + word, size) > 519
        )
          lines.push(word);
        else lines[lines.length - 1] += " " + word;
      }
      if (y - lines.length * (size + 3) < 34) {
        page = pdf.addPage([595, 842]);
        y = 808;
      }
      for (const value of lines) {
        y -= size + 3;
        if (link) {
          const index = 0;
          if (index < 0) continue;
          const x = 38 + font.widthOfTextAtSize(value.slice(0, index), size);
          page.node.addAnnot(
            pdf.context.register(
              pdf.context.obj({
                Type: "Annot",
                Subtype: "Link",
                Rect: [
                  x,
                  y - 2,
                  x + font.widthOfTextAtSize(value, size),
                  y + size,
                ],
                Border: [0, 0, 0],
                A: { S: PDFName.of("URI"), URI: PDFString.of(link) },
              }),
            ),
          );
        }
        page.drawText(value, { x: 38, y, font, size, color });
      }
      if (kind === "heading") {
        page.drawLine({
          start: { x: 38, y: y - 4 },
          end: { x: 557, y: y - 4 },
          thickness: 0.5,
          color: red,
        });
        y -= 4;
      }
    }
    fs.writeFileSync(
      "public/documents/cv/" + f + "-" + lang + ".pdf",
      await pdf.save(),
    );
  }
