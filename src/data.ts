import fs from "node:fs";
import { age, catalog, visible, profileSchema, langs } from "./model.ts";
export const read = (p: string) => fs.readFileSync(p, "utf8").trim();
export const profile = profileSchema.parse(
  JSON.parse(read("src/content/profile.json")),
);
export const file = "src/content/items.json";
export const data = catalog.parse(JSON.parse(read(file)));
export const items = visible(data);
export const years =
  profile.showAge && fs.existsSync("private/birth")
    ? age(read("private/birth"))
    : null;
export const posts = Object.fromEntries(
  items
    .filter((x) => x.section === "blog")
    .map((x) => [
      x.id,
      Object.fromEntries(
        langs.map((l) => [
          l,
          read("src/content/blog/" + x.id + "." + l + ".mdx"),
        ]),
      ),
    ]),
);
