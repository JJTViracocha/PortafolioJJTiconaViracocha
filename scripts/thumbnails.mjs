import sharp from "sharp";
for (const name of [
  "branding/knot",
  "images/projects/jj",
  "images/projects/vt",
]) {
  const file = "public/" + name;
  await sharp(file + ".webp")
    .resize(624)
    .webp({ quality: 76 })
    .toFile(file + "-624.webp");
}
