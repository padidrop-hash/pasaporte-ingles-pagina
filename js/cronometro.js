// Cronómetro de la oferta: cuenta 3 horas desde la primera visita y no se reinicia al recargar
// (la fecha de fin queda en localStorage). Cuando llega a 0, la oferta NO se cierra: se prolonga
// por más 10 horas y vuelve a contar, y así sucesivamente (decisión del dueño, 19/12/2026).
// Los botones de compra nunca se desactivan.
const DURACION_MS = 3 * 60 * 60 * 1000;
const PROLONGACION_MS = 10 * 60 * 60 * 1000;
const CLAVE = "pasaporte-fin-oferta";

export function iniciarCronometro({ ahora, almacen, raiz }) {
  const caja = raiz.querySelector("#cronometro");
  if (!caja) return null;
  const texto = caja.querySelector(".cronometro__texto");
  const reloj = caja.querySelector("[data-cronometro]");

  function gravar(valor) {
    if (almacen) {
      try { almacen.setItem(CLAVE, String(valor)); } catch { /* sin persistencia: cuenta solo en esta visita */ }
    }
  }

  let fin = 0;
  if (almacen) {
    try { fin = Number(almacen.getItem(CLAVE)) || 0; } catch { /* almacenamiento bloqueado */ }
  }
  if (fin <= 0) {
    fin = ahora() + DURACION_MS;
    gravar(fin);
  }

  function formatar(ms) {
    const total = Math.floor(ms / 1000);
    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }

  function pintar() {
    if (fin - ahora() <= 0) {
      // Zeró: la oferta se prolonga por más 10 horas y el conteo continúa.
      fin = ahora() + PROLONGACION_MS;
      gravar(fin);
      texto.textContent = "La oferta fue prolongada por más 10 horas.";
    }
    reloj.textContent = formatar(fin - ahora());
  }

  pintar();
  const intervalo = setInterval(pintar, 1000);

  return { pintar };
}