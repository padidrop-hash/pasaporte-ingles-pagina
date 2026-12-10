// O pixel do Meta só existe com consentimento "aceptado" e um id real.
export function crearPixel({ id, consentimiento, inyectarScript, nuevoId = idAleatorio, enviarServidor = null }) {
  const valido = typeof id === "string" && id !== "" && !id.startsWith("{{PENDIENTE");
  if (consentimiento !== "aceptado" || !valido || typeof inyectarScript !== "function") {
    return { activo: false, track() {} };
  }
  const fbq = inyectarScript(id);
  return {
    activo: true,
    // O mesmo eventID vai ao pixel e ao servidor: a Meta junta os dois e conta uma vez só.
    track(evento, datos = {}) {
      const eventID = nuevoId();
      fbq("track", evento, datos, { eventID });
      if (typeof enviarServidor === "function") {
        try {
          enviarServidor({ event_name: evento, event_id: eventID, custom_data: datos });
        } catch {
          // servidor fora do ar não pode atrapalhar a página
        }
      }
    },
  };
}

function idAleatorio() {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID().replace(/-/g, "");
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
}

// Snippet padrão do Meta, só chamado por crearPixel depois do consentimento.
export function inyectarScriptFbq(id, win = window, doc = document) {
  if (!win.fbq) {
    const n = (win.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!win._fbq) win._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const s = doc.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    doc.head.appendChild(s);
  }
  win.fbq("init", id);
  return (...args) => win.fbq(...args);
}
