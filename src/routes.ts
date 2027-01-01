import type { Lang, Item } from "./model";
export const pages = {
  home: ["Inicio", "Home", "", ""],
  about: ["Sobre mí", "About", "sobre-mi", "about"],
  credentials: ["Credenciales", "Credentials", "credenciales", "credentials"],
  projects: ["Proyectos", "Projects", "proyectos", "projects"],
  skills: ["Tecnologías", "Skills", "tecnologias", "skills"],
  security: [
    "Ciberseguridad",
    "Cybersecurity",
    "ciberseguridad",
    "cybersecurity",
  ],
  experience: ["Experiencia", "Experience", "experiencia", "experience"],
  education: ["Formación", "Education", "formacion", "education"],
  cv: ["Currículum", "Résumé", "cv", "cv"],
  business: ["Emprendimiento", "Ventures", "emprendimiento", "ventures"],
  timeline: ["Trayectoria", "Timeline", "trayectoria", "timeline"],
  goals: ["Objetivos", "Goals", "objetivos", "goals"],
  interests: [
    "Biblioteca y música",
    "Books and music",
    "intereses",
    "interests",
  ],
  blog: ["Blog", "Blog", "blog", "blog"],
  contact: ["Contacto", "Contact", "contacto", "contact"],
};
export type Page = keyof typeof pages;
export const keys = Object.keys(pages) as Page[];
export function url(l: Lang, p: Page, id = "") {
  return (
    "/" + [l, pages[p][l === "es" ? 2 : 3], id].filter(Boolean).join("/") + "/"
  );
}
export function routes(items: Item[]) {
  return keys.flatMap((page) => [
    { page, id: "" },
    ...items
      .filter((i) =>
        page === "credentials"
          ? ["certifications", "diplomas", "courses", "achievements"].includes(
              i.section,
            )
          : (page === "projects" || page === "blog") && i.section === page,
      )
      .map((i) => ({ page, id: i.id })),
  ]);
}
