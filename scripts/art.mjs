import sharp from "sharp";
const { sin, cos, PI } = Math;
const size = 1560,
  segments = 540,
  lines = 84;
const add = (a, b, f = 1) => a.map((x, i) => x + b[i] * f);
const cross = ([a, b, c], [x, y, z]) => [
  b * z - c * y,
  c * x - a * z,
  a * y - b * x,
];
const unit = (a) => a.map((x) => x / Math.hypot(...a));
function curve(t) {
  const x = sin(t) + 2 * sin(2 * t),
    y = cos(t) - 2 * cos(2 * t),
    z = -1.13 * sin(3 * t);
  return [x * 0.92 - y * 0.39, x * 0.39 + y * 0.92, z];
}
function ring(i) {
  const t = (i * 2 * PI) / segments,
    c = curve(t),
    d = unit(add(curve(t + 0.001), c, -1)),
    a = unit(cross(d, [0, 0, 1])),
    b = cross(a, d);
  return Array.from({ length: lines + 1 }, (_, j) => {
    const phi = (j * 2 * PI) / lines + t * 2;
    const normal = add(
      a.map((v) => v * cos(phi)),
      b,
      sin(phi),
    );
    const [x, y, z] = add(
      c,
      normal,
      0.68 + 0.12 * cos(3 * t + 1) + 0.06 * sin(phi * 3 + t),
    );
    return {
      p: ((x + 3.82) * 204).toFixed(1) + "," + ((y + 3.62) * 204).toFixed(1),
      z,
      n: normal[2],
      light: normal[0] * 0.4 - normal[1] * 0.58 + normal[2] * 0.55,
    };
  });
}
let last = ring(0),
  tiles = [];
for (let i = 1; i <= segments; i++) {
  const r = ring(i);
  for (let j = 0; j < lines; j++) {
    const a = last[j],
      b = r[j],
      c = r[j + 1],
      d = last[j + 1];
    if (a.n < -0.08) continue;
    const power = (0.58 + 0.42 * cos(j * 0.39 + i * 0.039)) * 0.25 + 0.75;
    const l = power * (0.66 + 0.18 * a.z + 0.18 * a.light);
    const glow = Math.pow(Math.max(0, a.light), 9) * l;
    const rgb = (r, g, b) =>
      "rgb(" +
      [r, g, b]
        .map((x) => Math.min(255, Math.max(0, Math.round(x))))
        .join(",") +
      ")";
    const bg = rgb(13 + 63 * l * l, 5 + 3 * l, 12 + 6 * l);
    const color = rgb(296 * l, 18 * l + 180 * glow, 48 * l + 104 * glow);
    tiles.push([
      (a.z + b.z + c.z + d.z) / 4,
      '<polygon points="' +
        [a.p, b.p, c.p, d.p].join(" ") +
        '" fill="' +
        bg +
        '" stroke="' +
        bg +
        '" stroke-width="1"/><path d="M' +
        a.p +
        " " +
        b.p +
        '" stroke="' +
        color +
        '" stroke-width="' +
        (j % 7 === 0 ? 3 : 1.65) +
        '"/>',
    ]);
  }
  last = r;
}
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  size +
  '" height="' +
  size +
  '">' +
  tiles
    .sort(([a], [b]) => a - b)
    .map((x) => x[1])
    .join("") +
  "</svg>";
const art = await sharp(Buffer.from(svg), { unlimited: true })
  .trim()
  .resize(1280)
  .png()
  .toBuffer();
await sharp(art).webp({ quality: 93 }).toFile("public/branding/knot.webp");
await sharp(art)
  .resize(430)
  .flatten({ background: "#09090b" })
  .png()
  .toFile(".cache/knot.png");
const og = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#09090b"/><g font-family="DejaVu Sans" font-weight="bold" fill="#fff" font-size="97" letter-spacing="-5"><text x="70" y="280">Julian</text><text x="70" y="380">Viracocha<tspan fill="#ff2049">.</tspan></text><text x="74" y="134" font-size="38" font-style="italic" letter-spacing="-2">JJTV</text><text x="75" y="470" fill="#ff3458" font-size="24" letter-spacing="0">Cybersecurity &amp; Software Developer</text></g></svg>',
);
await sharp(og)
  .composite([
    {
      input: await sharp(art).resize(550, 540, { fit: "inside" }).toBuffer(),
      gravity: "east",
    },
  ])
  .png()
  .toFile("public/branding/og.png");
for (const w of [480, 800])
  await sharp("public/branding/knot.webp")
    .resize(w)
    .webp({ quality: 88 })
    .toFile("public/branding/knot-" + w + ".webp");
