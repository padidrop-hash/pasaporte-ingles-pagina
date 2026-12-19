// Dados do dono. Tudo que ainda não existe fica com o marcador PENDIENTE;
// scripts/verificar.mjs --produccion bloqueia a publicação enquanto houver algum.
export const CONFIG = {
  // 3 planos (19/12, decisão do dono): Todo incluido US$ 9,90 (Completo + Memotest + Diario + Cuentos + Lotería),
  // Completo US$ 5,90 (20 aventuras + 7 bônus) e "Solo las aventuras" US$ 3,90. Bumps no checkout (?checkoutMode=10).
  checkout: {
    todo: "https://pay.hotmart.com/R108899732E?off=2azopv1c&checkoutMode=10",
    completo: "https://pay.hotmart.com/R108899732E?checkoutMode=10",
    basico: "https://pay.hotmart.com/R108899732E?off=oju3hx0u&checkoutMode=10",
    // Só no back redirect (js/salida.js), para quem viu o preço e foi embora: "Solo las aventuras" a US$ 3,90.
    // Desde 19/12 o Solo também custa 3,90: a versão de preço da saída fica desligada (salidaConPrecio).
    salida: "https://pay.hotmart.com/R108899732E?off=8ibzjb67&checkoutMode=10",
  },
  precios: { todo: 9.9, completo: 5.9, basico: 3.9, salida: 3.9 },
  // Preço real de cada item do "Todo incluido" quando vendido sozinho (bumps, upsell e downsell na Hotmart).
  // A página soma estes valores no "por separado": mudou um preço lá, muda aqui.
  extras: { memotest: 3.9, diario: 4.9, cuentos: 5.9, loteria: 3.9 },
  moneda: "USD",
  // Pesos por dólar no checkout da Hotmart visto da Argentina (17/12: Completo US$ 6,90 = ARS 13.157).
  // Atualizar de vez em quando: a página mostra "unos $ ... en total" ao lado do dólar.
  pesosPorDolar: 1907,
  // Impostos que a Argentina soma na compra em dólar (IVA + IIBB, entre 20 e 24 %): a página mostra o total pelo teto.
  impuestosAR: 0.24,
  pixelId: "2388114511952150",
  // Servidor de eventos na VPS (API de Conversões). Vazio = só o pixel do navegador.
  eventos: "",
  dominio: "pasaporte.vbuenos.com",
  // Microsoft Clarity. Vazio = desligado. Só carrega com "aceptado".
  clarityId: "",
};
