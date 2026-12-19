"use client";

import { useEffect } from "react";
import { brillar } from "@/lib/brillo";

/**
 * Lo vivo de las baldosas (TarjetaProducto), con un solo oyente para todo el sitio en vez de
 * un componente por baldosa: la rejilla, las filas de la portada y de la ficha, kits y ofertas.
 *
 * - **Brillo.** Al entrar el ratón en una baldosa, la luz cruza la silueta una vez (lib/brillo.ts).
 * - **Segunda foto.** Llega sin `src`: se pide la primera vez que el ratón pasa por la baldosa o
 *   el teclado la enfoca, y se muestra cuando ya está lista. Así el celular, que no tiene
 *   puntero, no descarga una foto que nunca vería.
 * - **«Ver foto real».** El botón queda prendido al tocarlo (`aria-pressed`); el CSS muestra la
 *   segunda foto mientras el puntero o el foco están en él, o mientras está prendido.
 */
function pedirSegunda(tarjeta: Element) {
  const img = tarjeta.querySelector<HTMLImageElement>("img[data-foto2]:not([srcset])");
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

function alEntrar(e: PointerEvent) {
  if (e.pointerType !== "mouse") return;
  const tarjeta = (e.target as Element | null)?.closest?.("[data-tarjeta]");
  if (!tarjeta) return;
  // pointerover sale en cada hijo: solo cuenta la entrada desde fuera de la baldosa.
  const desde = e.relatedTarget as Node | null;
  if (desde && tarjeta.contains(desde)) return;
  pedirSegunda(tarjeta);
  brillar(
    tarjeta.querySelector<HTMLElement>("[data-brillo]"),
    tarjeta.querySelector<HTMLImageElement>("[data-camara] img:not([data-foto2])"),
  );
}

function alEnfocar(e: FocusEvent) {
  const el = e.target as Element | null;
  // Un toque en el celular también enfoca el enlace, pero sin :focus-visible: ahí no se pide.
  if (!el?.matches?.(":focus-visible")) return;
  const tarjeta = el.closest("[data-tarjeta]");
  if (tarjeta) pedirSegunda(tarjeta);
}

function alTocar(e: MouseEvent) {
  const boton = (e.target as Element | null)?.closest?.<HTMLButtonElement>("button[data-ver-real]");
  if (!boton) return;
  const tarjeta = boton.closest("[data-tarjeta]");
  if (tarjeta) pedirSegunda(tarjeta);
  boton.setAttribute("aria-pressed", boton.getAttribute("aria-pressed") === "true" ? "false" : "true");
}

export function Vitrina() {
  useEffect(() => {
    document.addEventListener("pointerover", alEntrar, { passive: true });
    document.addEventListener("focusin", alEnfocar);
    document.addEventListener("click", alTocar);
    return () => {
      document.removeEventListener("pointerover", alEntrar);
      document.removeEventListener("focusin", alEnfocar);
      document.removeEventListener("click", alTocar);
    };
  }, []);
  return null;
}
