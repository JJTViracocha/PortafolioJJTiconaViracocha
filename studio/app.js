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
$("#close").onclick = () => dialog.close();
async function refresh() {
  data = await api("load");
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
      '<div class="bar"><input placeholder="Título o ISBN" id="isbn"><button id="lookup">Buscar en Open Library</button></div><div id="books"></div>';
    $("#lookup").onclick = async () => {
      if (!val("isbn")) return;
      const r = await fetch(
        "https://openlibrary.org/search.json?limit=5&q=" +
          encodeURIComponent(val("isbn")),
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
                title: { es: docs[i].title, en: docs[i].title },
              })),
        );
    };
  }
  if (current === 7) {
    $("#import").innerHTML =
      '<details><summary>Importar enlaces, CSV o Google Takeout</summary><p>Solo se extraen enlaces de YouTube. Elige uno para crear una ficha privada.</p><input type="file" id="takeout"><textarea id="urls"></textarea><button id="parse">Revisar selección</button><div id="results"></div></details>';
    $("#takeout").onchange = async (e) => {
      const f = e.target.files[0];
      if (f?.size <= 10000000) $("#urls").value = await f.text();
      else tell("Máximo 10 MB");
    };
    $("#parse").onclick = () => {
      const s = val("urls");
      const urls = new Set(
        s.match(
          /https:\/\/(?:www\.|music\.)?(?:youtube\.com\/(?:watch\?v=|playlist\?list=)|youtu\.be\/)[\w-]+/g,
        ) || [],
      );
      for (const m of s.matchAll(/^"?([\w-]{11})"?,/gm))
        urls.add("https://www.youtube.com/watch?v=" + m[1]);
      $("#results").innerHTML =
        [...urls].map((u) => `<button>${esc(u)}</button>`).join("") ||
        "No hay enlaces reconocidos";
      $("#results")
        .querySelectorAll("button")
        .forEach(
          (b) =>
            (b.onclick = () =>
              edit(-1, false, {
                section: "music",
                links: { YouTube: b.textContent },
              })),
        );
    };
  }
}
function edit(index, duplicate = false, seed = {}) {
  const i = structuredClone(state.items[index] || seed),
    fresh = index < 0 || duplicate;
  if (duplicate) {
    i.id += "-copia";
    i.visibility = "draft";
  }
  const extra = { ...i };
  for (const key of [
    "id",
    "section",
    "title",
    "body",
    "category",
    "status",
    "order",
    "tags",
    "visibility",
    "featured",
    "date",
    "issuer",
    "author",
    "verify",
    "images",
    "document",
    "links",
    "article",
    "quote",
    "details",
    "alt",
    "related",
    "bullets",
    "end",
    "language",
  ])
    delete extra[key];
  openForm(`<h3>${fresh ? "Nueva ficha" : "Editar ficha"}</h3><div class="bar">${select("kind", names, i.section)}${select("vis", vis, i.visibility || "draft")}</div><div class="grid">${field("id", "ID estable", i.id)}${field("order", "Orden", i.order ?? 100, "number")}${check("featured", "Destacado", i.featured)}</div>
 ${pair("title", "Título", i.title)}${pair("body", "Descripción", i.body, "area")}${pair("category", "Categoría", i.category)}${pair("status", "Estado", i.status)}
 <div class="grid">${field("date", "Fecha · AAAA-MM-DD", i.date)}${field("end", "Fin o expiración", i.end)}${field("tags", "Etiquetas con comas", i.tags?.join(", "))}</div>
 <details id="specific"><summary>Institución, autor y verificación</summary><div class="grid">${field("issuer", "Emisor", i.issuer)}${field("author", "Autor o artista", i.author)}${field("language", "Idioma", i.language)}</div>${field("verify", "URL pública de verificación", i.verify)}</details>
 <details><summary>Imágenes, enlaces y documentos</summary>${field("images", "Rutas de imágenes con comas", i.images?.join(", "))}${pair("alt", "Texto alternativo", i.alt)}${field("document", "PDF público revisado", i.document)}${field("links", "Enlaces · JSON", pretty(i.links || {}), "area")}${field("related", "IDs de proyectos con comas", i.related?.join(", "))}</details>
 <details><summary>Desarrollo, citas y notas</summary>${pair("quote", "Cita", i.quote)}${pair("article", "Texto del blog", i.article, "area")}${field("details", "Apartados · JSON", pretty(i.details || []), "area")}${field("bullets", "Lista bilingüe · JSON", pretty(i.bullets || []), "area")}${field("extra", "Propiedades adicionales · JSON", pretty(extra), "area")}</details>
 <div class="bar"><button id="sample">Vista escritorio</button><button id="phone">Vista móvil</button><button class="primary" id="save">Guardar local</button>${fresh ? "" : '<button id="remove">Eliminar</button>'}</div><div id="sampleBody"></div>`);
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
      ...JSON.parse(val("extra")),
      section: val("kind"),
      id: val("id"),
      title: both("title"),
      body: both("body"),
      order: Number(val("order")),
      featured: checked("featured"),
      visibility: val("vis"),
      tags: split("tags"),
      images: split("images"),
      related: split("related"),
    };
    for (const k of [
      "issuer",
      "date",
      "end",
      "author",
      "verify",
      "document",
      "language",
    ])
      if (val(k)) item[k] = val(k);
    for (const k of ["links", "details", "bullets"])
      item[k] = JSON.parse(val(k));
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
  screenEl.innerHTML += `<div class="panel"><div class="grid">${["name", "short", "location", "photo", "accent"].map((k, i) => field(k, ["Nombre", "Firma", "Ubicación", "Fotografía · ruta", "Color de acción"][i], p[k])).join("")}</div>${pair("role", "Título", p.role)}${pair("intro", "Portada", p.intro, "area")}${pair("seo", "Descripción SEO", p.seo, "area")}${pair("civil", "Estado civil", p.civil)}${pair("nationality", "Nacionalidad", p.nationality)}<div class="grid">${check("showAge", "Edad automática", p.showAge)}${check("showCivil", "Estado civil visible", p.showCivil)}${check("available", "Disponibilidad", p.available)}${check("showBirth", "Fecha completa · solo vista local", p.showBirth)}</div><h3>Canales visibles</h3><p>Para ocultar el número desactiva tanto Tel como WhatsApp.</p>${Object.entries(
    p.social,
  )
    .map(
      ([k, v], n) =>
        `<div class="row">${check("on" + n, k, !p.hidden.includes(k))}<div class="grow">${field("link" + n, "Enlace", v)}</div></div>`,
    )
    .join(
      "",
    )}<div class="grid">${field("newLabel", "Nuevo canal")}${field("newURL", "Nueva URL")}</div><button id="save" class="primary">Guardar perfil</button></div>`;
  $("#save").onclick = () => {
    const next = structuredClone(state),
      q = next.profile;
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
      if (
        confirm(
          "¿Aplicar el contenido público guardado al árbol de trabajo local y regenerar?",
        )
      )
        tell((await api("cv")).log);
    };
  }
  $("#cv").onchange = form;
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
      data.pending = (await api("commit", { confirm: "COMMIT" })).log;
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
