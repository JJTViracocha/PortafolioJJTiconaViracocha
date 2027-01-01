import sharp from "sharp";
for (const name of [
  "branding/knot",
  "images/projects/jj",
  "images/projects/vt",
]) {
  const file = "public/" + name;
  if (name.startsWith("images/"))
    await sharp(file + ".webp")
      .resize(824)
      .webp({ quality: 78 })
      .toFile(file + "-824.webp");
  await sharp(file + ".webp")
    .resize(624)
    .webp({ quality: 76 })
    .toFile(file + "-624.webp");
}
