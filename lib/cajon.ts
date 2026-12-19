/**
 * El cajón al agregar (R9.4, PLAN-R9 §3 y §8): quien agrega no carga el panel, solo lo avisa por
 * aquí. El panel (components/bolsa/CajonPanel.tsx) va en su propio pedazo de JavaScript que se pide
 * en reposo; el anfitrión (components/bolsa/Cajon.tsx) escucha y lo abre.
 *
 * Cuándo abre, para no interrumpir a quien agrega varios seguidos (PLAN-R9 §8):
 * - con la primera «Agregar» de la visita (sessionStorage: una pestaña, hasta cerrarla);
 * - si ya está abierto, lo que se agrega desde él lo actualiza en vez de reabrirlo;
 * - las demás veces no abre: la foto vuela a la bolsa de la cabecera, la cifra late y la barra del
 *   pedido de abajo suma, como antes de R9.4.
 */
import type { Tarjeta } from "./tarjeta";

/** Lo que el cajón muestra del producto recién agregado, sin esperar el índice del catálogo. */
export type ProductoCajon = Pick<
  Tarjeta,
  "ref" | "slug" | "nombre" | "marca" | "categoria" | "subcategoria" | "mayor" | "detal" | "foto"
>;

export interface Agregado {
  producto: ProductoCajon;
  variante?: string;
  /** Unidades que se agregaron con este toque (la barra del mínimo se llena desde antes de ellas). */
  cantidad?: number;
  /** Para el vuelo de la foto hasta la miniatura del cajón (lib/vuelo.ts), medido al tocar. */
  desde?: { foto: HTMLElement; inicio: DOMRect };
  /**
   * A dónde vuelve el foco al cerrar el cajón, si no es donde estaba al abrir: en la baldosa, el
   * «Agregar» que se tocó se vuelve «− 1 +» y el foco va a su «Una más». Se busca al cerrar, así
   * el toque no mueve el foco dos veces (INP de abrir el cajón, PLAN-R9 §5).
   */
  volver?: () => HTMLElement | null;
}

type Oyente = (a: Agregado) => void;

const CLAVE = "yk-cajon";
let oyente: Oyente | null = null;
let abierto = false;
/** Respaldo si sessionStorage no deja leer ni escribir (navegación privada estricta). */
let vistoEnMemoria = false;

function yaSeVio(): boolean {
  if (vistoEnMemoria) return true;
  try {
    return sessionStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}

function marcarVisto(): void {
  vistoEnMemoria = true;
  try {
    sessionStorage.setItem(CLAVE, "1");
  } catch {
    // queda en memoria hasta recargar
  }
}

/** El anfitrión se registra al montar; devuelve con qué darse de baja. */
export function escucharCajon(f: Oyente): () => void {
  oyente = f;
  return () => {
    if (oyente === f) oyente = null;
  };
}

/** El panel avisa si está abierto (lo que se agrega desde dentro lo actualiza). */
export function fijarCajonAbierto(valor: boolean): void {
  abierto = valor;
}

/** ¿Ya se mostró en esta visita? El anfitrión no pide el panel si ya no va a abrir. */
export function cajonPendiente(): boolean {
  return !yaSeVio();
}

/**
 * Avisa que se agregó algo. Devuelve true si el cajón lo muestra (abierto o recién abierto): en
 * ese caso el vuelo de la foto lo hace el cajón; si no, quien agregó vuela a la cabecera.
 */
export function avisarAgregado(a: Agregado): boolean {
  if (!oyente) return false;
  if (!abierto && yaSeVio()) return false;
  if (!abierto) marcarVisto();
  oyente(a);
  return true;
}
