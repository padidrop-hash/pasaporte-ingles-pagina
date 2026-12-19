const PERMITIDOS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "fbclid", "src", "sck", "xcod",
];

export function urlCheckout(base, busquedaPagina) {
  let url;
  try {
    url = new URL(base);
  } catch {
    return "#oferta"; // link ainda pendente ou inválido: mantém o visitante na oferta
  }
  let pagina;
  try {
    pagina = new URLSearchParams(busquedaPagina || "");
  } catch {
    return base;
  }
  let cambiado = false;
  for (const clave of PERMITIDOS) {
    const valor = pagina.get(clave);
    if (valor !== null && valor !== "") {
      url.searchParams.set(clave, valor);
      cambiado = true;
    }
  }
  return cambiado ? url.toString() : base;
}

// Preço em dólar no formato latino: "US$ 5,90". A Hotmart cobra na moeda do país do comprador.
export function formatearPrecio(n) {
  return "US$\u00a0" + Number(n).toFixed(2).replace(".", ",");
}

// Total aproximado em pesos argentinos, já com os impostos, arredondado para centenas: "unos $ 14.000".
export function formatearTotal(n, cambio, impuesto) {
  if (!(cambio > 0) || !(impuesto >= 0)) return "";
  const pesos = Math.round((Number(n) * cambio * (1 + impuesto)) / 100) * 100;
  return "unos\u00a0$\u00a0" + String(pesos).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Valor aproximado em pesos argentinos, sem impostos, arredondado para centenas: "≈ ARS 11.300".
// O câmbio vem do checkout da Hotmart visto da Argentina (CONFIG.pesosPorDolar).
export function formatearPesos(n, cambio) {
  if (!(cambio > 0)) return "";
  const pesos = Math.round((Number(n) * cambio) / 100) * 100;
  return "≈\u00a0ARS\u00a0" + String(pesos).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
