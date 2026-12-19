// Dados do dono. Tudo que ainda não existe fica com o marcador PENDIENTE;
// scripts/verificar.mjs --produccion bloqueia a publicação enquanto houver algum.
export const CONFIG = {
  // Completo US$ 5,90 (20 aventuras + 4 bônus) e "Solo las aventuras" US$ 3,90 (19/12, decisão do dono). Bumps no checkout (?checkoutMode=10).
  checkout: {
    completo: "https://pay.hotmart.com/R108899732E?checkoutMode=10",
    basico: "https://pay.hotmart.com/R108899732E?off=oju3hx0u&checkoutMode=10",
    // Só no back redirect (js/salida.js), para quem viu o preço e foi embora: "Solo las aventuras" a US$ 3,90.
    // Desde 19/12 o Solo também custa 3,90: a versão de preço da saída fica desligada (salidaConPrecio).
    salida: "https://pay.hotmart.com/R108899732E?off=8ibzjb67&checkoutMode=10",
  },
  precios: { completo: 5.9, basico: 3.9, salida: 3.9 },
  moneda: "USD",
  // Pesos por dólar no checkout da Hotmart visto da Argentina (17/12: Completo US$ 6,90 = ARS 13.157).
  // Atualizar de vez em quando: a página mostra "≈ ARS ..." ao lado do dólar.
  pesosPorDolar: 1907,
  pixelId: "2388114511952150",
  // Servidor de eventos na VPS (API de Conversões). Vazio = só o pixel do navegador.
  eventos: "",
  dominio: "pasaporte.vbuenos.com",
  // Microsoft Clarity. Vazio = desligado. Só carrega com "aceptado".
  clarityId: "",
};
