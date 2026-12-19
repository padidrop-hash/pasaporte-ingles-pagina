// Liga a página: preços, checkout com UTMs, cookies + pixel e os botões de áudio.
import { CONFIG } from "./config.js";
import { urlCheckout, formatearPrecio, formatearTotal } from "./checkout.js";
import { crearEstadoConsentimiento } from "./consentimiento.js";
import { crearPixel, inyectarScriptFbq } from "./pixel.js";
import { idsMeta, crearEnviador } from "./servidor.js";
import { activarClarity, inyectarScriptClarity } from "./clarity.js";
import { iniciarAudios } from "./audio.js";
import { instalarSalida, salidaConPrecio } from "./salida.js";

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

function obtenerStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
const consentimiento = crearEstadoConsentimiento(obtenerStorage());

for (const el of $$("[data-precio]")) {
  const plan = el.dataset.precio;
  if (plan in CONFIG.precios) el.textContent = formatearPrecio(CONFIG.precios[plan]);
}
for (const el of $$("[data-total]")) {
  const plan = el.dataset.total;
  const texto = plan in CONFIG.precios ? formatearTotal(CONFIG.precios[plan], CONFIG.pesosPorDolar, CONFIG.impuestosAR) : "";
  if (texto) el.textContent = texto;
}
for (const el of $$("[data-extra]")) {
  const item = el.dataset.extra;
  if (item in CONFIG.extras) el.textContent = formatearPrecio(CONFIG.extras[item]);
}
for (const el of $$("[data-suma]")) {
  el.textContent = formatearPrecio(CONFIG.precios.completo + Object.values(CONFIG.extras).reduce((a, b) => a + b, 0));
}

let pixel = { activo: false, track() {} };
let ids = { fbp: null, fbc: null };
function prepararIdsMeta() {
  ids = idsMeta({
    cookie: document.cookie,
    busqueda: location.search,
    ahora: Date.now(),
    aleatorio: () => Math.floor(Math.random() * 2147483647),
  });
  const dominio = location.hostname.endsWith("vbuenos.com") ? "; domain=vbuenos.com" : "";
  for (const [nombre, valor] of ids.gravar) {
    document.cookie = `${nombre}=${valor}; max-age=7776000; path=/; SameSite=Lax; Secure${dominio}`;
  }
}
function activarMedicion() {
  if (consentimiento.valor === "aceptado") prepararIdsMeta();
  pixel = crearPixel({
    id: CONFIG.pixelId,
    consentimiento: consentimiento.valor,
    inyectarScript: (id) => inyectarScriptFbq(id),
    enviarServidor: crearEnviador({
      endpoint: CONFIG.eventos,
      fetch: (...a) => fetch(...a),
      contexto: () => ({ event_source_url: location.href, fbp: ids.fbp, fbc: ids.fbc }),
    }),
  });
  pixel.track("PageView");
  pixel.track("ViewContent", { content_name: "Pasaporte al Ingles", currency: CONFIG.moneda, value: CONFIG.precios.completo });
  activarClarity({ id: CONFIG.clarityId, consentimiento: consentimiento.valor, inyectar: (id) => inyectarScriptClarity(id) });
}
activarMedicion();

for (const a of $$("[data-checkout]")) {
  const plan = a.dataset.plan;
  const destino = urlCheckout(CONFIG.checkout[plan] ?? "", location.search);
  a.href = destino;
  a.addEventListener("click", () => {
    if (destino.startsWith("#")) return;
    pixel.track("InitiateCheckout", { value: CONFIG.precios[plan], currency: CONFIG.moneda, content_name: plan });
  });
}

// Descarga del Día 1 gratis: conta como Lead (só com pixel ativo)
for (const a of $$("[data-muestra]")) {
  a.addEventListener("click", () => pixel.track("Lead", { content_name: "Dia 1 gratis" }));
}

const banner = $("#cookies");
if (banner) {
  if (consentimiento.valor === null) banner.hidden = false;
  for (const b of $$("[data-cookies]", banner)) {
    b.addEventListener("click", () => {
      const valor = b.dataset.cookies;
      const estabaActivo = pixel.activo;
      consentimiento.elegir(valor);
      banner.hidden = true;
      if (valor === "aceptado" && !estabaActivo) activarMedicion();
      if (valor === "rechazado" && estabaActivo) location.reload();
    });
  }
  for (const b of $$("[data-abrir-cookies]")) b.addEventListener("click", () => { banner.hidden = false; });
}

iniciarAudios(document, () => new Audio());

const fija = $(".fija");
const oferta = $("#oferta");
if (fija && oferta && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => fija.classList.toggle("fija--oculta", e.isIntersecting)).observe(oferta);
}

// Back redirect: 1ª tentativa de voltar mostra um aviso ("precio" se a pessoa viu os planos ou clicou comprar).
const salida = $("#salida");
const planes = $(".planes");
let vioPlanes = false;
if (planes && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => { if (e.isIntersecting) vioPlanes = true; }).observe(planes);
}
for (const a of $$("[data-checkout]")) a.addEventListener("click", () => { vioPlanes = true; });
// O Chrome pula, no "voltar", entradas criadas antes de a pessoa tocar na página: só arma depois do 1º toque.
function armarSalida() {
  let sesion = null;
  try { sesion = window.sessionStorage; } catch { /* Safari privado */ }
  instalarSalida({
    history: window.history,
    storage: sesion,
    escutar: (f) => window.addEventListener("popstate", f),
    vioPrecio: () => vioPlanes && salidaConPrecio(CONFIG.precios),
    mostrar: (variante) => {
      for (const caja of $$("[data-salida-variante]", salida)) caja.hidden = caja.dataset.salidaVariante !== variante;
      salida.setAttribute("aria-labelledby", `salida-titulo-${variante}`);
      salida.showModal();
    },
  });
}
if (salida && typeof salida.showModal === "function") {
  const eventos = ["pointerup", "keydown"];
  const primeiroToque = () => {
    for (const ev of eventos) window.removeEventListener(ev, primeiroToque, true);
    armarSalida();
  };
  for (const ev of eventos) window.addEventListener(ev, primeiroToque, true);
  for (const b of $$("[data-salida-cerrar]", salida)) b.addEventListener("click", () => salida.close());
  for (const b of $$("[data-salida-salir]", salida)) {
    b.addEventListener("click", () => { salida.close(); window.history.back(); });
  }
}
