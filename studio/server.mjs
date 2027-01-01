import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { catalog, profileSchema, sections } from "../src/model.ts";
import { z } from "zod";
import { format } from "prettier";

const exec = promisify(execFile);
const hash = (b) => createHash("sha256").update(b).digest("hex");
const token = randomBytes(32).toString("hex");
const port = Number(process.env.STUDIO_PORT || 4317);
const address = "127.0.0.1:" + port;
const origin = "http://" + address;
const root = process.cwd();
const directory = "private/studio";
const file = directory + "/state.json";
const repo = "JJTViracocha/PortafolioJJTiconaViracocha";
const website = "https://jjtviracocha.github.io/PortafolioJJTiconaViracocha";
const assert = (ok, msg = "Operación no permitida") => {
  if (!ok) throw new Error(msg);
};
function safe(name) {
  assert(
    typeof name === "string" && !path.isAbsolute(name) && !name.includes("\\"),
  );
  let current = root;
  for (const part of name.split("/")) {
    assert(part && part !== "." && part !== "..");
    current = path.join(current, part);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    assert(
      !stat ||
        (!stat.isSymbolicLink() &&
          (stat.isDirectory() || (stat.isFile() && stat.nlink === 1))),
    );
  }
  return current;
}
function mkdir(dir) {
  fs.mkdirSync(safe(dir), { recursive: true, mode: 0o700 });
}
function read(name) {
  return fs.readFileSync(safe(name));
}
function json(name) {
  return JSON.parse(read(name));
}
function write(name, bytes) {
  const temp = safe(name + "." + randomBytes(8).toString("hex"));
  fs.writeFileSync(temp, bytes, { flag: "wx", mode: 0o600 });
  fs.renameSync(temp, safe(name));
}
function tree(folder) {
  if (!fs.existsSync(safe(folder))) return [];
  return fs.readdirSync(safe(folder)).flatMap((n) => {
    const name = folder + "/" + n;
    return fs.statSync(safe(name)).isDirectory() ? tree(name) : [name];
  });
}
for (const dir of [directory, directory + "/history", directory + "/media"])
  mkdir(dir);
const pattern = /^(?:[a-f0-9]{64})\.(webp|pdf)$/;
const library = z.array(
  z
    .object({
      id: z.string().regex(pattern),
      name: z.string().max(150),
      category: z.string().max(80),
      alt: z.string().max(400),
      approved: z.boolean(),
    })
    .strict(),
);
const schema = z
  .object({ profile: profileSchema, items: catalog, media: library })
  .strict();
const initial = () => ({
  profile: json("src/content/profile.json"),
  items: json("src/content/items.json"),
  media: [],
});
const state = () =>
  schema.parse(fs.existsSync(safe(file)) ? json(file) : initial());
const digest = (s) => hash(JSON.stringify(s));
const references = (s) =>
  [
    s.profile.photo,
    ...s.items.flatMap((i) => [i.document, i.logo, ...i.images]),
  ].filter(Boolean);
const publicFiles = () => [
  "src/content/items.json",
  "src/content/profile.json",
];
const version = () => digest(publicFiles().map((f) => hash(read(f))));
let sourceRevision = version();
const history = () =>
  fs
    .readdirSync(safe(directory + "/history"))
    .filter((n) => /^\d+-[a-f0-9]{64}.json$/.test(n))
    .sort()
    .reverse();
function backup(action, old) {
  const data = JSON.stringify({
    time: new Date().toISOString(),
    action,
    files: [file, ...publicFiles()],
    old,
    source: publicFiles().map(json),
  });
  const name =
    directory + "/history/" + Date.now() + "-" + hash(data) + ".json";
  write(name, data);
  assert(hash(read(name)) === hash(data));
}
function check(s) {
  const data = schema.parse(s);
  const serialized = JSON.stringify(data);
  assert(
    !/-----BEGIN .*PRIVATE KEY|github_pat_|gh[pousr]_[\w]{25,}|AKIA[A-Z0-9]{16}|(?:password|api_key|access_token)\s*["']?\s*[:=]/i.test(
      serialized,
    ),
    "Posible secreto",
  );
  if (fs.existsSync(safe("private/birth")))
    assert(
      !serialized.includes(String(read("private/birth")).trim()),
      "Fecha privada",
    );
  for (const m of data.media)
    assert(hash(read(directory + "/media/" + m.id)) === m.id.split(".")[0]);
  return data;
}
function commitState(next, action) {
  const value = check(next);
  backup(action, state());
  write(file, JSON.stringify(value, null, 2));
  validated = null;
  return { saved: true };
}
function inventory() {
  return tree("Evidencia")
    .filter((n) => /\.(pdf|png|jpe?g|webp)$/i.test(n))
    .map((name) => ({ name, id: hash(name) }));
}
function findAsset(id) {
  if (pattern.test(id) && state().media.some((m) => m.id === id))
    return directory + "/media/" + id;
  const item = inventory().find((m) => m.id === id);
  assert(item);
  return item.name;
}
async function upload(b, s) {
  assert(typeof b.data === "string" && /\.(jpe?g|webp|png|pdf)$/i.test(b.name));
  let bytes = Buffer.from(b.data, "base64");
  assert(bytes.length > 0 && bytes.length <= 10 * 1024 * 1024);
  const pdf = /\.pdf$/i.test(b.name);
  if (pdf) {
    assert(bytes.subarray(0, 5).toString() === "%PDF-");
    const doc = await PDFDocument.load(bytes);
    assert(doc.getPageCount() <= 60);
  } else {
    const image = sharp(bytes, { limitInputPixels: 32000000 });
    const info = await image.metadata();
    assert(
      ["jpeg", "png", "webp"].includes(info.format) &&
        info.format ===
          b.name.split(".").pop().toLowerCase().replace(/^jpg$/, "jpeg"),
    );
    bytes = await image
      .autoOrient()
      .resize({
        width: 2000,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 90 })
      .toBuffer();
  }
  const id = hash(bytes) + (pdf ? ".pdf" : ".webp");
  assert(!s.media.some((m) => m.id === id), "Archivo duplicado");
  write(directory + "/media/" + id, bytes);
  s.media.push({
    id,
    name: b.name,
    approved: b.op === "portrait",
    category: "Entrada",
    alt: "",
  });
  return { ...commitState(s, "Importar " + b.name), id };
}
const destination = (m) => "/images/studio/" + m.id;
function materialize(s) {
  const profile = {
    ...s.profile,
    social: Object.fromEntries(
      Object.entries(s.profile.social).filter(
        ([key]) => !s.profile.hidden.includes(key),
      ),
    ),
  };
  const items = s.items.filter((i) => i.visibility === "public");
  const refs = references({ items, profile });
  const images = s.media.filter((m) => refs.includes(destination(m)));
  for (const ref of refs.filter((n) => n.startsWith("/images/studio/")))
    assert(
      images.some(
        (m) => m.approved && m.id.endsWith(".webp") && destination(m) === ref,
      ),
      "Falta aprobar el extracto",
    );
  return { items, profile, images };
}
const run = async (cmd, args) =>
  (
    await exec(cmd, args, {
      maxBuffer: 10_000_000,
      timeout: 600000,
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        NEXT_PUBLIC_BASE_PATH: "/PortafolioJJTiconaViracocha",
        NEXT_PUBLIC_SITE_URL: website,
        GIT_TERMINAL_PROMPT: "0",
      },
    })
  ).stdout.trim();
const git = (...args) =>
  run("git", [
    "-c",
    "credential.helper=",
    "-c",
    "credential.helper=!gh auth git-credential",
    ...args,
  ]);
const status = () =>
  git("status", "--short", "--branch").catch(() => "Git no disponible");
const generated = () => [
  "src/content/items.json",
  "src/content/profile.json",
  "public/documents/julian.vcf",
  "public/branding/profile-qr.png",
  ...["software", "security", "general"].flatMap((f) =>
    ["es", "en"].flatMap((l) =>
      ["pdf", "docx"].map(
        (ext) => "public/documents/cv/" + f + "-" + l + "." + ext,
      ),
    ),
  ),
  ...tree("public/images/studio").filter((n) => pattern.test(path.basename(n))),
];
const fingerprint = () => digest(generated().map((f) => [f, hash(read(f))]));
let busy = false,
  validated = null,
  pending = null,
  base = null,
  reviewed = null;
async function prepare(s, full) {
  assert(
    version() === sourceRevision,
    "Hubo cambios externos en el catálogo. Reinicia y revisa las diferencias antes de continuar.",
  );
  const { items, profile, images } = materialize(check(s));
  for (const folder of ["src", "public", "scripts"]) tree(folder);
  backup("Preparar vista local", s);
  mkdir("public/images/studio");
  for (const m of images)
    write("public" + destination(m), read(directory + "/media/" + m.id));
  for (const f of tree("public/images/studio")) {
    assert(pattern.test(path.basename(f)));
    if (!images.some((m) => "public" + destination(m) === f)) {
      assert(hash(read(f)) === path.basename(f).split(".")[0]);
      write(directory + "/media/" + path.basename(f), read(f));
      fs.unlinkSync(safe(f));
    }
  }
  for (const [n, v] of Object.entries({ items, profile }))
    write(
      "src/content/" + n + ".json",
      await format(JSON.stringify(v), { parser: "json" }),
    );
  sourceRevision = version();
  validated = null;
  pending = null;
  if (!full) {
    await run("npm", ["run", "cv:generate"]);
    return { log: "Documentos locales regenerados" };
  }
  const log = await run("npm", ["run", "verify"]);
  await run("npm", ["audit", "--audit-level=high"]);
  base = await git("rev-parse", "origin/main");
  reviewed = await git("rev-parse", "HEAD");
  await git("merge-base", "--is-ancestor", base, reviewed);
  validated = fingerprint();
  return {
    log: log.slice(-800),
    files: generated(),
    base,
    reviewed,
    diff:
      (await git("log", "--oneline", "--stat", base + ".." + reviewed)) +
      "\n" +
      (await git(
        "diff",
        "--",
        "src/content/items.json",
        "src/content/profile.json",
      )),
    status: await status(),
  };
}
async function action(b) {
  const s = state();
  if (b.op === "load")
    return {
      assets: tree("public")
        .filter(
          (n) =>
            /^public\/(images|branding|documents)\/[\w/-]+\.(webp|png|jpg|jpeg|avif|pdf)$/.test(
              n,
            ) &&
            !n.includes("/studio/") &&
            !n.includes("/cv/"),
        )
        .map((n) => n.slice(6)),
      images: tree("public").filter((n) =>
        /\.(webp|png|svg|jpg|avif)$/i.test(n),
      ).length,
      documents: tree("public/documents").length,
      state: s,
      sections,
      revision: digest(s),
      history: history()
        .slice(0, 100)
        .map((id) => {
          const { time, action } = json(directory + "/history/" + id);
          return { time, action, id };
        }),
      evidence: inventory(),
      git: await status(),
      validated: !!validated,
      pending,
    };
  if (b.op === "preview") {
    assert(
      validated && validated === fingerprint(),
      "Primero valida el contenido",
    );
    if (!preview.listening)
      await new Promise((resolve, reject) => {
        preview.once("error", reject);
        preview.listen(port + 1, "127.0.0.1", resolve);
      });
    return {
      url:
        "http://127.0.0.1:" + (port + 1) + "/PortafolioJJTiconaViracocha/es/",
    };
  }
  if (b.op === "deployment") {
    const log = await run("gh", [
      "run",
      "list",
      "--repo",
      repo,
      "--workflow",
      "pages.yml",
      "-b",
      "main",
      "-L",
      "1",
      "--json",
      "status,conclusion,createdAt,url,headSha",
    ]);
    const head = await git("rev-parse", "HEAD");
    const report = JSON.parse(log)[0];
    const version = await fetch(website + "/version.json?v=" + head, {
      signal: AbortSignal.timeout(10000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    const r = await fetch(website + "/es/", {
      signal: AbortSignal.timeout(15000),
    });
    return {
      log:
        (report
          ? report.url +
            "\n" +
            report.headSha +
            " · " +
            (report.conclusion || report.status)
          : "Sin ejecución") +
        "\n" +
        (version?.sha === head &&
        report?.headSha === head &&
        report.conclusion === "success"
          ? "Versión local desplegada"
          : "Versión local sin confirmar") +
        " · HTTP " +
        r.status +
        " · " +
        ((await r.text()).includes("Julian Viracocha") ? "JJTV" : "Revisar"),
    };
  }
  assert(b.revision === digest(s), "La versión cambió. Actualiza la página.");
  if (b.op === "save") {
    const next = check(b.state);
    assert(JSON.stringify(next.media) === JSON.stringify(s.media));
    if (s.items.some((i) => !next.items.some((j) => i.id === j.id)))
      assert(b.confirm === "ELIMINAR");
    return commitState(next, "Editar catálogo y perfil");
  }
  if (b.op === "restore") {
    assert(b.confirm === "RESTAURAR" && history().includes(b.id));
    const bytes = read(directory + "/history/" + b.id);
    assert(b.id.endsWith(hash(bytes) + ".json"));
    return commitState(JSON.parse(bytes).old, "Restaurar versión");
  }
  if (b.op === "portrait") {
    assert(b.confirm === "APROBAR" && b.name === "Retrato.webp");
    return upload(b, s);
  }
  if (b.op === "upload") return upload(b, s);
  if (b.op === "media") {
    const m = s.media.find((m) => m.id === b.id);
    assert(m);
    if (b.remove) {
      assert(
        b.confirm === "ELIMINAR" && !references(s).includes(destination(m)),
        "Archivo utilizado",
      );
      s.media = s.media.filter((m) => m !== m);
    } else {
      if (b.approved && !m.approved)
        assert(b.confirm === "APROBAR" && m.id.endsWith(".webp"));
      Object.assign(m, {
        name: b.name,
        category: b.category,
        alt: b.alt,
        approved: b.approved,
      });
    }
    return commitState(s, "Modificar biblioteca");
  }
  if (b.op === "prepare" || b.op === "cv")
    return prepare(s, b.op === "prepare");
  if (b.op === "commit") {
    assert(
      b.confirm === "COMMIT" &&
        reviewed === (await git("rev-parse", "HEAD")) &&
        (base === reviewed || b.reviewed === reviewed) &&
        validated &&
        validated === fingerprint() &&
        (await git("branch", "--show-current")) === "main",
    );
    assert(
      !(await git("diff", "--cached", "--name-only")),
      "Ya hay cambios en el índice",
    );
    const allow = generated();
    for (const n of (await git("ls-files", "public/images/studio")).split("\n"))
      if (
        /^public\/images\/studio\/[a-f0-9]{64}\.webp$/.test(n) &&
        !allow.includes(n)
      )
        allow.push(n);
    await git("add", "--", ...allow);
    await git(
      "commit",
      "-m",
      "Actualiza contenido revisado desde JJTV Studio",
      "--",
      ...allow,
    );
    pending = await git("rev-parse", "HEAD");
    return { log: pending };
  }
  if (b.op === "push") {
    assert(
      b.confirm === "PUBLICAR" &&
        pending &&
        b.head === pending &&
        pending === (await git("rev-parse", "HEAD")) &&
        validated === fingerprint(),
    );
    assert(
      [
        "https://github.com/" + repo + ".git",
        "git@github.com:" + repo + ".git",
      ].includes(await git("remote", "get-url", "--push", "origin")),
    );
    const remote = (await git("ls-remote", "origin", "refs/heads/main")).split(
      /\s/,
    )[0];
    assert(
      remote === base && reviewed === (await git("rev-parse", "HEAD^")),
      "Revisa cambios remotos antes de continuar",
    );
    await git("push", "origin", pending + ":refs/heads/main");
    pending = null;
    return { log: "Enviado. Consulta Actions." };
  }
  assert(false);
}
const preview = http.createServer((req, res) => {
  try {
    assert(
      req.method === "GET" && req.headers.host === "127.0.0.1:" + (port + 1),
    );
    const requested = decodeURIComponent(new URL(req.url, origin).pathname);
    const base = "/PortafolioJJTiconaViracocha/";
    assert(requested.startsWith(base));
    const name =
      "out/" +
      requested.slice(base.length) +
      (requested.endsWith("/") ? "index.html" : "");
    const type =
      {
        ".js": "application/javascript",
        ".html": "text/html;charset=utf-8",
        ".css": "text/css",
        ".woff2": "font/woff2",
        ".png": "image/png",
        ".webp": "image/webp",
        ".jpg": "image/jpeg",
        ".avif": "image/avif",
        ".svg": "image/svg+xml",
        ".pdf": "application/pdf",
        ".xml": "application/xml",
      }[path.extname(name)] || "application/octet-stream";
    const bytes = read(name);
    res.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const app = http.createServer(async (req, res) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self';connect-src 'self' https://openlibrary.org;img-src 'self' blob: data:;base-uri 'none';object-src 'none';frame-ancestors 'none';form-action 'none'",
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  function send(type, data) {
    res.setHeader("Content-Type", type);
    res.end(data);
  }
  try {
    if (
      req.headers.host !== address ||
      (req.headers.origin && req.headers.origin !== origin) ||
      ["cross-site", "same-site"].includes(req.headers["sec-fetch-site"])
    ) {
      res.writeHead(403);
      return res.end();
    }
    const u = new URL(req.url, origin);
    if (req.method === "GET") {
      if (u.pathname === "/knot.webp")
        return send("image/webp", read("public/branding/knot-480.webp"));
      if (u.pathname === "/")
        return send(
          "text/html;charset=utf-8",
          String(read("studio/index.html")).replace("TOKEN", token),
        );
      if (["/app.js", "/studio.css"].includes(u.pathname))
        return send(
          u.pathname.endsWith(".js") ? "application/javascript" : "text/css",
          read("studio" + u.pathname),
        );
      if (u.pathname === "/asset") {
        const name = findAsset(u.searchParams.get("id"));
        if (/\.pdf$/i.test(name)) {
          const page = Number(u.searchParams.get("page") || 1);
          assert(Number.isInteger(page) && page >= 1 && page <= 60);
          const { stdout } = await exec(
            "pdftoppm",
            [
              "-f",
              String(page),
              "-l",
              String(page),
              "-singlefile",
              "-scale-to",
              "1800",
              "-png",
              safe(name),
            ],
            { encoding: "buffer", timeout: 20000, maxBuffer: 16000000 },
          );
          return send("image/png", stdout);
        }
        return send(
          "image/png",
          await sharp(read(name), { limitInputPixels: 32000000 })
            .autoOrient()
            .png()
            .toBuffer(),
        );
      }
      if (
        /^\/cv\/(general|security|software)-(es|en)\.(pdf|docx)$/.test(
          u.pathname,
        )
      )
        return send(
          u.pathname.endsWith(".pdf")
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          read("public/documents" + u.pathname),
        );
      res.writeHead(404);
      return res.end();
    }
    if (
      req.method !== "POST" ||
      u.pathname !== "/api" ||
      req.headers.origin !== origin ||
      req.headers["x-studio"] !== token ||
      req.headers["content-type"] !== "application/json"
    ) {
      res.writeHead(403);
      return res.end();
    }
    if (busy) {
      res.writeHead(409);
      return res.end();
    }
    const chunks = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      assert(size <= 14500000);
      chunks.push(part);
    }
    assert(!busy);
    busy = true;
    try {
      send(
        "application/json",
        JSON.stringify(await action(JSON.parse(Buffer.concat(chunks)))),
      );
    } finally {
      busy = false;
    }
  } catch (e) {
    res.statusCode = 400;
    send(
      "application/json",
      JSON.stringify({
        error:
          e.issues
            ?.map((x) => x.path.join(".") + " " + x.message)
            .join(" · ")
            .slice(0, 400) ||
          (e.code
            ? "Operación fallida. Comprueba Git, los archivos y npm run verify."
            : e.message.slice(0, 170)),
      }),
    );
  }
});
app.listen(port, "127.0.0.1", () => console.log("JJTV Studio · " + origin));
