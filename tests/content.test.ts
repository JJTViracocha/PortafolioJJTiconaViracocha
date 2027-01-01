import { describe, it, expect } from "vitest";
import { age, convert, entry, visible, catalog, langs } from "../src/model";
import { items, profile } from "../src/data";
import { routes, url } from "../src/routes";
import { resume, focuses, type Focus } from "../src/cv";
describe("catálogo", () => {
  it("calcula edad en La Paz", () => {
    expect(age("2000-04-02", new Date("2026-04-02T03:59Z"))).toBe(25);
    expect(age("2000-04-02", new Date("2026-04-02T04:00Z"))).toBe(26);
  });
  it("filtra documentos internos y privilegia destacados", () => {
    const sample = items[0];
    expect(
      visible([
        entry.parse({ ...sample, visibility: undefined }),
        { ...sample, visibility: "draft" },
        sample,
      ]),
    ).toEqual([sample]);
  });
  it("rechaza enlaces ejecutables y fechas inexistentes", () => {
    for (const bad of [
      { links: { test: "javascript:example" } },
      { images: ["/../secret"] },
      { date: "2026-02-29" },
      { id: "../a" },
    ])
      expect(entry.safeParse({ ...items[0], ...bad }).success).toBe(false);
    expect(catalog.safeParse([items[0], items[0]]).success).toBe(false);
  });
  it("genera rutas únicas", () => {
    const urls = langs.flatMap((l) =>
      routes(items).map((r) => url(l, r.page, r.id)),
    );
    expect(new Set(urls).size).toBe(urls.length);
  });
  it("convierte sin perder precisión", () => {
    expect(convert("FF", 16)).toEqual(["11111111", "255", "FF"]);
    expect(convert("9007199254740993", 10)?.[1]).toBe("9007199254740993");
    expect(convert("102", 2)).toBeUndefined();
  });
  it("mantiene separadas las seis versiones profesionales", () => {
    const versions = langs.flatMap((l) =>
      Object.keys(focuses).map((f) =>
        resume(l, f as Focus, items, profile)
          .map((x) => x.text)
          .join(" "),
      ),
    );
    expect(new Set(versions).size).toBe(6);
    for (const text of versions) {
      expect(text).toContain(profile.name);
      expect(text).not.toMatch(/Música|Playlists/);
    }
  });
});
