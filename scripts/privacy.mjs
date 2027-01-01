import fs from "node:fs";
import { data } from "../src/data.ts";
const patterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(?:gh[pousr]_[a-zA-Z0-9]{25,}|github_pat_\w{30,}|AKIA[A-Z0-9]{16}|sk-[A-Za-z0-9_-]{32,})/,
  /\b(?:postgres(?:ql)?|mysql):\/\/\S+:\S+@/,
  /\b(?:password|api_key|access_token)\s*[:=]\s*["'][\w+/=-]{8,}/i,
];
if (fs.existsSync("private/birth"))
  patterns.push(new RegExp(fs.readFileSync("private/birth", "utf8").trim()));
const problems = [];
const scan = (file) => {
  if (fs.statSync(file).isDirectory()) return;
  if (/(^|\/)(\.env|.*\.(?:pem|key|dump|sqlite))/.test(file))
    problems.push(file);
  const content = fs.readFileSync(file, "utf8");
  if (patterns.some((r) => r.test(content))) problems.push(file);
  if (
    file.startsWith("out/") &&
    data.some(
      (i) =>
        i.visibility !== "public" && content.includes('"id":"' + i.id + '"'),
    )
  )
    problems.push(file);
};
for (const dir of [
  "src",
  "studio",
  "public",
  "docs",
  "scripts",
  "tests",
  ".github",
  "out",
])
  if (fs.existsSync(dir))
    fs.readdirSync(dir, { recursive: true }).forEach((f) =>
      scan(dir + "/" + f),
    );
for (const f of fs.readdirSync("."))
  if (!f.startsWith(".") || f === ".gitignore") scan(f);
if (data.some((i) => i.visibility === "private"))
  problems.push("Mover registros privados a private/ antes de publicar");
if (problems.length) throw Error(problems.join(", "));
console.log("Sin coincidencias de los patrones de privacidad");
