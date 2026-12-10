export const CLAVE = "pi_consent_v1";
const VALIDOS = ["aceptado", "rechazado"];

// Safari privado e cookies bloqueados fazem o localStorage lançar erro:
// nesse caso o visitante conta como "não decidiu" e nada quebra.
export function leerConsentimiento(storage) {
  try {
    const v = storage.getItem(CLAVE);
    return VALIDOS.includes(v) ? v : null;
  } catch {
    return null;
  }
}

export function guardarConsentimiento(storage, valor) {
  if (!VALIDOS.includes(valor)) return false;
  try {
    storage.setItem(CLAVE, valor);
    return true;
  } catch {
    return false;
  }
}

// A escolha do visitante vale nesta visita mesmo se o navegador não deixar gravar.
export function crearEstadoConsentimiento(storage) {
  const estado = {
    valor: leerConsentimiento(storage),
    elegir(v) {
      if (v === "aceptado" || v === "rechazado") estado.valor = v;
      return guardarConsentimiento(storage, v);
    },
  };
  return estado;
}
