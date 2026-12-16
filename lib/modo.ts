/**
 * Modo de compra (decisión 2 del PLAN): «Compro para mí» (detal) o «Compro para vender»
 * (mayor). No hay cuentas: se guarda en el navegador.
 *
 * El modo vive en `<html data-modo>`. Un script en el <head> lo pone antes de pintar, así
 * los precios (que cambian por CSS, ver .solo-detal / .solo-mayor) no parpadean.
 */
import { useSyncExternalStore } from "react";

export type Modo = "detal" | "mayor";

export const CLAVE_MODO = "yk-modo";
const EVENTO = "yk:modo";

/** Script en línea para el <head>: corre antes del primer pintado. */
export const SCRIPT_MODO = `try{document.documentElement.dataset.modo=localStorage.getItem("${CLAVE_MODO}")==="mayor"?"mayor":"detal"}catch(e){}`;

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

export function cambiarModo(modo: Modo): void {
  document.documentElement.dataset.modo = modo;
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
