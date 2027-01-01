import type { Item, Lang } from "./model.ts";
import type { profile } from "./data.ts";
export const focuses = {
  general: {
    es: "Tecnología y operaciones comerciales",
    en: "Technology and commercial operations",
    ids: ["viracochatyres", "jj-intellisoft", "linux"],
    esText:
      "Combino desarrollo full stack con experiencia en ventas, compras y gestión de inventario en el sector de neumáticos.",
    enText:
      "I combine full-stack development with hands-on experience in sales, purchasing and inventory in the tire industry.",
  },
  security: {
    es: "Ciberseguridad y sistemas",
    en: "Cybersecurity and systems",
    ids: ["modsecurity", "linux", "jj-intellisoft"],
    esText:
      "Me enfoco en seguridad web, control de acceso y administración de servicios Linux. Busco aplicar mi formación en seguridad defensiva.",
    enText:
      "I focus on web security, access control and Linux services. I am looking to apply my academic training in defensive security.",
  },
  software: {
    es: "Desarrollo de software full stack",
    en: "Full-stack software development",
    ids: ["jj-intellisoft", "viracochatyres", "canchas"],
    esText:
      "Desarrollo aplicaciones con React, TypeScript y PostgreSQL. Me interesa traducir requisitos comerciales en interfaces y servicios mantenibles.",
    enText:
      "I build applications with React, TypeScript and PostgreSQL. I enjoy translating business requirements into maintainable interfaces and services.",
  },
};
export type Focus = keyof typeof focuses;
export function resume(l: Lang, f: Focus, items: Item[], p: typeof profile) {
  const t = (a: string, b: string) => (l === "es" ? a : b);
  const focus = focuses[f];
  const cfg = p.cv[f + "-" + l] || {};
  const select = (ids: string[], sections: string[]) =>
    ids.flatMap((id) =>
      items.filter((i) => i.id === id && sections.includes(i.section)),
    );
  const projects = select(cfg.projects || focus.ids, ["projects"]);
  const rows: { kind: string; text: string; link?: string }[] = [];
  function line(kind: string, text: string, link?: string) {
    if (text) rows.push({ kind, text, link });
  }
  line("name", p.name);
  line("role", focus[l]);
  line("meta", p.location);
  for (const k of ["Email", "LinkedIn", "GitHub", "Portfolio", "Tel"]) {
    const link =
      k === "Portfolio"
        ? "https://jjtviracocha.github.io/PortafolioJJTiconaViracocha/"
        : p.social[k];
    if (
      !link ||
      (k === "Tel" && !cfg.tel) ||
      (cfg.contacts && !cfg.contacts.includes(k))
    )
      continue;
    line("meta", link.replace(/^(mailto:|tel:)/, ""), link);
  }
  line("heading", t("Perfil", "Profile"));
  line("text", cfg.summary || t(focus.esText, focus.enText));
  line("heading", t("Experiencia", "Experience"));
  for (const i of items.filter(
    (x) =>
      x.section === "experience" &&
      (!cfg.experience || cfg.experience.includes(x.id)),
  )) {
    line("title", [i.title[l], i.category?.[l]].filter(Boolean).join(" - "));
    line("text", i.body[l]);
  }
  line("heading", t("Formación universitaria", "University education"));
  for (const i of items.filter(
    (x) => x.section === "education" && ["utb", "umsa"].includes(x.id),
  )) {
    line("title", i.title[l]);
    line("text", i.body[l]);
  }
  line("page", p.short + "   /   " + focus[l]);
  line("heading", t("Proyectos seleccionados", "Selected projects"));
  for (const i of projects) {
    line("title", [i.title[l], i.status?.[l]].filter(Boolean).join(" - "));
    line("text", i.body[l]);
    if (i.details.length)
      line(
        "text",
        (
          i.details.find((d) => d.heading.es === "Decisión de diseño") ||
          i.details[0]
        ).text[l],
      );
  }
  line("heading", t("Tecnologías y herramientas", "Technologies and tools"));
  line(
    "text",
    (
      cfg.technologies ||
      {
        general: [
          "TypeScript",
          "React",
          "PostgreSQL",
          "NestJS",
          "Docker",
          "Linux",
        ],
        security: [
          "Linux",
          "Apache",
          "ModSecurity",
          "OWASP CRS",
          "TLS",
          "RBAC",
          "TOTP",
          "Argon2",
        ],
        software: [
          "TypeScript",
          "React",
          "Next.js",
          "NestJS",
          "Prisma",
          "PostgreSQL",
          "Docker",
          "Express",
        ],
      }[f].filter((tag) => projects.some((i) => i.tags.includes(tag)))
    ).join(" / "),
  );
  const creds = select(
    cfg.credentials ||
      {
        general: [
          "redes-comunitarias",
          "digital-awareness",
          "ensamblaje",
          "encuentro",
        ],
        software: ["kotlin", "digital-awareness", "ingenieria-utb"],
        security: [
          "redes-comunitarias",
          "forense",
          "amenazas",
          "digital-awareness",
        ],
      }[f],
    ["courses", "certifications", "diplomas", "achievements"],
  );
  if (creds.length)
    line("heading", t("Formación complementaria", "Additional learning"));
  for (const i of creds)
    line(
      "text",
      [i.title[l], i.category?.[l], i.issuer, i.date?.slice(0, 4)]
        .filter(Boolean)
        .join(" · "),
      i.verify,
    );
  line("heading", t("Idiomas", "Languages"));
  for (const i of items.filter((i) => i.section === "languages"))
    line("text", i.title[l] + " - " + i.body[l]);
  line("heading", t("Competencias", "Skills"));
  line(
    "text",
    t(
      ...((
        {
          general: [
            "Negociación, selección de proveedores, análisis de requisitos y comunicación con clientes.",
            "Negotiation, supplier evaluation, requirements analysis and customer communication.",
          ],
          security: [
            "Análisis de registros, documentación técnica, investigación y diagnóstico de servicios.",
            "Log analysis, technical writing, research and service troubleshooting.",
          ],
          software: [
            "Modelado relacional, diseño de interfaces, integración de API y pruebas.",
            "Relational modeling, interface design, API integration and testing.",
          ],
        } as const
      )[f] as unknown as [string, string]),
    ),
  );
  return rows;
}
