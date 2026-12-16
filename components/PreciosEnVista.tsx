"use client";

import { useEffect } from "react";
import { cuandoLibre, prefiereQuieto } from "@/lib/movimiento";

const PRECIO = ".solo-detal, .solo-mayor";

/**
 * Marca con data-vista los contenedores de precio que están en pantalla, para que al cambiar
 * de modo solo rueden esos (globals.css, «rueda»). Animar los 200 o 300 precios de una
 * categoría a la vez duplicaba lo que tarda el clic en pintarse; los de fuera de la pantalla
 * no se ven rodar de todos modos.
 *
 * Un solo IntersectionObserver vigila el padre de cada precio (el precio oculto tiene
 * display: none y no se puede observar); los que llegan al navegar se registran con un
 * MutationObserver. Nada de esto corre durante el clic. Con «reducir movimiento» no rueda
 * nada y no se monta.
 */
export function PreciosEnVista() {
  useEffect(() => {
    if (prefiereQuieto()) return;
    let io: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    const vistos = new WeakSet<Element>();

    const registrar = (raiz: ParentNode) => {
      for (const precio of raiz.querySelectorAll(PRECIO)) {
        const padre = precio.parentElement;
        if (padre && !vistos.has(padre)) {
          vistos.add(padre);
          io!.observe(padre);
        }
      }
    };

    const cancelar = cuandoLibre(() => {
      io = new IntersectionObserver((entradas) => {
        for (const e of entradas) e.target.toggleAttribute("data-vista", e.isIntersecting);
      });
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
