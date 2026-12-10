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

// Preço em dólar no formato latino: "US$ 6,90". A Hotmart cobra na moeda do país do comprador.
export function formatearPrecio(n) {
  return "US$\u00a0" + Number(n).toFixed(2).replace(".", ",");
}
