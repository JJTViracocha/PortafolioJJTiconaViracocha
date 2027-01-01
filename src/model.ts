import { z } from "zod";
export const langs = ["es", "en"] as const;
export type Lang = (typeof langs)[number];
export const sections = [
  "projects",
  "education",
  "experience",
  "skills",
  "certifications",
  "diplomas",
  "courses",
  "achievements",
  "laboratories",
  "publications",
  "books",
  "music",
  "goals",
  "volunteering",
  "testimonials",
  "timeline",
  "blog",
  "about",
  "contact",
  "security",
  "business",
  "interests",
  "capabilities",
  "languages",
] as const;
export const label = z
  .object({ es: z.string().trim().min(1), en: z.string().trim().min(1) })
  .strict();
const local = z
  .string()
  .regex(
    /^\/(?:images|documents|branding)\/[\w/-]+\.(pdf|png|webp|jpg|jpeg|avif)$/,
  );
export const link = z
  .string()
  .regex(/^(https:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+)$/);
export const profileSchema = z
  .object({
    name: z.string(),
    short: z.string(),
    role: label,
    location: z.string(),
    social: z.record(
      z.string().regex(/^[A-Za-z0-9 _-]+$/),
      z.union([link, z.string().regex(/^tel:\+\d{7,15}$/)]),
    ),
    showCivil: z.boolean(),
    showBirth: z.boolean(),
    civil: label,
    nationality: label,
    seo: label,
    available: z.boolean(),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i),
    hidden: z.array(z.string()),
    cv: z.record(
      z.string().regex(/^(general|security|software)-(es|en)$/),
      z
        .object({
          tel: z.boolean().optional(),
          projects: z.array(z.string()).optional(),
          experience: z.array(z.string()).optional(),
          credentials: z.array(z.string()).optional(),
          technologies: z.array(z.string()).optional(),
          summary: z.string().optional(),
          contacts: z.array(z.string()).optional(),
        })
        .strict(),
    ),
    photo: z.union([local, z.literal("")]),
    showAge: z.boolean(),
    intro: label,
  })
  .strict();
const date = z
  .string()
  .regex(/^\d{4}(-(?:0[1-9]|1[012])(-(?:0[1-9]|[12]\d|3[01]))?)?$/)
  .refine((s) => s.length !== 10 || z.iso.date().safeParse(s).success);
export const entry = z
  .object({
    section: z.enum(sections),
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: label,
    body: label,
    category: label.optional(),
    status: label.optional(),
    visibility: z
      .enum(["public", "private", "draft", "hidden"])
      .default("private"),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    date: date.optional(),
    end: date.optional(),
    tags: z.array(z.string()).default([]),
    images: z.array(local).default([]),
    links: z.record(z.string(), link).default({}),
    document: local.optional(),
    details: z.array(z.object({ heading: label, text: label })).default([]),
    issuer: z.string().optional(),
    logo: local.optional(),
    credentialId: z.string().optional(),
    verify: link.optional(),
    author: z.string().optional(),
    related: z.array(z.string()).default([]),
    alt: label.optional(),
    article: label.optional(),
    language: z.string().optional(),
    quote: label.optional(),
    bullets: z.array(label).default([]),
    favorite: z.boolean().optional(),
    progress: z.number().min(0).max(100).optional(),
    rating: z.number().min(0).max(5).optional(),
  })
  .strict();
export type Item = z.infer<typeof entry>;
export const catalog = z
  .array(entry)
  .refine((a) => new Set(a.map((i) => i.id)).size === a.length, "ID duplicado");
export function visible(items: Item[]) {
  return items
    .filter((i) => i.visibility === "public")
    .sort(
      (a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order,
    );
}
export function age(birth: string, now = new Date()) {
  const today = now.toLocaleDateString("sv-SE", { timeZone: "America/La_Paz" });
  return (
    +today.slice(0, 4) -
    Number(birth.slice(0, 4)) -
    Number(today.slice(5) < birth.slice(5))
  );
}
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
