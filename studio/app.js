const $ = (s) => document.querySelector(s);
const esc = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (k) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        k
      ],
  );
const screenEl = $("#screen"),
  dialog = $("dialog"),
  modal = $("#modal");
const nav = [
  "Resumen",
  "Contenido",
  "Perfil y redes",
  "Credenciales",
  "Multimedia",
  "Evidencias",
  "Biblioteca",
  "Música",
  "Currículums",
  "Historial",
  "Publicación",
];
const names = {
  projects: "Proyectos",
  education: "Formación",
  experience: "Experiencia",
  skills: "Tecnologías",
  courses: "Cursos e insignias",
  certifications: "Certificaciones",
  diplomas: "Diplomas",
  achievements: "Logros",
  laboratories: "Laboratorios",
  publications: "Publicaciones",
  books: "Libros",
  music: "Música y listas",
  goals: "Objetivos",
  volunteering: "Voluntariado",
  testimonials: "Testimonios",
  timeline: "Trayectoria",
  blog: "Blog",
  about: "Biografía",
  contact: "Contacto",
  security: "Ciberseguridad",
  business: "Emprendimiento",
  interests: "Intereses",
  capabilities: "Capacidades",
  languages: "Idiomas",
};
const vis = {
  draft: "Borrador",
  hidden: "Oculto",
  private: "Privado",
  public: "Público",
};
const credentials = ["courses", "certifications", "diplomas", "achievements"];
const field = (id, label, v = "", kind = "input") =>
  `<label>${esc(label)}${kind === "area" ? `<textarea id="${id}">${esc(v)}</textarea>` : `<input type="${kind === "input" ? "text" : kind}" id="${id}" value="${esc(v)}">`}</label>`;
const pair = (key, label, obj = {}, kind) =>
  `<div class="grid">${["es", "en"].map((l) => field(key + l, label + " · " + l.toUpperCase(), obj?.[l], kind)).join("")}</div>`;
const check = (id, label, v) =>
  `<label><input type="checkbox" id="${id}" ${v ? "checked" : ""}> ${esc(label)}</label>`;
const opts = (map, value) =>
  Object.entries(map)
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}" ${value === k ? "selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
const select = (id, map, value) =>
  `<select aria-label="${id}" id="${id}">${opts(map, value)}</select>`;
const val = (id) => $("#" + id).value.trim(),
  checked = (id) => $("#" + id).checked;
const split = (id) =>
  val(id)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const both = (id) => ({ es: val(id + "es"), en: val(id + "en") });
const pretty = (x) => JSON.stringify(x, null, 2);
let data,
  state,
  current = 0,
  filter = "",
  timer;
function tell(s) {
  clearTimeout(timer);
  $("output").textContent = s;
  timer = setTimeout(() => ($("output").textContent = ""), 6500);
}
async function api(op, args = {}) {
  const r = await fetch("/api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Studio": $("[name=csrf]").content,
    },
    body: JSON.stringify({ op, revision: data?.revision, ...args }),
  });
  const result = await r
    .json()
    .catch(() => ({ error: "Solicitud rechazada o tarea en curso" }));
  if (!r.ok) throw Error(result.error);
  return result;
}
window.addEventListener("unhandledrejection", (e) => {
  const msg = e.reason.message;
  if (dialog.open) {
    $("#problem").textContent = msg;
    $("#problem").scrollIntoView();
  } else tell(msg);
});
function openForm(html) {
  modal.innerHTML = html + '<p id="problem" role="alert" class="error"></p>';
  dialog.showModal();
  dialog.scrollTop = 0;
}
let dirty = false;
function changed() {
  dirty = true;
  $("#crumb").textContent = nav[current] + " · Sin guardar";
}
function discard() {
  if (dirty && !confirm("¿Descartar los cambios sin guardar?")) return false;
  dirty = false;
  $("#crumb").textContent = nav[current];
  return true;
}
document.addEventListener("input", (e) => {
  if (e.target.id === "cv") return;
  if (dialog.open || current === 2 || current === 8) changed();
});
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
};
dialog.oncancel = (e) => {
  if (!discard()) e.preventDefault();
};
$("#close").onclick = () => {
  if (discard()) dialog.close();
};
async function refresh() {
  data = await api("load");
  dirty = false;
  state = data.state;
  render(current);
}
async function mutate(op, args) {
  await api(op, args);
  dialog.close();
  await refresh();
  tell("Guardado localmente · copia de seguridad creada");
}
const save = (next, confirm = "") => mutate("save", { state: next, confirm });
$("nav").innerHTML = nav
  .map(
    (n, i) =>
      `<button><i>${["◫", "≡", "◎", "◇", "▧", "⌕", "▥", "♫", "▤", "↶", "↑"][i]}</i>${n}</button>`,
  )
  .join("");
$("nav")
  .querySelectorAll("button")
  .forEach(
    (el, i) =>
      (el.onclick = () => {
        filter = "";
        render(i);
      }),
  );
$("#publish").onclick = () => render(10);
function render(i) {
  if (!discard()) return;
  current = i;
  $("#crumb").textContent = nav[i];
  $("nav")
    .querySelectorAll("button")
    .forEach((b, n) => b.classList.toggle("active", i === n));
  screenEl.innerHTML = `<h2>${nav[i]}</h2>`;
  [
    dashboard,
    catalog,
    profile,
    catalog,
    media,
    media,
    catalog,
    catalog,
    cvs,
    historyPage,
    publication,
  ][i]();
}
function dashboard() {
  const all = state.items,
    live = all.filter((i) => i.visibility === "public"),
    count = (s) => live.filter((i) => i.section === s).length;
  const stats = [
    ["Proyectos", count("projects"), 1, "projects"],
    [
      "Credenciales",
      live.filter((i) => credentials.includes(i.section)).length,
      3,
    ],
    ["Experiencias", count("experience"), 1, "experience"],
    ["Formación", count("education"), 1, "education"],
    ["Libros", count("books"), 6],
    ["Música y listas", count("music"), 7],
    ["Artículos", count("blog"), 1, "blog"],
    ["Evidencias", data.evidence.length, 5],
  ];
  screenEl.innerHTML += `<section class="hero"><img alt="" src="/knot.webp"><h3>${esc(state.profile.short)}</h3><p>${live.length} entradas públicas · ${all.length - live.length} sin publicar</p><button id="new">＋ Crear entrada</button></section><div class="stats">${stats.map(([k, n]) => `<button><b>${n}</b>${k}</button>`).join("")}</div><div class="grid"><div class="panel"><h3>Revisión editorial</h3><p>${all.filter((i) => i.section === "projects" && i.visibility !== "public").length} proyectos sin publicar · ${all.filter((i) => i.visibility === "draft").length} borradores</p><p>${all.filter((i) => i.title.en && i.body.en).length} de ${all.length} fichas bilingües</p><p>${data.images} imágenes · ${data.documents} documentos</p><p>${data.validated ? "Validación local completa" : "Validación pendiente"}</p></div><div class="panel"><h3>Control de versiones</h3><pre>${esc(data.git)}</pre><button id="deploy">Consultar última publicación</button><p id="remote"></p></div></div>`;
  document.querySelectorAll(".stats button").forEach(
    (b, i) =>
      (b.onclick = () => {
        filter = stats[i][3] || "";
        render(stats[i][2]);
      }),
  );
  $("#new").onclick = () => edit(-1);
  deployment();
}
function deployment() {
  $("#deploy").onclick = async () => {
    const el = $("#remote");
    el.textContent = "Consultando…";
    el.textContent = (await api("deployment")).log;
  };
}
function catalog() {
  const group =
    current === 3
      ? credentials
      : current === 6
        ? ["books"]
        : current === 7
          ? ["music"]
          : data.sections;
  if (!group.includes(filter)) filter = "";
  screenEl.innerHTML += `<div class="bar"><input id="search" aria-label="Buscar" placeholder="Buscar por título, etiqueta o emisor">${select("section", { "": "Todas las secciones", ...Object.fromEntries(group.map((s) => [s, names[s]])) }, filter)}${select("visibility", { "": "Todos los estados", ...vis })}<button class="primary" id="new">＋ Nueva ficha</button></div><div id="import"></div><div class="panel" id="list"></div>`;
  function list() {
    filter = val("section");
    const rows = state.items
      .map((i, n) => ({ ...i, n }))
      .filter(
        (i) =>
          group.includes(i.section) &&
          (!filter || i.section === filter) &&
          (!val("visibility") || i.visibility === val("visibility")) &&
          JSON.stringify([i.title, i.issuer, i.tags])
            .toLowerCase()
            .includes(val("search").toLowerCase()),
      )
      .sort((a, b) => a.order - b.order);
    $("#list").innerHTML =
      rows
        .map(
          (i) =>
            `<div class="row"><div class="grow"><strong>${esc(i.title.es)}</strong><small>${names[i.section]} · ${esc(i.id)} · ${i.order}</small></div><span class="pill ${i.visibility === "public" ? "" : "muted"}">${vis[i.visibility]}</span><button data-edit="${i.n}">Editar</button><button data-dup="${i.n}">Duplicar</button></div>`,
        )
        .join("") || "Sin entradas en esta selección.";
    $("#list")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () =>
            edit(
              Number(b.dataset.edit ?? b.dataset.dup),
              b.hasAttribute("data-dup"),
            )),
      );
  }
  $("#search").oninput =
    $("#section").onchange =
    $("#visibility").onchange =
      list;
  list();
  $("#new").onclick = () => edit(-1, false, { section: filter || group[0] });
  if (current === 6) {
    $("#import").innerHTML =
      '<div class="bar"><input placeholder="Título, autor o ISBN" id="isbn"><button id="lookup">Buscar en Open Library</button></div><div id="books"></div>';
    $("#lookup").onclick = async () => {
      if (!val("isbn")) return;
      const r = await fetch(
        "https://openlibrary.org/search.json?limit=5&q=" +
          encodeURIComponent(val("isbn")),
      );
      if (!r.ok)
        throw Error(
          "Open Library no respondió. Puedes crear una ficha manualmente.",
        );
      const docs = (await r.json()).docs;
      $("#books").innerHTML =
        docs
          .map(
            (i) =>
              `<button>${esc(i.title)} · ${esc(i.author_name?.[0])}</button>`,
          )
          .join("") || "Sin resultados";
      $("#books")
        .querySelectorAll("button")
        .forEach(
          (b, i) =>
            (b.onclick = () =>
              edit(-1, false, {
                section: "books",
                author: docs[i].author_name?.join(", "),
                tags: docs[i].subject?.slice(0, 2) || [],
                links: /^\/works\/OL\d+W$/.test(docs[i].key)
                  ? { "Open Library": "https://openlibrary.org" + docs[i].key }
                  : {},
                title: { es: docs[i].title, en: docs[i].title },
              })),
        );
    };
  }
  if (current === 7) {
    $("#import").innerHTML =
      '<details><summary>Importar enlaces, CSV o Google Takeout</summary><p>Usa CSV con Video ID o URL y columnas Title, Artist y Genre, JSON de Takeout o enlaces de YouTube. Elige uno para crear una ficha privada.</p><input type="file" id="takeout"><textarea id="urls"></textarea><button id="parse">Revisar selección</button><div id="results"></div></details>';
    $("#takeout").onchange = async (e) => {
      const f = e.target.files[0];
      if (f?.size <= 10000000) $("#urls").value = await f.text();
      else tell("Máximo 10 MB");
    };
    $("#parse").onclick = () => {
      const source = val("urls");
      if (source.length > 10000000) return tell("Máximo 10 MB");
      const songs = new Map();
      function add(value, title = "", artist = "", genre = "") {
        let u = value?.trim();
        if (/^[\w-]{11}$/.test(u)) u = "https://www.youtube.com/watch?v=" + u;
        if (!/^https:\/\//i.test(u)) return;
        try {
          const url = new URL(u);
          if (
            !/^(?:(?:www|music)\.)?(?:youtube\.com|youtu\.be)$/.test(
              url.hostname,
            )
          )
            return;
          const video = url.hostname.endsWith("youtu.be")
              ? url.pathname.slice(1)
              : url.searchParams.get("v"),
            list = url.searchParams.get("list");
          const key =
            video && /^[\w-]{11}$/.test(video)
              ? "watch?v=" + video
              : list && /^[\w-]+$/.test(list)
                ? "playlist?list=" + list
                : "";
          if (key && !songs.has(key))
            songs.set(key, {
              url: "https://www.youtube.com/" + key,
              title,
              artist,
              genre,
              list: key.startsWith("playlist"),
            });
        } catch {}
      }
      if (source.startsWith("[") || source.startsWith("{")) {
        try {
          const parsed = JSON.parse(source);
          for (const row of Array.isArray(parsed) ? parsed : [parsed])
            add(
              row.titleUrl || row.url || row.videoId,
              String(row.title || "").replace(/^(Watched |Has visto )/, ""),
              row.artist,
              row.genre,
            );
        } catch {
          return tell(
            "JSON no válido. Selecciona un archivo de Takeout descomprimido.",
          );
        }
      } else {
        let header = [];
        for (const line of source.split(/\r?\n/)) {
          if (line.length > 8192) continue;
          const cells = line
            .split(/[,;\t](?=(?:[^"]*"[^"]*")*[^"]*$)/)
            .map((x) => x.trim().replace(/^"|"$/g, "").replaceAll('""', '"'));
          if (
            cells.some((x) =>
              /^(video id|url|enlace|id de vídeo|video url)$/i.test(x),
            )
          ) {
            header = cells.map((x) => x.toLowerCase());
            continue;
          }
          const column = (re) =>
            cells[header.findIndex((x) => re.test(x))] || "";
          add(
            column(/^(video id|url|enlace|id de vídeo|video url)$/) || cells[0],
            column(/title|título|canción/),
            column(/artist/),
            column(/genre|género/),
          );
          for (const m of line.matchAll(/https:\/\/[^\s,";]+/g)) add(m[0]);
        }
      }
      const rows = Array.from(songs.values());
      let start = 0;
      function draw() {
        const results = $("#results");
        results.innerHTML = rows.length
          ? `<p>${rows.length} enlaces únicos · ${start + 1}–${Math.min(start + 50, rows.length)}. Elige un enlace, revisa sus datos y guarda como borrador.</p>` +
            rows
              .slice(start, start + 50)
              .map(
                (x, i) =>
                  `<div class="row"><a class="grow" href="${esc(x.url)}" target="_blank" rel="noreferrer">${esc(x.title || x.url)}</a><button data-song="${i + start}">Seleccionar</button></div>`,
              )
              .join("") +
            (start ? '<button id="prev">Anterior</button>' : "") +
            (rows.length > start + 50
              ? '<button id="next">Siguiente</button>'
              : "")
          : "No se reconocieron enlaces de YouTube";
        if ($("#prev"))
          $("#prev").onclick = () => {
            start -= 50;
            draw();
          };
        if ($("#next"))
          $("#next").onclick = () => {
            start += 50;
            draw();
          };
        results.querySelectorAll("[data-song]").forEach(
          (btn) =>
            (btn.onclick = () => {
              const x = rows[Number(btn.dataset.song)];
              edit(-1, false, {
                section: "music",
                visibility: "draft",
                title: { es: x.title, en: x.title },
                author: x.artist,
                tags: x.genre ? [x.genre] : [],
                category: x.list ? { es: "Lista", en: "Playlist" } : undefined,
                links: { YouTube: x.url },
              });
            }),
        );
      }
      draw();
    };
  }
}

function problem(t) {
  $("#problem").textContent = t;
  $("#problem").scrollIntoView();
}
function asset(id, label, value, pdf = false) {
  const options = { "": "Ninguno" };
  for (const n of data.assets)
    if (n.endsWith(".pdf") === pdf) options[n] = n.slice(1);
  if (!pdf)
    for (const m of state.media)
      if (m.approved) options["/images/studio/" + m.id] = m.name;
  if (value && !options[value]) options[value] = value;
  return "<label>" + esc(label) + select(id, options, value) + "</label>";
}
function repeat(id, label, values = [], fields, get) {
  const root = $("#" + id);
  let seq = 0;
  root.innerHTML = "<button>+ Añadir " + label + "</button>";
  function add(v) {
    const k = id + ++seq,
      row = document.createElement("fieldset");
    row.id = k + "row";
    row.innerHTML = fields(k, v) + "<button>Quitar " + label + "</button>";
    row.lastElementChild.onclick = () => {
      if (confirm("¿Quitar " + label + "?")) {
        row.remove();
        changed();
      }
    };
    root.insertBefore(row, root.lastElementChild);
  }
  values.forEach(add);
  root.lastElementChild.onclick = () => {
    add();
    changed();
  };
  return () =>
    Array.from(root.children)
      .slice(0, -1)
      .map((el) => get(el.id.slice(0, -3)));
}
function edit(index, duplicate = false, seed = {}, creating = false) {
  const i = structuredClone(
      Object.keys(seed).length ? seed : state.items[index] || seed,
    ),
    fresh = creating || index < 0 || duplicate;
  if (duplicate) {
    i.id += "-copia";
    i.visibility = "draft";
  }
  const types =
    i.section === "books"
      ? ["Pendiente|To read", "En lectura|Reading", "Leído|Read"]
      : i.section === "music"
        ? ["Canción|Song", "Artista|Artist", "Género|Genre", "Lista|Playlist"]
        : credentials.includes(i.section)
          ? [
              "Certificación profesional|Professional certification",
              "Insignia digital|Digital badge",
              "Certificado de finalización|Certificate of completion",
              "Taller|Workshop",
              "Seminario|Seminar",
              "Conferencia|Conference",
              "Diploma|Diploma",
              "Reconocimiento|Recognition",
              "Participación|Participation",
            ]
          : [];
  openForm(`<h3>${fresh ? "Nueva ficha" : "Editar ficha"}</h3><div class="bar">${select("kind", names, i.section)}${select("vis", vis, i.visibility || "draft")}</div><div class="grid">${field("id", "ID estable", i.id)}${field("order", "Orden", i.order ?? 100, "number")}${check("featured", "Destacado", i.featured)}</div>
 ${pair("title", "Título", i.title)}${pair("body", "Descripción", i.body, "area")}${pair("category", "Categoría", i.category)}${pair("status", "Estado", i.status)}
 <div class="grid">${field("date", "Fecha · AAAA-MM-DD", i.date)}${field("end", "Fin o expiración", i.end)}${field("tags", "Etiquetas con comas", i.tags?.join(", "))}</div>
 <details id="specific"><summary>Institución, autor y verificación</summary><div class="grid">${field("issuer", "Emisor", i.issuer)}${field("author", "Autor o artista", i.author)}${field("language", "Idioma", i.language)}</div>${field("verify", "URL pública de verificación", i.verify)}</details>
 ${types.length ? select("preset", { "": "Elegir clasificación bilingüe", ...Object.fromEntries(types.map((t) => [t, t.split("|")[0]])) }, "") : ""}
 <details><summary>Galería, enlaces y documentos</summary><div id="images"></div>${pair("alt", "Texto alternativo", i.alt)}${asset("logo", "Logotipo", i.logo)}${asset("document", "PDF público revisado", i.document, true)}<div id="links"></div>${field("credentialId", "Identificador público autorizado", i.credentialId)}</details>
 <details><summary>Proyectos relacionados</summary><div class="grid">${state.items
   .filter(
     (x) =>
       (x.section === "projects" && x.id !== i.id) || i.related?.includes(x.id),
   )
   .map((x) => check("rel-" + x.id, x.title.es, i.related?.includes(x.id)))
   .join("")}</div></details>
 <details ${i.section === "books" ? "open" : ""}><summary>Apartados, notas y valoración</summary><div id="details"></div><div id="bullets"></div>${pair("quote", "Cita", i.quote)}${pair("article", "Artículo o reflexión", i.article, "area")}<div class="grid">${field("rating", "Valoración de 0 a 5", i.rating, "number")}${field("progress", "Progreso de lectura (0–100)", i.progress, "number")}${check("favorite", "Favorito", i.favorite)}</div></details>
 <details><summary>Avanzado · JSON</summary>${field("raw", "Ficha al abrir el editor", pretty(i), "area")}<button id="apply">Reemplazar formulario</button></details>
 <div class="bar"><button id="sample">Vista escritorio</button><button id="phone">Vista móvil</button><button class="primary" id="save">Guardar local</button>${fresh ? "" : '<button id="remove">Eliminar</button>'}</div><div id="sampleBody"></div>`);
  if ($("#preset"))
    $("#preset").onchange = () => {
      if (val("preset"))
        ["es", "en"].forEach(
          (l, k) =>
            ($(
              "#" + (i.section === "books" ? "status" : "category") + l,
            ).value = val("preset").split("|")[k]),
        );
    };
  $("#apply").onclick = async () => {
    const value = JSON.parse(val("raw"));
    if (!fresh && value.id !== i.id) throw Error("Conserva el identificador");
    if (confirm("¿Sustituir el formulario por esta ficha?"))
      edit(index, false, value, fresh);
  };
  const images = repeat(
    "images",
    "imagen",
    i.images,
    (k, v) => asset(k, "Imagen", v),
    (k) => val(k),
  );
  const details = repeat(
    "details",
    "apartado",
    i.details,
    (k, v) =>
      pair(k, "Encabezado", v?.heading) +
      pair(k + "b", "Texto", v?.text, "area"),
    (k) => ({ heading: both(k), text: both(k + "b") }),
  );
  const bullets = repeat(
    "bullets",
    "punto",
    i.bullets,
    (k, v) => pair(k, "Punto", v),
    both,
  );
  const links = repeat(
    "links",
    "enlace",
    Object.entries(i.links || {}),
    (k, v) => field(k, "Etiqueta", v?.[0]) + field(k + "u", "URL", v?.[1]),
    (k) => [val(k), val(k + "u")],
  );
  $("#specific").open =
    credentials.includes(i.section) || ["books", "music"].includes(i.section);
  $("#id").disabled = !fresh;
  for (const k of [
    "title",
    "body",
    "category",
    "status",
    "quote",
    "article",
    "alt",
  ])
    for (const l of ["es", "en"])
      $("#" + k + l).oninput = () => {
        $("#problem").textContent =
          !!val(k + "es") !== !!val(k + "en")
            ? "Falta una traducción en " + k
            : "";
      };
  for (const id of ["sample", "phone"])
    $("#" + id).onclick = () =>
      ($("#sampleBody").innerHTML = ["es", "en"]
        .map(
          (l) =>
            `<div class="preview ${id === "phone" ? "mobile" : ""}"><h3>${esc(val("title" + l))}</h3>${esc(val("body" + l))}<blockquote>${esc(val("quote" + l))}</blockquote></div>`,
        )
        .join(""));
  $("#save").onclick = () => {
    const item = {
      details: details(),
      bullets: bullets(),
      links: Object.fromEntries(links()),
      section: val("kind"),
      id:
        val("id") ||
        val("titlees")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      title: both("title"),
      body: both("body"),
      order: Number(val("order")),
      featured: checked("featured"),
      visibility: val("vis"),
      tags: split("tags"),
      images: images().filter(Boolean),
      related: state.items
        .filter((x) => $("#rel-" + x.id)?.checked)
        .map((x) => x.id),
    };
    for (const k of [
      "issuer",
      "date",
      "end",
      "author",
      "verify",
      "logo",
      "credentialId",
      "document",
      "language",
    ])
      if (val(k)) item[k] = val(k);
    if (checked("favorite") || i.favorite !== undefined)
      item.favorite = checked("favorite");
    for (const k of ["rating", "progress"])
      if (val(k)) item[k] = Number(val(k));
    if (
      links().some(([label, url]) => !label || !url) ||
      links().length !== Object.keys(item.links).length
    )
      return problem("Completa los enlaces con etiquetas distintas");
    if (
      !item.id ||
      state.items.some((x, n) => x.id === item.id && (fresh || index !== n))
    )
      return problem(
        "Elige un identificador único en minúsculas y sin espacios",
      );
    if (!item.title.es || !item.title.en || !item.body.es || !item.body.en)
      return problem("Completa el título y la descripción en los dos idiomas");
    if (
      item.visibility === "public" &&
      i.visibility !== "public" &&
      !confirm("¿Incluir esta ficha en la próxima publicación?")
    )
      return;
    for (const k of ["category", "status", "article", "alt", "quote"])
      if (val(k + "es") || val(k + "en")) item[k] = both(k);
    const next = structuredClone(state);
    next.items[fresh ? next.items.length : index] = item;
    save(next);
  };
  if (!fresh)
    $("#remove").onclick = () => {
      if (confirm("¿Eliminar esta ficha y conservar una copia local?")) {
        const next = structuredClone(state);
        next.items.splice(index, 1);
        save(next, "ELIMINAR");
      }
    };
}
function profile() {
  const p = state.profile;
  screenEl.innerHTML += `<div class="panel"><div class="grid">${["name", "short", "location", "accent"].map((k, i) => field(k, ["Nombre", "Firma", "Ubicación", "Color de acción"][i], p[k])).join("")}</div><details open><summary>Retrato personal</summary>${asset("photo", "Imagen aprobada", p.photo)}<input type="file" id="portrait" accept="image/jpeg,image/png,image/webp"><div id="crop"></div>${check("aboutPhoto", "También en Sobre mí", p.aboutPhoto)}</details>${field("google", "Search Console · código de la etiqueta HTML", p.google)}${pair("role", "Título", p.role)}${pair("intro", "Portada", p.intro, "area")}${pair("seo", "Descripción SEO", p.seo, "area")}${pair("civil", "Estado civil", p.civil)}${pair("nationality", "Nacionalidad", p.nationality)}<div class="grid">${check("showAge", "Edad automática", p.showAge)}${check("showCivil", "Estado civil visible", p.showCivil)}${check("available", "Disponibilidad", p.available)}${check("showBirth", "Fecha completa · solo vista local", p.showBirth)}</div><h3>Canales visibles</h3><p>Para ocultar el número desactiva tanto Tel como WhatsApp.</p>${Object.entries(
    p.social,
  )
    .map(
      ([k, v], n) =>
        `<div class="row">${check("on" + n, k, !p.hidden.includes(k))}<div class="grow">${field("link" + n, "Enlace", v)}</div></div>`,
    )
    .join(
      "",
    )}<div class="grid">${field("newLabel", "Nuevo canal")}${field("newURL", "Nueva URL")}</div><button id="save" class="primary">Guardar perfil</button></div>`;
  let canvas;
  $("#portrait").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10485760) throw Error("Máximo 10 MB");
    const img = await createImageBitmap(file);
    $("#crop").innerHTML =
      '<canvas></canvas><div class="grid">' +
      select(
        "ratio",
        { 1: "Cuadrado", 0.8: "Vertical 4/5", 1.5: "Horizontal 3/2" },
        "0.8",
      ) +
      '<button id="rotate">Girar 90°</button>' +
      ["Zoom", "Horizontal", "Vertical"]
        .map(
          (name, k) =>
            "<label>" +
            name +
            '<input id="slider' +
            k +
            '" type="range" value="' +
            (k ? 50 : 0) +
            '"></label>',
        )
        .join("") +
      '</div><button id="approve">Guardar recorte y aprobar para el perfil</button>';
    canvas = $("#crop canvas");
    let angle = 0;
    function draw() {
      const w = angle % 2 ? img.height : img.width,
        h = angle % 2 ? img.width : img.height,
        r = Number(val("ratio"));
      canvas.width = Math.max(1, Math.floor(Math.min(w, h * r, 1200)));
      canvas.height = Math.floor(canvas.width / r) || 1;
      const c = canvas.getContext("2d"),
        scale =
          Math.max(canvas.width / w, canvas.height / h) *
          (1 + Number(val("slider0")) / 25);
      c.translate(
        (w * scale) / 2 +
          ((canvas.width - w * scale) * Number(val("slider1"))) / 100,
        (h * scale) / 2 +
          ((canvas.height - h * scale) * Number(val("slider2"))) / 100,
      );
      c.rotate((angle * Math.PI) / 2);
      c.scale(scale, scale);
      c.drawImage(img, -img.width / 2, -img.height / 2);
    }
    $("#rotate").onclick = () => {
      angle++;
      draw();
      changed();
    };
    $("#crop").oninput = draw;
    draw();
    $("#approve").onclick = async () => {
      if (
        !confirm(
          "¿Aprobar únicamente el recorte visible? Guarda el perfil después.",
        )
      )
        return;
      const result = await api("portrait", {
        name: "Retrato.webp",
        data: canvas.toDataURL("image/webp", 0.94).split(",")[1],
        confirm: "APROBAR",
      });
      data = await api("load");
      state = data.state;
      $("#photo").add(
        new Option(
          "Retrato · " + result.id.slice(0, 7),
          "/images/studio/" + result.id,
          true,
          true,
        ),
      );
      $("#crop").textContent = "Recorte seleccionado. Guarda el perfil.";
      canvas = null;
    };
  };
  $("#save").onclick = () => {
    const next = structuredClone(state),
      q = next.profile;
    if (canvas) return tell("Aprueba el recorte antes de guardar");
    q.aboutPhoto = checked("aboutPhoto");
    q.google = val("google");
    for (const k of ["name", "short", "location", "photo", "accent"])
      q[k] = val(k);
    for (const k of ["role", "intro", "seo", "civil", "nationality"])
      q[k] = both(k);
    for (const k of ["showAge", "showCivil", "showBirth", "available"])
      q[k] = checked(k);
    q.hidden = [];
    Object.keys(p.social).forEach((k, n) => {
      if (!checked("on" + n)) q.hidden.push(k);
      q.social[k] = val("link" + n);
      if (!q.social[k]) delete q.social[k];
    });
    if (val("newLabel")) q.social[val("newLabel")] = val("newURL");
    save(next);
  };
}

async function upload(f) {
  if (f.size > 10485760) throw Error("Máximo 10 MB");
  const reader = new FileReader();
  reader.onload = () =>
    mutate("upload", { name: f.name, data: reader.result.split(",")[1] });
  reader.readAsDataURL(f);
}
function media() {
  const evidence = current === 5,
    files = evidence ? data.evidence : state.media;
  screenEl.innerHTML += `<p>${evidence ? "Los originales permanecen en Evidencia. Selecciona una región, elimina datos personales y guarda el extracto para revisarlo en Multimedia." : "Biblioteca privada de Studio. Solo se incluyen las imágenes aprobadas que estén referenciadas en contenido público."}</p>${evidence ? "" : '<div id="drop" class="panel">Arrastra un archivo aquí o selecciona una imagen o PDF (10 MB). <input type="file" id="file" accept=".jpeg,.jpg,.webp,.png,.pdf"></div>'}<div class="panel">${files.map((f, i) => `<div class="row"><div class="grow"><strong>${esc(f.name)}</strong><small>${esc(f.category || "Original privado")} · ${f.approved ? "Aprobado" : "Privado"}</small></div><button data-file="${i}">Revisar ↗</button></div>`).join("") || "Sin archivos importados"}</div>`;
  if (!evidence) {
    $("#file").onchange = (e) => upload(e.target.files[0]);
    $("#drop").ondragover = (e) => e.preventDefault();
    $("#drop").ondrop = (e) => {
      e.preventDefault();
      upload(e.dataTransfer.files[0]);
    };
  }
  screenEl
    .querySelectorAll("[data-file]")
    .forEach(
      (b) => (b.onclick = () => review(files[b.dataset.file], evidence)),
    );
}
function review(f, original) {
  const pdf = f.name.toLowerCase().endsWith(".pdf") || f.id.endsWith(".pdf");
  const path = "/images/studio/" + f.id;
  const refs = state.items
    .filter(
      (i) => i.images.includes(path) || i.document === path || i.logo === path,
    )
    .map((i) => i.id);
  openForm(`<h3>Revisión privada</h3><p>${esc(f.name)}</p>${pdf ? field("num", "Página", 1, "number") : ""}
 <p>Revisa rostro, firmas, CI, RU, registros, QR y datos de terceros. Arrastra un rectángulo para recortar o eliminar píxeles.</p>
 <div class="bar">${select("tool", { crop: "Conservar selección", mask: "Censurar selección" })}<button id="reset">Reiniciar</button><button id="rotate">Girar</button><button id="extract" class="primary">Guardar extracto privado</button></div>
 <canvas></canvas>
 ${original ? "" : `<h3>Ficha del archivo</h3>${field("filename", "Nombre", f.name)}${field("group", "Categoría", f.category)}${field("alt", "Texto alternativo", f.alt)}<p>Referencias: ${esc(refs.join(", ") || "Ninguna ficha")}</p>${pdf ? "Extrae una página antes de aprobar." : check("approved", "Aprobar imagen revisada", f.approved)}${f.approved ? field("route", "Ruta para contenido", path) : ""}<div class="bar"><button id="update">Guardar cambios</button><button id="remove">Eliminar</button></div>`}`);
  const c = $("canvas"),
    ctx = c.getContext("2d"),
    img = new Image();
  function draw(source) {
    c.width = source.width;
    c.height = source.height;
    ctx.drawImage(source, 0, 0);
  }
  img.onload = () => draw(img);
  img.onerror = () =>
    ($("#problem").textContent = "No se pudo cargar la página o imagen.");
  const load = () =>
    (img.src =
      "/asset?id=" +
      encodeURIComponent(f.id) +
      "&page=" +
      (pdf ? val("num") : 1));
  load();
  if (pdf) $("#num").onchange = load;
  $("#reset").onclick = () => draw(img);
  $("#rotate").onclick = () => {
    const t = document.createElement("canvas");
    t.width = c.height;
    t.height = c.width;
    const g = t.getContext("2d");
    g.translate(t.width, 0);
    g.rotate(Math.PI / 2);
    g.drawImage(c, 0, 0);
    draw(t);
  };
  let start;
  const point = (e) => {
    const r = c.getBoundingClientRect();
    return [
      Math.round(
        Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * c.width,
      ),
      Math.round(
        Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * c.height,
      ),
    ];
  };
  c.onpointerdown = (e) => {
    start = point(e);
    c.setPointerCapture(e.pointerId);
  };
  c.onpointerup = (e) => {
    if (!start) return;
    const [x, y] = point(e),
      left = Math.min(x, start[0]),
      top = Math.min(y, start[1]),
      w = Math.abs(x - start[0]),
      h = Math.abs(y - start[1]);
    start = null;
    if (!w || !h) return;
    if (val("tool") === "mask") {
      ctx.fillStyle = "#101014";
      ctx.fillRect(left, top, w, h);
    } else {
      const d = ctx.getImageData(left, top, w, h);
      c.width = w;
      c.height = h;
      ctx.putImageData(d, 0, 0);
    }
  };
  $("#extract").onclick = () =>
    c.toBlob((b) =>
      upload(
        new File([b], "extracto-" + Date.now() + ".png", { type: "image/png" }),
      ),
    );
  if (!original) {
    $("#update").onclick = () => {
      const approved = !pdf && checked("approved");
      if (
        approved &&
        !f.approved &&
        !confirm(
          "¿Confirmas que la imagen no contiene información privada, identificadores ni firmas?",
        )
      )
        return;
      mutate("media", {
        id: f.id,
        name: val("filename"),
        category: val("group"),
        alt: val("alt"),
        approved,
        confirm: approved ? "APROBAR" : "",
      });
    };
    $("#remove").onclick = () => {
      if (
        confirm(
          "¿Retirar de la biblioteca? La copia privada se conserva para restauración.",
        )
      )
        mutate("media", { id: f.id, remove: true, confirm: "ELIMINAR" });
    };
  }
}
function cvs() {
  const profiles = {};
  for (const kind of ["general", "software", "security"])
    for (const l of ["es", "en"])
      profiles[kind + "-" + l] = kind + " · " + l.toUpperCase();
  screenEl.innerHTML += `<div class="panel">${select("cv", profiles, filter)}<div id="cvform"></div></div>`;
  function form() {
    const key = (filter = val("cv")),
      cfg = state.profile.cv[key] || {};
    const groups = {
      projects: ["projects"],
      experience: ["experience"],
      credentials,
    };
    $("#cvform").innerHTML =
      `<p>Sin selección se usan los valores del perfil profesional. Guarda antes de regenerar.</p>${field("summary", "Resumen personalizado", cfg.summary, "area")}
 ${Object.entries(groups)
   .map(
     ([name, group]) =>
       `<details><summary>${names[name] || "Credenciales"}</summary>${state.items
         .filter((i) => group.includes(i.section) && i.visibility === "public")
         .map((i) =>
           check(name + "-" + i.id, i.title.es, cfg[name]?.includes(i.id)),
         )
         .join("")}</details>`,
   )
   .join("")}
 ${field("tech", "Tecnologías con comas", cfg.technologies?.join(", "))}${check("tel", "Mostrar teléfono si está habilitado en el perfil", cfg.tel)}
 <details><summary>Datos de contacto</summary>${["Email", "LinkedIn", "GitHub", "Portfolio"].map((k) => check("use" + k, k, !cfg.contacts || cfg.contacts.includes(k))).join("")}</details><div class="bar"><button id="save">Guardar selección</button><button id="generate" class="primary">Regenerar los seis CV</button><a href="/cv/${key}.pdf" target="_blank">Vista PDF ↗</a><a download href="/cv/${key}.docx">DOCX ↓</a></div>`;
    $("#save").onclick = () => {
      const next = structuredClone(state),
        v = {
          tel: checked("tel"),
          contacts: ["Email", "LinkedIn", "GitHub", "Portfolio", "Tel"].filter(
            (k) => k === "Tel" || checked("use" + k),
          ),
        };
      for (const name in groups) {
        const ids = state.items
          .filter((i) => document.getElementById(name + "-" + i.id)?.checked)
          .map((i) => i.id);
        if (ids.length) v[name] = ids;
      }
      if (val("tech")) v.technologies = split("tech");
      if (val("summary")) v.summary = val("summary");
      next.profile.cv[key] = v;
      save(next);
    };
    $("#generate").onclick = async () => {
      if (dirty) return tell("Guarda la selección antes de regenerar");
      if (
        confirm(
          "¿Aplicar el contenido público guardado al árbol de trabajo local y regenerar?",
        )
      )
        tell((await api("cv")).log);
    };
  }
  $("#cv").onchange = () => {
    if (discard()) form();
    else $("#cv").value = filter;
  };
  form();
}
function historyPage() {
  screenEl.innerHTML += `<div class="panel"><p>Las copias locales incluyen borradores. La exportación JSON omite los canales ocultos y las fichas sin publicar.</p><button id="export">Exportar contenido público</button>${field("import", "Importar JSON", "", "file")}${data.history.map((h, i) => `<div class="row"><div class="grow">${esc(h.action)}<small>${esc(h.time)}</small></div><button data-version="${i}">Restaurar</button></div>`).join("")}</div>`;
  $("#export").onclick = () => {
    const p = structuredClone(state.profile);
    for (const k of p.hidden) delete p.social[k];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          pretty({
            profile: p,
            items: state.items.filter((i) => i.visibility === "public"),
          }),
        ],
        { type: "application/json" },
      ),
    );
    a.download = "jjtv.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  $("#import").onchange = async (e) => {
    const f = e.target.files[0];
    if (f.size > 5000000) return;
    const { profile, items } = JSON.parse(await f.text());
    if (
      confirm(
        "¿Reemplazar catálogo y perfil local, guardando una copia previa?",
      )
    )
      save({ profile, items, media: state.media }, "ELIMINAR");
  };
  screenEl.querySelectorAll("[data-version]").forEach(
    (b) =>
      (b.onclick = () => {
        if (confirm("¿Restaurar esta versión local?"))
          mutate("restore", {
            id: data.history[b.dataset.version].id,
            confirm: "RESTAURAR",
          });
      }),
  );
}
function publication() {
  screenEl.innerHTML += `<div class="panel"><h3>01 · Preparar localmente</h3><p>Se aplicarán ${state.items.filter((i) => i.visibility === "public").length} fichas. Revisa contactos, documentos, créditos y datos personales. Los borradores y las fichas ocultas permanecen en Studio.</p><pre>${esc(data.git)}</pre><button class="primary" id="prepare">Generar, validar y revisar diferencias</button><div id="changes"></div></div>
 <div class="panel"><h3>02 · Confirmar cambios</h3><div class="bar"><button id="commit">Crear commit local</button><button id="push">Publicar en GitHub ↗</button></div><p id="head"></p></div><div class="panel"><h3>03 · Verificar despliegue</h3><button id="deploy">Consultar Actions y web pública</button><pre id="remote"></pre><a href="https://jjtviracocha.github.io/PortafolioJJTiconaViracocha/" target="_blank" rel="noreferrer">Abrir portafolio ↗</a></div>`;
  deployment();
  $("#prepare").onclick = async () => {
    if (
      !confirm(
        "¿Aplicar las entradas públicas al árbol local, regenerar documentos y ejecutar la validación?",
      )
    )
      return;
    const el = $("#changes");
    el.textContent = "Generando y validando. Espera a que termine…";
    try {
      const r = await api("prepare");
      if (
        r.base !== r.reviewed &&
        !confirm(
          "Hay commits locales adicionales. Revisa su historial y sus archivos antes de crear el commit.",
        )
      )
        return;
      data.reviewed = r.reviewed;
      el.innerHTML = `<pre>${esc(r.log)}</pre><button id="preview">Activar vista previa local</button><p id="previewLink"></p><pre>${esc(r.files.join("\n"))}</pre><pre>${esc(r.diff)}</pre>`;
      $("#preview").onclick = async () => {
        const { url } = await api("preview");
        $("#previewLink").innerHTML =
          `<a href="${esc(url)}" target="_blank" rel="noreferrer">Abrir versión de prueba ↗</a>`;
      };
    } catch (e) {
      el.textContent = e.message;
    }
  };
  $("#commit").onclick = async () => {
    if (
      confirm("¿Revisaste las diferencias y quieres crear el commit local?")
    ) {
      data.pending = (
        await api("commit", { confirm: "COMMIT", reviewed: data.reviewed })
      ).log;
      $("#head").textContent = data.pending;
    }
  };
  $("#push").onclick = async () => {
    if (!data.pending) return tell("Primero crea el commit local");
    if (
      prompt(
        "Para enviar " +
          data.pending +
          " al repositorio público escribe PUBLICAR",
      ) === "PUBLICAR"
    )
      tell(
        (await api("push", { confirm: "PUBLICAR", head: data.pending })).log,
      );
  };
}
refresh();
