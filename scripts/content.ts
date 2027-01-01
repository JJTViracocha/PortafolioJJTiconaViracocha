import fs from "node:fs";
import { createInterface } from "node:readline/promises";
import { data, file, items, profile, posts } from "../src/data.ts";
import { entry, sections } from "../src/model.ts";
if (process.argv[2] === "check") {
  for (const asset of [
    profile.photo,
    ...items.flatMap((i) => [...i.images, i.document, i.logo]),
  ])
    if (asset && !fs.existsSync("public" + asset)) throw Error(asset);
  for (const i of items)
    if (i.section === "blog" && !posts[i.id].es) throw Error(i.id);
  console.log(items.length, "entradas públicas válidas");
} else {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (s: string) => rl.question(s + " > ");
  const both = async (s: string) => ({
    es: await ask(s + " ES"),
    en: await ask(s + " EN"),
  });
  try {
    const section = process.argv[2] || (await ask(sections.join(", ")));
    const id = await ask("ID único en minúsculas con guiones");
    if (data.some((i) => i.id === id)) throw Error("ID duplicado");
    const item = entry.parse({
      section,
      id,
      title: await both("Título"),
      body: await both("Resumen"),
      tags: (await ask("Etiquetas separadas por coma"))
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      visibility: (await ask("Visibilidad (public, draft, hidden)")) || "draft",
    });
    fs.writeFileSync(
      file,
      JSON.stringify(
        [...JSON.parse(fs.readFileSync(file, "utf8")), item],
        null,
        2,
      ) + "\n",
    );
  } finally {
    rl.close();
  }
}
