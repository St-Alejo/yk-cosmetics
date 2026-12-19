import { prefiereQuieto } from "@/lib/movimiento";

/** Baldosas por tanda: llena filas enteras con 2, 3 y 4 columnas. */
export const TANDA = 24;

/**
 * Pie de una rejilla mientras quedan baldosas por ver: cuántas van, una barra de avance y el
 * botón por la tanda siguiente. Lo usan el catálogo, la búsqueda y los kits. Sin JavaScript no
 * aparece (globals.css: se ven todas).
 */
export function VerMas({
  vistos,
  total,
  verMas,
  nombre = "productos",
}: {
  vistos: number;
  total: number;
  verMas?: () => void;
  nombre?: string;
}) {
  const faltan = total - vistos;
  if (faltan <= 0) return null;
  return (
    <div className="ver-mas mx-auto mt-14 flex max-w-sm flex-col items-center gap-4 text-center">
      <p className="cifras text-base">
        Viendo {vistos} de {total} {nombre}
      </p>
      <div aria-hidden className="h-1.5 w-full bg-fondo-hondo">
        <div className="h-full bg-tinta" style={{ width: `${(vistos / total) * 100}%` }} />
      </div>
      <button
        type="button"
        disabled={!verMas}
        onClick={verMas}
        className="cifras min-h-12 bg-tinta px-6 text-base font-semibold text-fondo transition-colors hover:bg-beso"
      >
        {faltan > TANDA ? `Ver ${TANDA} más (${faltan} restantes)` : `Ver ${faltan === 1 ? "el último" : `los ${faltan} restantes`}`}
      </button>
    </div>
  );
}

/**
 * Las baldosas que trae «Ver más» suben en cascada (globals.css, [data-recien]): solo las que se
 * acaban de mostrar, y nunca más de ocho escalones. Las de más abajo las recibe la entrada
 * normal al bajar (components/Entradas.tsx).
 */
export function animarTanda(baldosas: Iterable<Element>) {
  if (prefiereQuieto()) return;
  let k = 0;
  for (const el of baldosas) {
    if (!(el instanceof HTMLElement)) continue;
    el.style.setProperty("--k", String(Math.min(k++, 8)));
    el.dataset.recien = "";
    const fin = (e: AnimationEvent) => {
      if (e.target !== el) return;
      delete el.dataset.recien;
      el.removeEventListener("animationend", fin);
    };
    el.addEventListener("animationend", fin);
  }
}

/** Las baldosas de una lista con índice entre `desde` y `hasta` (sin contar `hasta`). */
export function baldosasEntre(lista: ParentNode, desde: number, hasta: number): Element[] {
  return Array.from(lista.querySelectorAll(":scope > li[data-i]")).filter((li) => {
    const i = Number((li as HTMLElement).dataset.i);
    return i >= desde && i < hasta;
  });
}
