// Microsoft Clarity (mapas de calor e gravações de sessão): só carrega com "aceptado" e um id real.
const ID_VALIDO = /^[a-z0-9]{6,20}$/i;

export function activarClarity({ id, consentimiento, inyectar }) {
  if (consentimiento !== "aceptado" || typeof id !== "string" || !ID_VALIDO.test(id)) return false;
  if (typeof inyectar !== "function") return false;
  inyectar(id);
  return true;
}

// Snippet padrão do Clarity, chamado só por activarClarity.
export function inyectarScriptClarity(id, win = window, doc = document) {
  if (win.clarity) return;
  win.clarity = function () {
    (win.clarity.q = win.clarity.q || []).push(arguments);
  };
  const s = doc.createElement("script");
  s.async = true;
  s.src = "https://www.clarity.ms/tag/" + id;
  doc.head.appendChild(s);
  win.clarity("consentv2", { ad_Storage: "granted", analytics_Storage: "granted" });
}
