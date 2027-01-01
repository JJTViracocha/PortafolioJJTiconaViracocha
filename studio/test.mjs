import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { once } from "node:events";
import { PDFDocument } from "pdf-lib";
test("Studio aislado: CRUD, origen, CSRF, restauración y archivos", async (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "jjtv-test-"));
  for (const n of [
    "studio/index.html",
    "src/content/items.json",
    "src/content/profile.json",
    "public/branding/knot-480.webp",
  ]) {
    fs.mkdirSync(path.dirname(path.join(cwd, n)), { recursive: true });
    fs.copyFileSync(n, path.join(cwd, n));
  }
  const child = spawn(process.execPath, [path.resolve("studio/server.mjs")], {
    cwd,
    env: { ...process.env, STUDIO_PORT: "14319" },
  });
  t.after(() => {
    child.kill();
    fs.rmSync(cwd, { recursive: true, force: true });
  });
  await once(child.stdout, "data");
  const origin = "http://127.0.0.1:14319";
  const token = (await (await fetch(origin)).text()).match(
    /name="csrf" content="([^"]+)"/,
  )[1];
  let revision;
  async function call(op, fields = {}, headers = {}, code = 200) {
    const res = await fetch(origin + "/api", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-studio": token,
        origin,
        ...headers,
      },
      body: JSON.stringify({ op, revision, ...fields }),
    });
    const raw = await res.text();
    assert.equal(res.status, code, raw.slice(0, 140));
    if (code === 200) {
      const payload = JSON.parse(raw);
      if (payload.revision) revision = payload.revision;
      return payload;
    }
  }
  await call("load", {}, { origin: "https://example.org" }, 403);
  await call("save", {}, { "x-studio": "invalid" }, 403);
  assert.equal((await fetch(origin + "/server.mjs")).status, 404);
  const initial = await call("load");
  const s = initial.state;
  const n = s.items.length;
  s.items.push({ ...s.items[0], id: "studio-test", visibility: "draft" });
  await call("save", { state: s });
  let r = await call("load");
  assert.equal(r.state.items.length, n + 1);
  const oldest = r.history[0].id;
  s.items.at(-1).body.es = "Modificado";
  await call("save", { state: s });
  r = await call("load");
  assert.equal(r.state.items.at(-1).body.es, "Modificado");
  s.items.pop();
  await call("save", { state: s }, {}, 400);
  await call("save", { state: s, confirm: "ELIMINAR" });
  r = await call("load");
  assert.equal(r.state.items.length, n);
  await call("restore", { id: oldest, confirm: "RESTAURAR" });
  r = await call("load");
  assert.equal(r.revision, initial.revision);
  await call("upload", { name: "fake.png", data: "YWJj" }, {}, 400);
  const data = fs
    .readFileSync("public/branding/knot-480.webp")
    .toString("base64");
  const portrait = { name: "Retrato.webp", data };
  await call("portrait", portrait, {}, 400);
  await call("portrait", { ...portrait, confirm: "APROBAR" });
  r = await call("load");
  assert.equal(r.state.media[0].approved, true);
  await call("restore", { id: r.history[0].id, confirm: "RESTAURAR" });
  r = await call("load");
  await call("upload", { name: "foto.webp", data });
  r = await call("load");
  assert.equal(r.state.media[0].approved, false);
  await call("upload", { name: "copy.webp", data }, {}, 400);
  const pdf = await PDFDocument.create();
  pdf.addPage();
  await call("upload", {
    name: "test.pdf",
    data: Buffer.from(await pdf.save()).toString("base64"),
  });
  r = await call("load");
  assert.equal(r.state.media.length, 2);
  await call(
    "media",
    { id: r.state.media[1].id, approved: true, confirm: "APROBAR" },
    {},
    400,
  );
  await call(
    "restore",
    { id: "../../package.json", confirm: "RESTAURAR" },
    {},
    400,
  );
  await call("push", { head: "main", confirm: "PUBLICAR" }, {}, 400);
  const symlink = path.join(cwd, "Evidencia");
  fs.symlinkSync(path.join(cwd, "src"), symlink);
  await call("load", {}, {}, 400);
});
