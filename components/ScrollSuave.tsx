"use client";

import { useEffect } from "react";
import { conRueda, cuandoLibre, prefiereQuieto } from "@/lib/movimiento";

/**
 * Scroll con peso (Lenis) solo en escritorio con rueda o panel táctil. En el celular, en
 * pantallas táctiles y con «reducir movimiento» el scroll sigue siendo el del navegador.
 *
 * - Llega cuando la página ya cargó y el navegador está libre: no entra en la primera carga.
 * - Los enlaces internos frenan la inercia (`stopInertiaOnNavigate`), así la página nueva abre
 *   arriba y la de antes guarda su posición para volver atrás.
 * - Los anclajes (#contenido, #por-mayor…) los resuelve el navegador, que además mueve el foco.
 * - Lo que se desplaza por dentro (filas de fotos, el panel de filtros) usa su propio scroll, y
 *   dentro de un diálogo Lenis no toca la rueda.
 */
export function ScrollSuave() {
  useEffect(() => {
    if (prefiereQuieto() || !conRueda()) return;
    let vivo = true;
    let destruir: (() => void) | null = null;

    const cancelar = cuandoLibre(() => {
      import("lenis").then(
        ({ default: Lenis }) => {
          if (!vivo) return;
          const lenis = new Lenis({
            autoRaf: true,
            lerp: 0.12,
            smoothWheel: true,
            syncTouch: false,
            anchors: false,
            allowNestedScroll: true,
            stopInertiaOnNavigate: true,
            prevent: (nodo) => nodo instanceof Element && nodo.closest("dialog, [data-lenis-prevent]") !== null,
          });
          destruir = () => lenis.destroy();
        },
        () => {
          // sin el archivo: queda el scroll del navegador
        },
      );
    });

    return () => {
      vivo = false;
      cancelar();
      destruir?.();
    };
  }, []);

  return null;
}
