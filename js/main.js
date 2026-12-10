// Liga a página: preços, checkout com UTMs, cookies + pixel e os botões de áudio.
import { CONFIG } from "./config.js";
import { urlCheckout, formatearPrecio } from "./checkout.js";
import { crearEstadoConsentimiento } from "./consentimiento.js";
import { crearPixel, inyectarScriptFbq } from "./pixel.js";
import { idsMeta, crearEnviador } from "./servidor.js";
import { activarClarity, inyectarScriptClarity } from "./clarity.js";
import { iniciarAudios } from "./audio.js";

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
