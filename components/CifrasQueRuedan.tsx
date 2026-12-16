"use client";

import { useEffect } from "react";
import { cuandoLibre, prefiereQuieto } from "@/lib/movimiento";

const CIFRA = ".cifra-una";

/**
 * Las cifras marcadas con `.cifra-una` (los totales de los kits) ruedan una sola vez, la primera
 * vez que entran a la pantalla (globals.css). Las que ya se veían cuando la página quedó lista no
 * ruedan: lo que está a la vista no se mueve de repente. Sin JS o con «reducir movimiento», quietas.
 */
export function CifrasQueRuedan() {
  useEffect(() => {
    if (prefiereQuieto()) return;
    let io: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    const vistas = new WeakSet<Element>();
    const primera = new WeakSet<Element>();

    const registrar = (raiz: ParentNode) => {
      for (const cifra of raiz.querySelectorAll(CIFRA)) {
        if (vistas.has(cifra)) continue;
        vistas.add(cifra);
        io!.observe(cifra);
      }
    };

    const cancelar = cuandoLibre(() => {
      io = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            const el = e.target as HTMLElement;
            const dentro = e.isIntersecting && e.intersectionRatio >= 0.9;
            if (!primera.has(el)) {
              primera.add(el);
              if (dentro) io!.unobserve(el); // ya estaba a la vista: queda quieta
              continue;
            }
            if (dentro) {
              el.dataset.rueda = "";
              io!.unobserve(el);
            }
          }
        },
        { threshold: [0, 0.9] },
      );
      registrar(document);
      mo = new MutationObserver((cambios) => {
        for (const c of cambios) {
          for (const n of c.addedNodes) if (n instanceof Element) registrar(n.parentElement ?? n);
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    });

    return () => {
      cancelar();
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);
  return null;
}
