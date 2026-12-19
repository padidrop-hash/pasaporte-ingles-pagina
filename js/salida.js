// Back redirect: na 1ª vez que a pessoa aperta "voltar" na página, mostra um aviso em vez de sair.
// Só uma vez por visita (sessionStorage) e a 2ª volta sai normalmente: não prende ninguém.
// Funciona marcando a entrada atual do histórico como "base" e empilhando uma "tope" por cima;
// voltar de um link interno (#oferta) cai na "tope" e não conta.
const CHAVE = "pi_salida";

// A versão de preço só faz sentido se a saída for mais barata que o Solo; senão seria desconto falso.
export function salidaConPrecio(precios) {
  return precios.salida > 0 && precios.salida < precios.basico;
}

export function varianteSalida(vioPrecio) {
  return vioPrecio ? "precio" : "antes";
}

function lerGuardado(storage) {
  try {
    return storage?.getItem(CHAVE) === "1";
  } catch {
    return false;
  }
}

function guardar(storage) {
  try {
    storage?.setItem(CHAVE, "1");
  } catch {
    // sem storage: vale só nesta página
  }
}

export function instalarSalida({ history, storage, escutar, vioPrecio, mostrar }) {
  if (lerGuardado(storage)) return;
  const estado = history.state;
  if (!(estado && estado.rcSalida === "tope")) {
    history.replaceState({ ...(estado || {}), rcSalida: "base" }, "");
    history.pushState({ rcSalida: "tope" }, "");
  }
  let mostrado = false;
  escutar((e) => {
    if (mostrado || !(e.state && e.state.rcSalida === "base")) return;
    mostrado = true;
    guardar(storage);
    mostrar(varianteSalida(vioPrecio()));
  });
}
