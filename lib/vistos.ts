/**
 * «Vistos hace poco» (R9.3, PLAN-R9 §3): las últimas 8 fichas abiertas, en el navegador
 * (localStorage), como la bolsa. Guarda solo referencias: el nombre, la foto y el precio salen
 * del índice del catálogo (lib/indice-cliente.ts), así nunca se muestra un precio viejo.
 *
 * Se lee con useSyncExternalStore: en el servidor y durante la hidratación vale null.
 */
import { useSyncExternalStore } from "react";

const CLAVE = "yk-vistos";
const EVENTO = "yk:vistos";
export const MAXIMO_VISTOS = 8;

/** Las referencias guardadas, sin confiar en su forma. */
export function interpretarVistos(crudo: string | null): string[] {
  if (!crudo) return [];
  try {
    const d: unknown = JSON.parse(crudo);
    if (!Array.isArray(d)) return [];
    const refs = d.filter((r): r is string => typeof r === "string" && /^[A-Z]\d{3}$/.test(r));
    return [...new Set(refs)].slice(0, MAXIMO_VISTOS);
  } catch {
    return [];
  }
}

/** La lista con `ref` adelante, sin repetir y con el tope de 8. */
export function anotar(lista: string[], ref: string): string[] {
  return [ref, ...lista.filter((r) => r !== ref)].slice(0, MAXIMO_VISTOS);
}

let memoria: string | null = null;
let crudoPrevio: string | null | undefined;
let previo: string[] = [];

function leerCrudo(): string | null {
  if (memoria !== null) return memoria;
  try {
    return localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

function leer(): string[] {
  const crudo = leerCrudo();
  if (crudo !== crudoPrevio) {
    crudoPrevio = crudo;
    previo = interpretarVistos(crudo);
  }
  return previo;
}

function suscribir(avisar: () => void): () => void {
  const alGuardar = (e: StorageEvent) => {
    if (e.key !== CLAVE && e.key !== null) return;
    memoria = null;
    avisar();
  };
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", alGuardar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", alGuardar);
  };
}

/** Pone la ficha abierta de primera en la lista. */
export function anotarVisto(ref: string): void {
  const lista = leer();
  if (lista[0] === ref) return;
  const crudo = JSON.stringify(anotar(lista, ref));
  memoria = crudo;
  try {
    localStorage.setItem(CLAVE, crudo);
  } catch {
    // Navegación privada: la lista dura lo que la pestaña.
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function useVistos(): string[] | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}
