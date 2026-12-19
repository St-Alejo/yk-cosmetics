"use client";

import { useEffect } from "react";

let puesto = false;

/**
 * La segunda foto de cada baldosa (TarjetaProducto) llega sin `src`: se pide la primera vez que
 * el ratón pasa por la tarjeta o el teclado la enfoca, y se muestra cuando ya está lista. Así
 * el celular, que no tiene puntero, no descarga una foto que nunca vería.
 */
function pedir(e: Event) {
  if (e instanceof PointerEvent && e.pointerType !== "mouse") return;
  const el = e.target as Element | null;
  // Un toque en el celular también enfoca el enlace, pero sin :focus-visible: ahí no se pide.
  if (e.type === "focusin" && !el?.matches?.(":focus-visible")) return;
  const tarjeta = el?.closest?.("[data-tarjeta]");
  const img = tarjeta?.querySelector<HTMLImageElement>("img[data-foto2]:not([srcset])");
  if (!img?.dataset.srcset) return;
  // La fuente AVIF del <picture> (components/Imagen.tsx) va antes que el <img>.
  const avif = img.parentElement?.querySelector<HTMLSourceElement>("source[data-srcset]");
  if (avif?.dataset.srcset) avif.srcset = avif.dataset.srcset;
  img.srcset = img.dataset.srcset;
  img.src = img.dataset.src ?? "";
  img.decode().then(
    () => img.setAttribute("data-lista", ""),
    () => {},
  );
}

/** Un solo oyente para toda la página, puesto por la primera rejilla que se monta. */
export function SegundaFoto() {
  useEffect(() => {
    if (puesto) return;
    puesto = true;
    document.addEventListener("pointerover", pedir, { passive: true });
    document.addEventListener("focusin", pedir);
  }, []);
  return null;
}
