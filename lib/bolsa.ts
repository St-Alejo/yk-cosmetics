/**
 * La bolsa (PLAN §2 y §7): vive en el navegador (localStorage), sin servidor ni cuenta.
 * Guarda solo referencias, cantidades y tonos; los nombres y precios salen siempre del
 * catálogo, así un cambio de precio no deja una bolsa vieja con valores falsos.
 *
 * Se lee con useSyncExternalStore: en el servidor y durante la hidratación vale null
 * («todavía no se sabe»), para no pintar «bolsa vacía» y luego cambiar.
 */
import { useSyncExternalStore } from "react";
import { ENTREGA_INICIAL, esEntrega, type Entrega } from "./envio";
import { normalizarBolsa, type LineaBolsa } from "./pedido";
import { CANTIDAD_MAXIMA } from "./pedido-rapido";

export interface EstadoBolsa {
  lineas: LineaBolsa[];
  /** «Ya he comprado antes»: el mínimo por mayor baja a $120.000. */
  recompra: boolean;
  entrega: Entrega;
  /** Ciudad de destino cuando el envío es a otra ciudad. */
  ciudad: string;
}

const CLAVE = "yk-bolsa";
const EVENTO = "yk:bolsa";

export const BOLSA_VACIA: EstadoBolsa = Object.freeze({
  lineas: [],
  recompra: false,
  entrega: ENTREGA_INICIAL,
  ciudad: "",
});

/** Copia de lo último guardado en esta pestaña (respaldo si localStorage no deja escribir). */
let memoria: string | null = null;
let crudoPrevio: string | null | undefined;
let estadoPrevio: EstadoBolsa = BOLSA_VACIA;

function topar(lineas: LineaBolsa[]): LineaBolsa[] {
  return normalizarBolsa(lineas).map((l) => ({ ...l, cantidad: Math.min(l.cantidad, CANTIDAD_MAXIMA) }));
}

/** Lee lo guardado sin confiar en su forma: cualquier cosa rara se descarta. */
export function interpretarGuardado(crudo: string | null): EstadoBolsa {
  if (!crudo) return BOLSA_VACIA;
  try {
    const d: unknown = JSON.parse(crudo);
    if (!d || typeof d !== "object") return BOLSA_VACIA;
    const o = d as Record<string, unknown>;
    const lineas = Array.isArray(o.lineas)
      ? o.lineas.flatMap((l: unknown) => {
          if (!l || typeof l !== "object") return [];
          const { ref, cantidad, variante } = l as Record<string, unknown>;
          if (typeof ref !== "string" || typeof cantidad !== "number") return [];
          return [{ ref, cantidad, ...(typeof variante === "string" && variante ? { variante } : {}) }];
        })
      : [];
    return {
      lineas: topar(lineas),
      recompra: o.recompra === true,
      entrega: esEntrega(o.entrega) ? o.entrega : ENTREGA_INICIAL,
      ciudad: typeof o.ciudad === "string" ? o.ciudad.slice(0, 60) : "",
    };
  } catch {
    return BOLSA_VACIA;
  }
}

function leerCrudo(): string | null {
  if (memoria !== null) return memoria;
  try {
    return localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

function leer(): EstadoBolsa {
  const crudo = leerCrudo();
  if (crudo !== crudoPrevio) {
    crudoPrevio = crudo;
    estadoPrevio = interpretarGuardado(crudo);
  }
  return estadoPrevio;
}

function suscribir(avisar: () => void): () => void {
  const alGuardar = (e: StorageEvent) => {
    if (e.key !== CLAVE && e.key !== null) return;
    memoria = null; // otra pestaña cambió la bolsa: manda lo guardado
    avisar();
  };
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", alGuardar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", alGuardar);
  };
}

function modificar(cambio: (e: EstadoBolsa) => EstadoBolsa): void {
  const crudo = JSON.stringify(cambio(leer()));
  memoria = crudo;
  try {
    localStorage.setItem(CLAVE, crudo);
  } catch {
    // Navegación privada o sin espacio: la bolsa dura lo que la pestaña.
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** La bolsa guardada; null en el servidor y mientras hidrata. */
export function useBolsa(): EstadoBolsa | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}

export function unidades(e: EstadoBolsa): number {
  return e.lineas.reduce((t, l) => t + l.cantidad, 0);
}

/** Las unidades de una referencia, sumando sus tonos. */
export function unidadesDe(e: EstadoBolsa, ref: string): number {
  return e.lineas.reduce((t, l) => (l.ref === ref ? t + l.cantidad : t), 0);
}

/**
 * Las unidades de una referencia; null en el servidor y mientras hidrata. La lectura es una
 * cifra: solo vuelve a pintar el botón cuya cifra cambió, no las 84 baldosas de una sección
 * (INP de «Agregar», PLAN-R9 §5).
 */
export function useUnidadesDe(ref: string): number | null {
  return useSyncExternalStore(suscribir, () => unidadesDe(leer(), ref), () => null);
}

/** Las referencias que hay en la bolsa, ordenadas y separadas por espacios ("" si ninguna). */
export function refsDe(e: EstadoBolsa): string {
  return [...new Set(e.lineas.map((l) => l.ref))].sort().join(" ");
}

/** Igual que refsDe, como texto: cambia al entrar o salir una referencia, no con las cantidades. */
export function useRefsEnBolsa(): string | null {
  return useSyncExternalStore(suscribir, () => refsDe(leer()), () => null);
}

const mismaLinea = (l: LineaBolsa, ref: string, variante?: string) =>
  l.ref === ref && (l.variante ?? "") === (variante ?? "");

export function agregarABolsa(nuevas: LineaBolsa[]): void {
  modificar((e) => ({ ...e, lineas: topar([...e.lineas, ...nuevas]) }));
}

/** Cambia la cantidad de una línea; 0 la quita. */
export function fijarCantidad(ref: string, variante: string | undefined, cantidad: number): void {
  const n = Math.min(Math.max(0, Math.floor(cantidad) || 0), CANTIDAD_MAXIMA);
  modificar((e) => ({
    ...e,
    lineas: e.lineas.flatMap((l) => (mismaLinea(l, ref, variante) ? (n > 0 ? [{ ...l, cantidad: n }] : []) : [l])),
  }));
}

export function vaciarBolsa(): void {
  modificar((e) => ({ ...e, lineas: [] }));
}

export function fijarRecompra(recompra: boolean): void {
  modificar((e) => ({ ...e, recompra }));
}

export function fijarEntrega(entrega: Entrega): void {
  modificar((e) => ({ ...e, entrega }));
}

export function fijarCiudad(ciudad: string): void {
  modificar((e) => ({ ...e, ciudad: ciudad.slice(0, 60) }));
}
