export type { Item } from "./model.ts";
export const langs = ["es", "en"] as const;
export type Lang = (typeof langs)[number];
export function convert(value: string, base: number) {
  if (
    !(
      { 2: /^[01]+$/, 10: /^\d+$/, 16: /^[0-9a-f]+$/i } as Record<
        number,
        RegExp
      >
    )[base]?.test(value) ||
    value.length > 64
  )
    return;
  const n = BigInt((base === 16 ? "0x" : base === 2 ? "0b" : "") + value);
  return [2, 10, 16].map((b) => n.toString(b).toUpperCase());
}
export const path = (s: string) =>
  (process.env.NEXT_PUBLIC_BASE_PATH || "") + s;
export const site =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000" + path("");
