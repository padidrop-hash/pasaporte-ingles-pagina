// Botões que tocam áudio (palavras do dia e o áudio completo do dia). Um só <audio> para a página toda.
export function archivoPalabra(palabra) {
  return String(palabra).trim().toLowerCase().replace(/\s+/g, "_");
}

export function crearReproductor(audio, marcar) {
  let actual = null;
  const soltar = () => {
    if (actual !== null) marcar(actual, false);
    actual = null;
  };
  audio.onended = soltar;
  return {
    tocar(src, boton) {
      if (actual === boton && !audio.paused) {
        audio.pause();
        soltar();
        return;
      }
      soltar();
      audio.src = src;
      audio.currentTime = 0;
      actual = boton;
      marcar(boton, true);
      Promise.resolve(audio.play()).catch(soltar);
    },
  };
}

// [data-audio="ruta.mp3"] ou [data-palabra="sun"] (usa data-base para a pasta, padrão "audio/palabras/")
export function iniciarAudios(doc, nuevoAudio) {
  const botones = [...doc.querySelectorAll("[data-audio], [data-palabra]")];
  if (!botones.length) return null;
  const r = crearReproductor(nuevoAudio(), (b, on) => {
    b.classList.toggle("sonando", on);
    b.setAttribute("aria-pressed", String(on));
  });
  for (const b of botones) {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      const base = b.closest("[data-base]")?.dataset.base ?? "audio/palabras/";
      const src = b.dataset.audio ?? `${base}${archivoPalabra(b.dataset.palabra)}.mp3`;
      r.tocar(src, b);
    });
  }
  return r;
}
