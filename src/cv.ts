import type { Item, Lang } from "./model.ts";
import type { profile } from "./data.ts";
export const focuses = {
  general: {
    es: "Tecnología y operaciones comerciales",
    en: "Technology and commercial operations",
    ids: ["viracochatyres", "jj-intellisoft", "linux"],
    esText:
      "Combino desarrollo full stack con experiencia en ventas, compras y gestión de inventario en un negocio familiar.",
    enText:
      "I combine full-stack development with hands-on experience in sales, purchasing and inventory at a family business.",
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
  const projects = focus.ids
    .map((id) => items.find((i) => i.id === id))
    .filter((i): i is Item => !!i);
  const rows: { kind: string; text: string }[] = [];
  function line(kind: string, text: string) {
    rows.push({ kind, text });
  }
  line("name", p.name);
  line("role", focus[l]);
  line("meta", [p.location, ...Object.values(p.social)].join("  |  "));
  line("heading", t("Perfil", "Profile"));
  line(
    "text",
    t(
      "Estudio Ingeniería en Ciberseguridad e Informática en la UTB e Informática en la UMSA.",
      "Cybersecurity and Computer Science student based in La Paz.",
    ) +
      " " +
      t(focus.esText, focus.enText),
  );
  line("heading", t("Tecnologías y herramientas", "Technologies and tools"));
  line("text", [...new Set(projects.flatMap((i) => i.tags))].join(" / "));
  line("heading", t("Proyectos seleccionados", "Selected projects"));
  for (const i of projects) {
    line("title", [i.title[l], i.status?.[l]].filter(Boolean).join(" - "));
    line("text", i.body[l]);
  }
  line("heading", t("Experiencia", "Experience"));
  for (const i of items.filter((x) => x.section === "experience")) {
    line("title", [i.title[l], i.category?.[l]].filter(Boolean).join(" - "));
    line("text", i.body[l]);
  }
  line("heading", t("Formación académica", "Education"));
  for (const i of items.filter((x) => x.section === "education")) {
    line("title", [i.title[l], i.status?.[l]].filter(Boolean).join(" - "));
    line("text", i.body[l]);
  }
  return rows;
}
