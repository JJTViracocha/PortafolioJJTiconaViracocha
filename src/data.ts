import fs from "node:fs";
import { age, catalog, visible, profileSchema, langs } from "./model.ts";
export const read = (p: string) => fs.readFileSync(p, "utf8").trim();
export const sourceProfile = profileSchema.parse(
  JSON.parse(read("src/content/profile.json")),
);
export const birth = fs.existsSync("private/birth")
  ? read("private/birth")
  : "";
export const profile = {
  ...sourceProfile,
  social: Object.fromEntries(
    Object.entries(sourceProfile.social).filter(
      ([k]) => !sourceProfile.hidden.includes(k),
    ),
  ),
};
export const file = "src/content/items.json";
export const data = catalog.parse(JSON.parse(read(file)));
export const items = visible(data);
export const years = profile.showAge
  ? birth
    ? age(birth)
    : process.env.PROFILE_AGE
      ? Number(process.env.PROFILE_AGE)
      : null
  : null;
export const posts = Object.fromEntries(
  items
    .filter((x) => x.section === "blog")
    .map((x) => [
      x.id,
      Object.fromEntries(
        langs.map((l) => [
          l,
          x.article?.[l] || read("src/content/blog/" + x.id + "." + l + ".mdx"),
        ]),
      ),
    ]),
);
