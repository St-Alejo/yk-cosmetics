/// <reference types="gsap" />
/**
 * Capa de movimiento (PLAN-REDISENO.md, R1). Todo lo que pesa llega tarde y solo si sirve:
 *  - nada de esto corre con «reducir movimiento»;
 *  - las librerías se piden con `import()` cuando la página ya cargó y el navegador está libre,
 *    así no entran en la primera carga ni compiten con la foto principal;
 *  - lo que hacen es opcional: sin ellas la página se ve completa y quieta.
 */

/** Curvas de la tienda, las mismas de app/globals.css, con nombre para GSAP. */
export const CURVAS = {
  /** Salida suave: entradas cortas y respuestas bajo el dedo. */
  salida: "power3.out",
  /** Salida larga: títulos, fotos y piezas que llegan. */
  expo: "expo.out",
  /** Cruce: lo que se mueve de un lugar a otro (transiciones, escenas). */
  cruce: "power4.inOut",
} as const;

export function prefiereQuieto(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Escritorio con rueda o panel táctil: el único lugar donde el scroll lleva peso. */
export function conRueda(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Corre `tarea` cuando la página terminó de cargar y el navegador está libre (o a los 2,5 s).
 * Devuelve una función para cancelarla.
 */
export function cuandoLibre(tarea: () => void): () => void {
  let cancelado = false;
  let espera = 0;
  let ocioso = 0;
  const correr = () => !cancelado && tarea();
  const pedir = () => {
    if (typeof window.requestIdleCallback === "function") ocioso = window.requestIdleCallback(correr, { timeout: 2500 });
    else espera = window.setTimeout(correr, 600);
  };
  if (document.readyState === "complete") pedir();
  else window.addEventListener("load", pedir, { once: true });
  return () => {
    cancelado = true;
    window.removeEventListener("load", pedir);
    window.clearTimeout(espera);
    if (ocioso) window.cancelIdleCallback(ocioso);
  };
}

export type Partido = { revert(): void };
export type Partidor = (titulo: HTMLElement) => Partido;

let partidor: Promise<Partidor> | null = null;

/**
 * Parte un título en líneas con máscara (SplitText de GSAP, que no necesita el núcleo).
 * Cada línea lleva `--l` con su orden; el título queda con la clase `yk-partido` hasta que se
 * deshace. El texto sigue en el documento tal cual (sin aria-label ni aria-hidden), así los
 * lectores de pantalla leen el título igual que antes.
 */
export function cargarPartidor(): Promise<Partidor> {
  partidor ??= Promise.all([import("gsap/SplitText"), document.fonts?.ready]).then(([{ SplitText }]) => {
    return (titulo: HTMLElement) => {
      const partes = SplitText.create(titulo, {
        type: "lines",
        mask: "lines",
        linesClass: "yk-linea",
        tag: "span",
        aria: "none",
        autoSplit: false,
      });
      partes.lines.forEach((linea, i) => (linea as HTMLElement).style.setProperty("--l", String(i)));
      titulo.classList.add("yk-partido");
      return {
        revert() {
          partes.revert();
          titulo.classList.remove("yk-partido");
        },
      };
    };
  });
  return partidor;
}
