import { useEffect, useLayoutEffect } from "react";

/*
 * Volver a la rejilla con «atrás» (R9.2). El navegador devuelve el scroll en cuanto cambia la
 * entrada del historial, antes de que React vuelva a pintar la sección: con la máquina cargada,
 * la página todavía es corta (la ficha, o la rejilla a medio armar) y el scroll se queda a medias.
 * Aquí se guarda dónde estaba al salir por un enlace y, si la sección se monta por un «atrás»,
 * se pone ahí otra vez, ya con todas sus baldosas (las tandas vistas viven en Catalogo.tsx).
 */

const CLAVE = "yk-scroll:";
/** Un montaje tan cerca de un popstate es un «atrás» (o «adelante»). */
const VENTANA = 3000;

let volvioEn = -Infinity;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    volvioEn = performance.now();
  });
}

const aqui = () => CLAVE + location.pathname + location.search;

function guardar() {
  try {
    sessionStorage.setItem(aqui(), String(Math.round(window.scrollY)));
  } catch {
    // sin sessionStorage queda la restauración del navegador
  }
}

/** Para la sección que se puede dejar por una ficha y a la que se vuelve con «atrás». */
export function useScrollAlVolver(): void {
  useEffect(() => {
    const alSalir = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a instanceof HTMLAnchorElement && a.origin === location.origin && a.target !== "_blank") guardar();
    };
    document.addEventListener("click", alSalir, true);
    return () => document.removeEventListener("click", alSalir, true);
  }, []);

  useLayoutEffect(() => {
    if (performance.now() - volvioEn > VENTANA) return;
    let y: number;
    try {
      y = Number(sessionStorage.getItem(aqui()));
    } catch {
      return;
    }
    if (y > 0 && Math.abs(window.scrollY - y) > 48) window.scrollTo({ top: y, behavior: "instant" });
  }, []);
}
