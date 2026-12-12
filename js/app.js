/* ===== Comercial Anthony · lógica del sitio =====
   - Carga productos y opiniones desde archivos JSON propios (fetch).
   - Consume la API pública de Open Library para buscar libros.
   - Navegación por secciones con el hash de la URL (#inicio, #hogar, ...).
   Es solo un catálogo: no usa base de datos ni guarda nada en el navegador. */

const $ = s => document.querySelector(s);
const dinero = n => "$" + n.toFixed(2);
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const POR_PAGINA = 8;

let TIENDA = null, OPINIONES = [];
const estado = { vista: "inicio", cat: null, q: "", orden: "rel", pagina: 1 };

/* ---------- 1. Carga de los archivos JSON ---------- */
async function cargarJSON(ruta, respaldo) {
  try {
    const r = await fetch(ruta);
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    // Si la página se abre con doble clic (file://) el navegador bloquea fetch: usamos la copia de respaldo.
    console.warn("No se pudo leer " + ruta + ", usando respaldo.", e);
    return respaldo;
  }
}

/* ---------- 2. Íconos de redes sociales ---------- */
const REDES = `
<a class="fb" href="https://www.facebook.com/comercialanthony123/" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.4V2.1L14.6 2C11.3 2 10.5 4.4 10.5 6v2.5H8v3.8h2.5V22H14v-9.7h2.9l.4-3.8z"/></svg></a>
<a class="ig" href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><path d="M12 7.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zM17 5.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM21.9 7.9c-.1-1.6-.4-3-1.6-4.2S17.7 2.2 16.1 2.1C14.5 2 9.5 2 7.9 2.1 6.3 2.2 4.9 2.5 3.7 3.7S2.2 6.3 2.1 7.9C2 9.5 2 14.5 2.1 16.1c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.6.1 8.2 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.6 0-8.2zm-2 9.9a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.7.4s-4.4.1-5.7-.4a3.2 3.2 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7a3.2 3.2 0 0 1 1.8-1.8c1.3-.5 4.3-.4 5.7-.4s4.4-.1 5.7.4a3.2 3.2 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7z"/></svg></a>
<a class="wa" href="https://wa.me/593984563591" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.4-.5.3-.5v-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.2-.3-.3-.6-.4zM12 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.8 9.8 0 1 1 8.3 4.6zM20.4 3.6A11.8 11.8 0 0 0 1.8 17.8L.2 24l6.3-1.7A11.8 11.8 0 0 0 24 12a11.7 11.7 0 0 0-3.6-8.4z"/></svg></a>`;
document.querySelectorAll("[data-redes]").forEach(el => el.innerHTML = REDES);

/* ---------- 3. Tarjeta de producto ---------- */
function tarjeta(p) {
  const wa = "https://wa.me/593984563591?text=" + encodeURIComponent(`Hola Comercial Anthony, quisiera información sobre: ${p.nombre} (${dinero(p.precio)})`);
  const desc = p.precioAntes ? Math.round((1 - p.precio / p.precioAntes) * 100) : 0;
  return `<article class="item">
    <div class="pic" data-zoom="${p.imagen}">
      <img src="${p.imagen}" alt="${p.nombre}" loading="lazy">
      ${desc ? `<span class="badge">-${desc}%</span>` : ""}
    </div>
    <div class="body">
      <span class="cat-lbl">${p.categoria}</span>
      <h3>${p.nombre}</h3>
      <p class="desc">${p.descripcion}</p>
      <span class="marca">Marca: ${p.marca}</span>
      <div class="precio"><b>${dinero(p.precio)}</b>${p.precioAntes ? `<s>${dinero(p.precioAntes)}</s>` : ""}</div>
      <a class="add" href="${wa}" target="_blank" rel="noopener">Consultar</a>
    </div>
  </article>`;
}

/* ---------- 4. Vistas ---------- */
const SECCION = { hogar: "Artículos de Hogar", libreria: "Artículos de Librería y Oficina" };

function mostrar(vista) {
  document.querySelectorAll(".vista").forEach(v => v.hidden = true);
  const id = (vista === "hogar" || vista === "libreria" || vista === "buscar") ? "v-productos" : "v-" + vista;
  ($("#" + id) || $("#v-inicio")).hidden = false;
  document.querySelectorAll("#menu a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + vista));
}

function pintarInicio() {
  const cats = {};
  TIENDA.productos.forEach(p => { (cats[p.categoria] ||= { n: 0, img: p.imagen, sec: p.seccion }).n++; });
  $("#catsInicio").innerHTML = Object.entries(cats).map(([c, d]) =>
    `<a class="cat" href="#${d.sec}" data-cat="${c}"><img src="${d.img}" alt="" loading="lazy"><span>${c}<small>${d.n} producto${d.n > 1 ? "s" : ""}</small></span></a>`).join("");
  $("#ofertasInicio").innerHTML = TIENDA.productos.filter(p => p.precioAntes).slice(0, 4).map(tarjeta).join("");
}

function listaFiltrada() {
  let l = TIENDA.productos;
  if (estado.vista === "hogar" || estado.vista === "libreria") l = l.filter(p => p.seccion === estado.vista);
  if (estado.cat) l = l.filter(p => p.categoria === estado.cat);
  if (estado.q) { const q = norm(estado.q); l = l.filter(p => norm(p.nombre + " " + p.descripcion + " " + p.categoria + " " + p.marca).includes(q)); }
  const o = estado.orden;
  if (o === "asc") l = [...l].sort((a, b) => a.precio - b.precio);
  if (o === "desc") l = [...l].sort((a, b) => b.precio - a.precio);
  if (o === "az") l = [...l].sort((a, b) => a.nombre.localeCompare(b.nombre));
  return l;
}

function pintarProductos() {
  const esBusqueda = estado.vista === "buscar";
  const base = esBusqueda ? TIENDA.productos : TIENDA.productos.filter(p => p.seccion === estado.vista);
  const cats = [...new Set(base.map(p => p.categoria))];
  $("#tituloLista").textContent = esBusqueda ? `Resultados para “${estado.q}”` : SECCION[estado.vista];
  $("#ruta").innerHTML = `<a href="#inicio">Inicio</a> › ${esBusqueda ? "Búsqueda" : SECCION[estado.vista]}${estado.cat ? " › " + estado.cat : ""}`;
  $("#chips").innerHTML = esBusqueda ? "" : [`<button class="chip${!estado.cat ? " on" : ""}" data-cat="">Todas</button>`]
    .concat(cats.map(c => `<button class="chip${estado.cat === c ? " on" : ""}" data-cat="${c}">${c}</button>`)).join("");

  const l = listaFiltrada();
  const paginas = Math.max(1, Math.ceil(l.length / POR_PAGINA));
  estado.pagina = Math.min(estado.pagina, paginas);
  const ini = (estado.pagina - 1) * POR_PAGINA;
  $("#cuenta").textContent = l.length === 1 ? "1 producto" : l.length + " productos";
  $("#grid").innerHTML = l.length ? l.slice(ini, ini + POR_PAGINA).map(tarjeta).join("")
    : `<div class="vacio">No encontramos productos. Prueba con otra palabra o pregúntanos por WhatsApp.</div>`;
  let b = `<button data-p="${estado.pagina - 1}" ${estado.pagina === 1 ? "disabled" : ""} aria-label="Anterior">‹</button>`;
  for (let i = 1; i <= paginas; i++) b += `<button data-p="${i}" class="${i === estado.pagina ? "on" : ""}">${i}</button>`;
  b += `<button data-p="${estado.pagina + 1}" ${estado.pagina === paginas ? "disabled" : ""} aria-label="Siguiente">›</button>`;
  $("#pag").innerHTML = paginas > 1 ? b : "";
}

function pintarPromociones() {
  $("#promos").innerHTML = TIENDA.promociones.map(p =>
    `<div class="promo"><img src="${p.imagen}" alt="${p.titulo}" data-zoom="${p.imagen}"><div><h3>${p.titulo}</h3><p>${p.texto}</p></div></div>`).join("");
  $("#gridPromo").innerHTML = TIENDA.productos.filter(p => p.precioAntes).map(tarjeta).join("");
}

function estrellas(n) { return "★".repeat(n) + "☆".repeat(5 - n); }
function pintarOpiniones() {
  const prom = OPINIONES.reduce((s, o) => s + o.estrellas, 0) / OPINIONES.length;
  $("#resumenOp").innerHTML = `<strong>${prom.toFixed(1)}</strong><div><div class="stars">${estrellas(Math.round(prom))}</div><small>${OPINIONES.length} opiniones sobre calidad y atención</small></div>`;
  $("#opiniones").innerHTML = OPINIONES.map(o => {
    const ini = o.nombre.split(" ").map(x => x[0]).slice(0, 2).join("");
    const fecha = new Date(o.fecha + "T12:00").toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" });
    return `<article class="op">
      <div class="op-head"><img src="${o.foto}" alt="Foto de ${o.nombre}" loading="lazy" onerror="this.outerHTML='<div class=avatar>${ini}</div>'">
        <div><b>${o.nombre}</b><small>${fecha}</small></div></div>
      <div class="stars" aria-label="${o.estrellas} de 5 estrellas">${estrellas(o.estrellas)}</div>
      <p>${o.comentario}</p></article>`;
  }).join("");
}

/* ---------- 5. API de Open Library ---------- */
const TEMAS = ["cuentos infantiles", "fábulas", "matemáticas", "diccionario", "inglés", "ciencias naturales", "Gabriel García Márquez"];
$("#sugeridos").innerHTML = TEMAS.map(t => `<button class="chip" data-tema="${t}">${t}</button>`).join("");
let apiCargada = false;

async function buscarLibros(q) {
  $("#estadoApi").textContent = "Consultando la API de Open Library…";
  $("#libros").innerHTML = "";
  try {
    const url = "https://openlibrary.org/search.json?q=" + encodeURIComponent(q) +
      "&language=spa&limit=16&fields=key,title,author_name,first_publish_year,cover_i";
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const datos = await r.json();
    $("#estadoApi").textContent = `${datos.numFound.toLocaleString("es-EC")} resultados para “${q}” (mostrando ${datos.docs.length})`;
    $("#libros").innerHTML = datos.docs.map(d => `
      <a class="libro" href="https://openlibrary.org${d.key}" target="_blank" rel="noopener">
        <div class="cover">${d.cover_i ? `<img src="https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg" alt="Portada de ${d.title}" loading="lazy">` : "Sin portada"}</div>
        <div class="t"><b>${d.title}</b><small>${(d.author_name || ["Autor desconocido"])[0]}${d.first_publish_year ? " · " + d.first_publish_year : ""}</small></div>
      </a>`).join("") || `<div class="vacio">Sin resultados.</div>`;
  } catch (e) {
    $("#estadoApi").textContent = "No se pudo conectar con la API (" + e.message + "). Revisa tu conexión a internet.";
  }
}
$("#formApi").addEventListener("submit", e => { e.preventDefault(); buscarLibros($("#qApi").value.trim() || "cuentos"); });
$("#sugeridos").addEventListener("click", e => { const t = e.target.dataset.tema; if (t) { $("#qApi").value = t; buscarLibros(t); } });

/* ---------- 7. Eventos ---------- */
document.addEventListener("click", e => {
  const z = e.target.closest("[data-zoom]");
  if (z) {
    const v = document.createElement("div"); v.className = "visor";
    v.innerHTML = `<img src="${z.dataset.zoom}" alt="">`; v.onclick = () => v.remove();
    document.body.appendChild(v); return;
  }
  const chip = e.target.closest(".chip[data-cat]");
  if (chip) { estado.cat = chip.dataset.cat || null; estado.pagina = 1; pintarProductos(); return; }
  const cat = e.target.closest(".cat[data-cat]");
  if (cat) { estado.catPendiente = cat.dataset.cat; if (location.hash === cat.getAttribute("href")) router(); }
  const pg = e.target.closest("#pag button");
  if (pg && !pg.disabled) { estado.pagina = Number(pg.dataset.p); pintarProductos(); $("#contenido").scrollIntoView({ behavior: "smooth" }); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelector(".visor")?.remove(); });
$("#orden").addEventListener("change", e => { estado.orden = e.target.value; estado.pagina = 1; pintarProductos(); });
$("#formBuscar").addEventListener("submit", e => e.preventDefault());
$("#q").addEventListener("input", e => {
  estado.q = e.target.value.trim(); estado.pagina = 1;
  if (estado.q) { if (location.hash !== "#buscar") location.hash = "buscar"; else pintarProductos(); }
  else if (location.hash === "#buscar") location.hash = "inicio";
});

/* ---------- 8. Estado abierto / cerrado ---------- */
function abiertoAhora() {
  const d = new Date(), dia = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
  const abierto = dia === 0 ? (h >= 9 && h < 14) : (h >= 8 && h < 20);
  const el = $("#estado"); el.className = "estado " + (abierto ? "abierto" : "cerrado");
  el.textContent = abierto ? "Abierto ahora" : "Cerrado en este momento";
}

/* ---------- 9. Enrutador por hash ---------- */
function router() {
  const v = (location.hash || "#inicio").slice(1);
  estado.vista = ["inicio", "hogar", "libreria", "buscar", "promociones", "historia", "opiniones", "api", "contacto"].includes(v) ? v : "inicio";
  if (estado.vista === "hogar" || estado.vista === "libreria") {
    estado.cat = estado.catPendiente || null; estado.catPendiente = null; estado.pagina = 1;
  }
  if (estado.vista === "buscar") { if (!estado.q) { location.hash = "inicio"; return; } estado.cat = null; }
  mostrar(estado.vista);
  if (["hogar", "libreria", "buscar"].includes(estado.vista)) pintarProductos();
  if (estado.vista === "api" && !apiCargada) { apiCargada = true; buscarLibros($("#qApi").value); }
  window.scrollTo({ top: 0 });
}

/* ---------- 10. Arranque ---------- */
(async function iniciar() {
  const R = window.DATOS_RESPALDO || {};
  TIENDA = await cargarJSON("data/productos.json", R.productos);
  OPINIONES = await cargarJSON("data/opiniones.json", R.opiniones);
  pintarInicio(); pintarPromociones(); pintarOpiniones();
  abiertoAhora();
  window.addEventListener("hashchange", router);
  router();
})();
