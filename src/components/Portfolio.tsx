import Contact from "./Contact";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Download,
  Search,
  MapPin,
  Menu,
  Sun,
  Moon,
  Monitor,
  ChevronDown,
  Github,
  X,
  Globe,
  Layers,
  Disc3,
  ShieldCheck,
  BookOpen,
  Headphones,
} from "lucide-react";
import { path, type Item } from "../shared";
import { keys, pages, url, type Page } from "../routes";
import type { Props } from "../pages/[...route]";
import { Article, Converter, Cv, Copy } from "./Tools";
const primary: Page[] = ["home", "about", "projects", "skills"];
const themes = ["auto", "dark", "light"];
const icons = [Monitor, Moon, Sun];
function clean(s: string) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
export default function Portfolio(props: Props) {
  const { l, page, id, items, profile: p, years, post } = props;
  const es = l === "es",
    t = (a: string, b: string) => (es ? a : b);
  const name = (k: Page) => pages[k][es ? 0 : 1];
  const href = (k: Page, s = "") => path(url(l, k, s));
  const group = (...s: string[]) => items.filter((i) => s.includes(i.section));
  const projects = group("projects");
  const isCredential = (i: Item) =>
    ["certifications", "courses", "diplomas", "achievements"].includes(
      i.section,
    );
  const relatedLinks = (i: Item) => (
    <div className="relations">
      {projects
        .filter(
          (x) =>
            i.related.includes(x.id) ||
            (isCredential(i) && x.tags.some((s) => i.tags.includes(s))),
        )
        .map((x) => (
          <a className="inline" key={x.id} href={href("projects", x.id)}>
            {x.title[l]} ↗
          </a>
        ))}
    </div>
  );

  const [zoom, setZoom] = useState(100),
    [slide, setSlide] = useState({ src: "", title: "" }),
    [searchOpen, setSearchOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [theme, setTheme] = useState(0),
    [menu, setMenu] = useState(false),
    [q, setQ] = useState(""),
    [filter, setFilter] = useState(""),
    [query, setQuery] = useState("");
  const next = (theme + 1) % 3,
    Theme = icons[theme] || Monitor;
  useEffect(() => {
    document.documentElement.lang = l;
    document.documentElement.dataset.ready = "true";
    try {
      localStorage.lang = l;
      setTheme(Math.max(0, themes.indexOf(localStorage.theme)));
    } catch {}
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        dialog.current?.showModal();
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [l]);
  const social = Object.entries(p.social)
    .filter(([key]) => ["LinkedIn", "GitHub"].includes(key))
    .map(([label, link]) => (
      <a className="inline" key={label} href={link}>
        {label === "GitHub" && <Github size={18} />}
        {label}
        <ArrowUpRight size={15} />
      </a>
    ));
  function link(k: Page) {
    return (
      <a key={k} href={href(k)} aria-current={page === k ? "page" : undefined}>
        {name(k)}
      </a>
    );
  }
  function tags(i: Item) {
    return (
      <div className="tags">
        {i.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    );
  }
  function cards(list: Item[]) {
    return (
      <div className="cards">
        {list.map((i) => (
          <a
            className={i.featured ? "card" : "card compact"}
            key={i.id}
            href={href(i.section === "blog" ? "blog" : "projects", i.id)}
          >
            {i.images.length ? (
              <img
                src={path(i.images[0])}
                alt=""
                loading="lazy"
                {...([
                  "/images/projects/jj.webp",
                  "/images/projects/vt.webp",
                ].includes(i.images[0])
                  ? {
                      width: 1360,
                      height: 615,
                      srcSet:
                        path(i.images[0].replace(".webp", "-624.webp")) +
                        " 624w, " +
                        path(i.images[0].replace(".webp", "-824.webp")) +
                        " 824w, " +
                        path(i.images[0]) +
                        " 1360w",
                      sizes:
                        "(max-width:720px) 89vw, (max-width:1480px) 42vw, 615px",
                    }
                  : {})}
              />
            ) : (
              i.featured && (
                <div className={"cover " + i.id} aria-hidden="true">
                  {i.id === "viracochatyres" ? <Disc3 /> : <Layers />}
                  <strong>{i.title[l]}</strong>
                </div>
              )
            )}
            <div className="inside">
              <small>
                {[i.category?.[l], i.status?.[l], i.date]
                  .filter(Boolean)
                  .join(" / ")}
              </small>
              <h3>
                {i.title[l]}
                <ArrowUpRight />
              </h3>
              <p>{i.body[l]}</p>
              {tags({ ...i, tags: i.tags.slice(0, 4) })}
            </div>
          </a>
        ))}
      </div>
    );
  }
  function media(i: Item) {
    return (
      <>
        {i.images.length > 0 && (
          <div className="gallery">
            {i.images.map((src, n) => (
              <a
                key={src}
                href={path(src)}
                onClick={(e) => {
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                  e.preventDefault();
                  setSlide({ src: path(src), title: i.alt?.[l] || i.title[l] });
                  setZoom(100);
                }}
              >
                <img
                  loading="lazy"
                  alt={i.alt?.[l] || i.title[l] + " " + (n + 1)}
                  src={path(src)}
                />
              </a>
            ))}
          </div>
        )}
        {Object.entries(i.links).map(([title, link]) => (
          <a key={link} className="btn" href={link}>
            {title}
            <ArrowUpRight />
          </a>
        ))}
        {i.verify && (
          <a href={i.verify} className="btn">
            {t("Verificar", "Verify")}
            <ShieldCheck />
          </a>
        )}
        {i.document && (
          <details>
            <summary>{t("Ver documento", "View document")}</summary>
            <iframe title={i.title[l]} src={path(i.document)} loading="lazy" />
            <a href={path(i.document)} download>
              {t("Descargar", "Download")}
            </a>
          </details>
        )}
      </>
    );
  }
  function rows(list: Item[], brief = false) {
    return (
      <div className="rows">
        {list.map((i, n) => {
          const expired =
            ["certifications", "diplomas", "courses"].includes(i.section) &&
            i.end &&
            i.end < new Date().toISOString().slice(0, i.end.length);
          return (
            <article key={i.id} id={i.id}>
              <div className="number">
                {i.logo ? (
                  <img src={path(i.logo)} alt="" />
                ) : i.id === "lectura" ? (
                  <BookOpen />
                ) : i.id === "musica" ? (
                  <Headphones />
                ) : (
                  i.date || String(n + 1).padStart(2, "0")
                )}
              </div>
              <div>
                <small>
                  {[
                    i.category?.[l],
                    expired ? t("Expirada", "Expired") : i.status?.[l],
                    i.issuer,
                    i.author,
                    i.credentialId,
                    i.end,
                    i.favorite ? t("Favorito", "Favorite") : null,
                  ]
                    .filter(Boolean)
                    .join(" / ")}
                </small>
                <h3>{i.title[l]}</h3>
                <p>{i.body[l]}</p>
                {!brief && (
                  <>
                    {i.bullets.length > 0 && (
                      <ul>
                        {i.bullets.map((b) => (
                          <li key={b.es}>{b[l]}</li>
                        ))}
                      </ul>
                    )}
                    {i.quote && <blockquote>{i.quote[l]}</blockquote>}
                    {relatedLinks(i)}
                  </>
                )}
                {i.progress != null && (
                  <progress
                    value={i.progress}
                    max="100"
                    aria-label={i.title[l]}
                  />
                )}{" "}
                {i.rating != null && i.rating + " / 5"}
                {!brief && (
                  <>
                    {i.details.map((d) => (
                      <details key={d.heading.es}>
                        <summary>{d.heading[l]}</summary>
                        <p>{d.text[l]}</p>
                      </details>
                    ))}
                    {tags(i)}
                    {media(i)}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }
  const heading = (heading: string, dest?: Page) => (
    <div className="sectionTitle">
      <h2>
        {heading}
        <span>.</span>
      </h2>
      {dest && (
        <a className="inline" href={href(dest)}>
          {t("Ver más", "View more")}
          <ArrowRight size={18} />
        </a>
      )}
    </div>
  );
  const current = items.find((i) => i.id === id);
  function listing(list: Item[], kind = "rows") {
    if (!list.length) return null;
    const categories = [
      ...new Set(
        list.flatMap((i) =>
          kind === "blog" ? i.tags : [i.category?.[l] || i.title[l]],
        ),
      ),
    ];
    const match = (s: string) => clean(s).includes(clean(q));
    const filtered = list.filter(
      (i) =>
        (!filter ||
          (kind === "blog"
            ? i.tags.includes(filter)
            : (i.category?.[l] || i.title[l]) === filter)) &&
        match(
          [i.title[l], i.body[l], i.issuer, i.author, i.date, ...i.tags].join(
            " ",
          ),
        ),
    );
    return (
      <>
        <div className="filters">
          <input
            type="search"
            aria-label={t("Buscar", "Search")}
            placeholder={t("Buscar…", "Search…")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            aria-label={t("Categoría", "Category")}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">
              {t("Todas las categorías", "All categories")}
            </option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        {!filtered.length ? (
          <p>
            {t(
              "Sin resultados. Prueba otro término.",
              "No matches. Try another term.",
            )}
          </p>
        ) : kind === "credentials" ? (
          <div className="archive">
            {filtered.map((i) => (
              <a className="record" key={i.id} href={href("credentials", i.id)}>
                {i.images.length ? (
                  <img
                    loading="lazy"
                    src={path(i.images[0])}
                    alt={i.alt?.[l] || ""}
                  />
                ) : (
                  <ShieldCheck size={64} />
                )}
                <div>
                  <small>
                    {i.issuer} · {i.date}
                  </small>
                  <h2>{i.title[l]}</h2>
                  <p>
                    {i.category?.[l]} ·{" "}
                    {i.verify
                      ? t("Verificación en línea", "Online verification")
                      : t("Extracto documental", "Document excerpt")}
                  </p>
                </div>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        ) : kind === "skills" ? (
          filtered.map((i) => (
            <section className="skill" id={i.id} key={i.id}>
              <h2>{i.title[l]}</h2>
              {i.tags
                .filter((s) => match(i.title[l]) || match(s))
                .map((s) => {
                  const related = items.filter(
                    (x) =>
                      (x.section === "projects" || isCredential(x)) &&
                      x.tags.includes(s),
                  );
                  const portfolioTool = [
                    "GitHub Actions",
                    "GitHub Pages",
                    "Vitest",
                    "Playwright",
                    "ESLint",
                    "Prettier",
                    "Git",
                    "GitHub",
                    "GitHub CLI",
                    "CI/CD",
                    "CI",
                  ].includes(s);
                  const used = related.some((x) =>
                    [
                      "jj-intellisoft",
                      "viracochatyres",
                      "canchas",
                      "android",
                      "artesanias",
                    ].includes(x.id),
                  );
                  return (
                    <div key={s}>
                      <b>{s}</b>
                      <small>
                        {portfolioTool
                          ? t("Uso práctico", "Practical use")
                          : s === "Electrónica"
                            ? t("Formación técnica", "Technical training")
                            : related.some(isCredential) && !used
                              ? t(
                                  "Formación complementaria",
                                  "Additional training",
                                )
                              : used
                                ? t("En proyectos", "Project use")
                                : related.length
                                  ? t("Formación académica", "Academic work")
                                  : t("Área de interés", "Area of interest")}
                      </small>
                      <div>
                        {portfolioTool && (
                          <a href="https://github.com/JJTViracocha/PortafolioJJTiconaViracocha">
                            {t("Portafolio JJTV", "JJTV Portfolio")} ↗
                          </a>
                        )}
                        {related.map((x) => (
                          <a
                            key={x.id}
                            href={href(
                              isCredential(x) ? "credentials" : "projects",
                              x.id,
                            )}
                          >
                            {x.title[l]} ↗{" "}
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </section>
          ))
        ) : kind === "rows" ? (
          rows(filtered)
        ) : (
          cards(filtered)
        )}
      </>
    );
  }
  const home = page === "home" && (
    <>
      <div className="hero">
        <div className="bio">
          <a className="available" href={href("contact")}>
            <i />
            {p.available
              ? t("Disponible para oportunidades", "Open to opportunities")
              : t("Contacto", "Contact")}
            <ArrowUpRight size={14} />
          </a>
          <h1>
            {p.short.split(" ")[0]}
            <br />
            {p.short.split(" ").slice(1).join(" ")}
            <span>.</span>
          </h1>
          <div className="role">{p.role[l]}</div>
          <p>{p.intro[l]}</p>
          <div className="actions">
            <a className="btn red" href={href("projects")}>
              {t("Ver proyectos", "View projects")}
              <ArrowRight />
            </a>
            <a
              className="btn"
              download
              href={path("/documents/cv/general-" + l + ".pdf")}
            >
              <Download />
              {t("Descargar CV", "Download CV")}
            </a>
          </div>
          <div className="meta">
            <span className="inline">
              <MapPin size={17} />
              {p.location}
            </span>
            {social}
          </div>
        </div>
        <div
          className="visual"
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--x",
              ((e.clientX - b.left) / b.width - 0.5) * 18 + "deg",
            );
          }}
        >
          <div className="gridlines" />
          <img
            width={p.photo ? undefined : 1280}
            height={p.photo ? undefined : 1350}
            className={p.photo ? "portrait" : "knot"}
            src={path(p.photo || "/branding/knot.webp")}
            srcSet={
              p.photo
                ? undefined
                : [480, 624, 800, 1280]
                    .map(
                      (w) =>
                        path(
                          "/branding/knot" +
                            (w === 1280 ? "" : "-" + w) +
                            ".webp",
                        ) +
                        " " +
                        w +
                        "w",
                    )
                    .join(", ")
            }
            sizes="(max-width: 720px) 76vw, (max-width: 1480px) 36vw, 520px"
            alt={p.photo ? p.short : ""}
            fetchPriority="high"
          />
          <span className="cross tl">+</span>
          <span className="cross tr">+</span>
          <span className="cross bl">+</span>
          <span className="cross br">+</span>
          <div className="fig">JJTV &nbsp; / &nbsp; 01</div>
        </div>
      </div>
      <section className="blockSection" id="work">
        {heading(t("Proyectos destacados", "Featured projects"), "projects")}
        {cards(projects.filter((i) => i.featured))}
      </section>
      <section className="blockSection">
        {heading(name("skills"), "skills")}
        <div className="tech">
          {[
            ...new Set(
              projects.filter((i) => i.featured).flatMap((i) => i.tags),
            ),
          ]
            .slice(0, 8)
            .map((s) => (
              <a
                href={
                  href("skills") +
                  "#" +
                  (group("skills").find((i) => i.tags.includes(s))?.id ||
                    "main")
                }
                key={s}
              >
                {s}
              </a>
            ))}
        </div>
      </section>
      {(["education", "experience", "goals"] as Page[]).map((k) => (
        <section className="blockSection" key={k}>
          {heading(name(k), k)}
          {rows(group(k).slice(0, 2), true)}
        </section>
      ))}
    </>
  );
  const searchItems = !searchOpen
    ? []
    : [
        ...keys.map((k) => [name(k), href(k), ""]),
        ...items.map((i) => [
          i.title[l],
          isCredential(i)
            ? href("credentials", i.id)
            : ["languages", "capabilities"].includes(i.section)
              ? href(i.section === "languages" ? "about" : "skills") +
                "#" +
                i.id
              : i.section === "projects" || i.section === "blog"
                ? href(i.section, i.id)
                : href(
                    keys.includes(i.section as Page)
                      ? (i.section as Page)
                      : ["music", "books"].includes(i.section)
                        ? "interests"
                        : i.section === "laboratories"
                          ? "security"
                          : i.section === "publications"
                            ? "blog"
                            : ["volunteering", "testimonials"].includes(
                                  i.section,
                                )
                              ? "experience"
                              : "education",
                  ) +
                  "#" +
                  i.id,
          i.tags.join(" "),
        ]),
      ];
  const results = searchItems
    .filter(([title, , tags]) =>
      clean(title + " " + tags).includes(clean(query)),
    )
    .sort(
      ([a], [b]) =>
        Number(clean(b).includes(clean(query))) -
        Number(clean(a).includes(clean(query))),
    );
  const credentials = group(
    "certifications",
    "courses",
    "diplomas",
    "achievements",
  );
  const content =
    page === "home" ? null : current ? (
      <>
        <a className="inline" href={href(page)}>
          ← {name(page)}
        </a>
        <h1>
          {current.title[l]}
          <span>.</span>
        </h1>
        <small>
          {[current.category?.[l], current.status?.[l], current.date]
            .filter(Boolean)
            .join(" / ")}
        </small>
        <p className="lead">{current.body[l]}</p>
        {page === "credentials" && (
          <p>
            {current.issuer} · {current.language || t("Español", "Spanish")}
            {current.end ? " / " + current.end : ""}
          </p>
        )}
        {page === "credentials" && !current.verify && (
          <p className="credentialNote">
            {t(
              "Extracto del documento original. Se han omitido datos personales y firmas.",
              "Excerpt from the original document. Personal data and signatures have been omitted.",
            )}
          </p>
        )}
        {tags(current)}
        {relatedLinks(current)}
        {current.section === "projects" &&
          current.featured &&
          current.images.length > 0 && (
            <figure className="showcase">
              {media(current)}
              <figcaption>
                {t(
                  "Vista local de la interfaz sin conexión al servidor.",
                  "Local interface captured with the server disconnected.",
                )}
              </figcaption>
            </figure>
          )}
        {["jj-intellisoft", "viracochatyres"].includes(current.id) && (
          <ol className="flow" aria-label={t("Arquitectura", "Architecture")}>
            {[
              current.id === "jj-intellisoft" ? "Next.js" : "React + Vite",
              "NestJS",
              "Prisma",
              "PostgreSQL",
            ].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        {current.details.map((d) => (
          <section className="detail" key={d.heading.es}>
            <h2>{d.heading[l]}</h2>
            <p>{d.text[l]}</p>
          </section>
        ))}
        {(current.section !== "projects" ||
          !current.featured ||
          !current.images.length) &&
          media(current)}
        {post && <Article text={post} es={es} />}
        <Copy es={es} />
        {page !== "credentials" && group(page).length > 1 && (
          <section className="blockSection">
            {heading(t("También te puede interesar", "Related work"))}
            {cards(
              group(page)
                .filter((i) => i.id !== id)
                .sort(
                  (a, b) =>
                    Number(b.tags.some((s) => current.tags.includes(s))) -
                    Number(a.tags.some((s) => current.tags.includes(s))),
                )
                .slice(0, 2),
            )}
          </section>
        )}
      </>
    ) : (
      <>
        <h1>
          {name(page)}
          <span>.</span>
        </h1>
        {page === "about" && (
          <p className="lead">
            {p.name} · {p.location} · {p.nationality[l]}
            {p.showCivil ? " · " + p.civil[l] : ""}
            {props.birthday ? " · " + props.birthday : ""}
            {years !== null ? " · " + years + t(" años", " years old") : ""}
          </p>
        )}
        {page === "credentials" ? (
          listing(credentials, "credentials")
        ) : page === "projects" ? (
          listing(projects, "projects")
        ) : page === "skills" ? (
          listing(group("skills"), "skills")
        ) : page === "cv" ? (
          <Cv {...props} />
        ) : page === "blog" ? (
          <>
            {group("blog").length ? (
              listing(group("blog"), "blog")
            ) : (
              <p className="lead">
                {t(
                  "Este espacio está reservado para notas técnicas y reflexiones universitarias. Mientras tanto, puedes conocer mis proyectos.",
                  "This space is for technical notes and university reflections. In the meantime, explore my projects.",
                )}
              </p>
            )}
            <div className="actions">
              <a className="btn" href={href("projects")}>
                {name("projects")}
                <ArrowRight />
              </a>
              <a className="btn" href={path("/" + l + "/feed.xml")}>
                RSS
              </a>
            </div>
            {rows(group("publications"))}
          </>
        ) : page === "about" ? (
          <>
            <blockquote className="manifest">
              {t(
                "Desarrollar. Proteger. Innovar.",
                "Develop. Secure. Innovate.",
              )}
            </blockquote>
            {p.aboutPhoto && p.photo && (
              <img className="aboutPhoto" src={path(p.photo)} alt={p.short} />
            )}
            {rows(group("about"))}
            {heading(t("Idiomas", "Languages"))}
            {rows(group("languages"))}
            <div className="actions">
              {social}
              {link("timeline")}
              {link("goals")}
              {link("contact")}
            </div>
          </>
        ) : page === "timeline" ? (
          <>
            <div className="actions">
              {group("timeline").map((i) => (
                <a key={i.id} href={"#" + i.id}>
                  {i.title[l]} ↘
                </a>
              ))}
            </div>
            {rows(group(page))}
          </>
        ) : (
          rows(group(page))
        )}
        {page === "skills" && (
          <>
            {heading(t("Capacidades en práctica", "Capabilities in practice"))}
            {rows(group("capabilities"))}
          </>
        )}
        {page === "education" && credentials.length > 0 && (
          <>
            {heading(
              t(
                "Credenciales y formación continua",
                "Credentials and continuing education",
              ),
            )}
            <a className="btn red" href={href("credentials")}>
              {name("credentials")} · {credentials.length} <ArrowRight />
            </a>
          </>
        )}
        {page === "experience" && rows(group("volunteering", "testimonials"))}
        {page === "business" && (
          <>{cards(projects.filter((i) => i.featured))}</>
        )}
        {page === "interests" && (
          <>
            {group("books", "music").length > 0 &&
              listing(group("books", "music"))}
            {p.social.YouTube && (
              <a className="btn" href={p.social.YouTube}>
                YouTube ↗
              </a>
            )}
          </>
        )}
        {page === "security" && (
          <>
            <p className="lead">
              {t(
                "Me interesan el control de acceso, los registros de seguridad y la protección de servicios web y bases de datos.",
                "I’m interested in access control, security logs and protecting web services and databases.",
              )}
            </p>
            {heading(t("Laboratorios y estudios", "Labs and research"))}
            {cards(
              projects.filter((i) => ["modsecurity", "linux"].includes(i.id)),
            )}
            {group("laboratories").length > 0 && (
              <>
                {heading(t("Laboratorios", "Labs"))}
                {rows(group("laboratories"))}
              </>
            )}
            <Converter es={es} />
          </>
        )}
        {page === "contact" && <Contact {...props} />}
        {page === "timeline" &&
          rows(
            group("achievements", "experience", "education", "certifications")
              .filter((i) => i.date)
              .sort((a, b) => a.date!.localeCompare(b.date!)),
          )}
      </>
    );
  return (
    <>
      <a className="skip" href="#main">
        {t("Saltar al contenido", "Skip to content")}
      </a>
      <header id="top">
        <div className="wrap bar">
          <a
            className="logo"
            href={href("home")}
            aria-label={"JJTV. " + p.short}
          >
            JJTV<span>.</span>
          </a>
          <nav>
            {primary.map(link)}
            <button aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {t("Más", "More")}
              <ChevronDown size={15} />
            </button>
          </nav>
          <div className="tools">
            <button
              aria-label={t("Buscar", "Search")}
              onClick={() => {
                setSearchOpen(true);
                dialog.current?.showModal();
              }}
            >
              <Search />
            </button>
            <a
              onClick={() => {
                try {
                  localStorage.lang = es ? "en" : "es";
                } catch {}
              }}
              href={path(url(es ? "en" : "es", page, id))}
              hrefLang={es ? "en" : "es"}
            >
              <Globe size={16} />
              {es ? "EN" : "ES"}
            </a>
            <button
              title={t("Tema", "Theme") + " · " + themes[theme]}
              aria-label={
                t("Cambiar tema", "Change theme") + " · " + themes[next]
              }
              onClick={() => {
                setTheme(next);
                document.documentElement.dataset.theme = themes[next];
                try {
                  localStorage.theme = themes[next];
                } catch {}
              }}
            >
              <Theme />
            </button>
            <a className="contact" href={href("contact")}>
              {t("Contactar", "Contact")}
              <ArrowUpRight size={17} />
            </a>
            <button
              className="mobile"
              aria-label="Menu"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
          {menu && <div className="dropdown">{keys.map(link)}</div>}
        </div>
      </header>
      {slide.src && (
        <dialog
          className="viewer"
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          onClose={() => setSlide({ src: "", title: "" })}
          aria-label={t("Visor", "Viewer")}
        >
          <div>
            <button onClick={(e) => e.currentTarget.closest("dialog")?.close()}>
              {t("Cerrar", "Close")} ×
            </button>
            <label>
              Zoom {zoom}%{" "}
              <input
                type="range"
                min="50"
                max="300"
                step="10"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </label>
            <a href={slide.src} target="_blank" rel="noreferrer">
              {t("Abrir", "Open")} ↗
            </a>
          </div>
          <section>
            {slide.src && (
              <img
                src={slide.src}
                alt={slide.title}
                style={{ width: zoom + "%", maxWidth: "none" }}
              />
            )}
          </section>
        </dialog>
      )}
      <dialog
        onClose={() => setSearchOpen(false)}
        ref={dialog}
        aria-label={t("Búsqueda", "Search")}
      >
        <div className="flex gap-3">
          <input
            autoFocus
            type="search"
            placeholder={t(
              "Buscar páginas, proyectos y tecnologías",
              "Search pages, projects and skills",
            )}
            aria-label={t("Buscar", "Search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            onClick={() => dialog.current?.close()}
            aria-label={t("Cerrar", "Close")}
          >
            <X />
          </button>
        </div>
        {results.map(([title, u]) => (
          <a key={u} href={u} onClick={() => dialog.current?.close()}>
            {title}
            <ArrowUpRight size={16} />
          </a>
        ))}
        {!results.length && <p>{t("Sin resultados", "No results")}</p>}
      </dialog>
      <main
        id="main"
        className={"wrap " + (page === "home" ? "" : "section " + page)}
      >
        {page === "home" ? home : content}
      </main>
      <footer className="wrap">
        <div className="flex justify-between items-center">
          <a className="logo" href={href("home")}>
            JJTV<span>.</span>
          </a>
          <a href="#top" aria-label={t("Volver arriba", "Back to top")}>
            <ArrowUp />
          </a>
        </div>
        <div className="links">{keys.map(link)}</div>
        <div className="meta">
          {p.name}
          <a className="inline" href={href("cv")}>
            <ArrowDown size={16} />
            CV
          </a>
          {social}
        </div>
      </footer>
    </>
  );
}
