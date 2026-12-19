// Cronómetro de la oferta: cuenta 3 horas desde la primera visita y no se reinicia al recargar
// (la fecha de fin queda en localStorage). Cuando llega a 0, la oferta se da por terminada.
const DURACION_MS = 3 * 60 * 60 * 1000;
const CLAVE = "pasaporte-fin-oferta";

export function iniciarCronometro({ ahora, almacen, raiz, alTerminar }) {
  const caja = raiz.querySelector("#cronometro");
  if (!caja) return null;
  const texto = caja.querySelector(".cronometro__texto");
  const reloj = caja.querySelector("[data-cronometro]");

  let fin = 0;
  if (almacen) {
    try { fin = Number(almacen.getItem(CLAVE)) || 0; } catch { /* almacenamiento bloqueado */ }
  }
  if (fin <= 0) {
    fin = ahora() + DURACION_MS;
    if (almacen) {
      try { almacen.setItem(CLAVE, String(fin)); } catch { /* sin persistencia: cuenta solo en esta visita */ }
    }
  }

  function pintar() {
    const resta = fin - ahora();
    if (resta <= 0) {
      texto.textContent = "La oferta terminó.";
      reloj.textContent = "00:00:00";
      caja.classList.add("cronometro--terminado");
      if (alTerminar) alTerminar();
      return true;
    }
    const total = Math.floor(resta / 1000);
    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    reloj.textContent = `${h}:${m}:${s}`;
    return false;
  }

  let terminado = pintar();
  const intervalo = setInterval(() => {
    if (pintar()) clearInterval(intervalo);
  }, 1000);

  return { terminado };
}