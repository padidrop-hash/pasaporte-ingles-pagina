// Dados do dono. Tudo que ainda não existe fica com o marcador PENDIENTE;
// scripts/verificar.mjs --produccion bloqueia a publicação enquanto houver algum.
export const CONFIG = {
  // Completo US$ 6,90 (20 aventuras + 4 bônus) e "Solo las aventuras" US$ 4,90. Bumps no checkout (?checkoutMode=10).
  checkout: {
    completo: "{{PENDIENTE:checkout_completo}}",
    basico: "{{PENDIENTE:checkout_basico}}",
  },
  precios: { completo: 6.9, basico: 4.9 },
  moneda: "USD",
  pixelId: "{{PENDIENTE:pixel_id}}",
  // Servidor de eventos na VPS (API de Conversões). Vazio = só o pixel do navegador.
  eventos: "",
  dominio: "pasaporte.vbuenos.com",
  // Microsoft Clarity. Vazio = desligado. Só carrega com "aceptado".
  clarityId: "",
};
