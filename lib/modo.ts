/**
 * Modo de compra (decisión 2 del PLAN): «Compro para mí» (detal) o «Compro para vender»
 * (mayor). No hay cuentas: se guarda en el navegador.
 *
 * El modo vive en `<html data-modo>`. Un script en el <head> lo pone antes de pintar, así
 * los precios (que cambian por CSS, ver .solo-detal / .solo-mayor) no parpadean.
 */
import { useSyncExternalStore } from "react";
import { CLAVE_MODO, type Modo } from "./modo-script";

export type { Modo };
const EVENTO = "yk:modo";

function leer(): Modo {
  return document.documentElement.dataset.modo === "mayor" ? "mayor" : "detal";
}

function suscribir(avisar: () => void): () => void {
  window.addEventListener(EVENTO, avisar);
  // Otra pestaña cambió el modo.
  const alGuardar = (e: StorageEvent) => {
    if (e.key !== CLAVE_MODO) return;
    document.documentElement.dataset.modo = e.newValue === "mayor" ? "mayor" : "detal";
    avisar();
  };
  window.addEventListener("storage", alGuardar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", alGuardar);
  };
}

let finRueda: ReturnType<typeof setTimeout> | undefined;

/**
 * Los precios que aparecen ruedan de una cifra a la otra (globals.css, «rueda»): html[data-rueda]
 * dura lo que la animación. No hace falta reiniciarla: lo que aparece venía de display:none y
 * su animación arranca de nuevo sola. Sin lecturas de layout aquí, para no frenar el clic.
 */
function rodarPrecios(html: HTMLElement): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  html.dataset.rueda = "";
  clearTimeout(finRueda);
  finRueda = setTimeout(() => delete html.dataset.rueda, 520);
}

export function cambiarModo(modo: Modo): void {
  const html = document.documentElement;
  const antes: Modo = html.dataset.modo === "mayor" ? "mayor" : "detal";
  if (antes !== modo) rodarPrecios(html);
  html.dataset.modo = modo;
  try {
    localStorage.setItem(CLAVE_MODO, modo);
  } catch {
    // Navegación privada sin almacenamiento: el modo dura lo que la pestaña.
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** Modo actual; en el servidor y durante la hidratación vale «detal». */
export function useModo(): Modo {
  return useSyncExternalStore(suscribir, leer, () => "detal");
}
