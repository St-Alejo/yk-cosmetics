/**
 * Cálculo de la bolsa. Es código puro: no lee localStorage ni el catálogo completo,
 * recibe los productos que necesita. Lo usan la bolsa, el pedido rápido y el mensaje
 * de WhatsApp, y lo cubren las pruebas de tests/pedido.test.ts.
 *
 * Regla (supuesto de la propuesta): si el subtotal a precio por mayor alcanza el mínimo
 * (150.000 la primera vez, 120.000 en recompra) se cobra por mayor; si no, al detal,
 * y la bolsa dice cuánto falta.
 */
import { minimoMayorista, precioDetalDesdeMayor } from "./precios.ts";

/** Tope de unidades por línea (también lo usa el pedido rápido, lib/pedido-rapido.ts). */
export const CANTIDAD_MAXIMA = 999;

export interface PromoCantidad {
  unidades: number;
  /** Precio por mayor del bloque completo. */
  precio: number;
  texto: string;
}

export interface ProductoParaPedido {
  ref: string;
  nombre: string;
  precioMayor: number;
  precioDetal: number;
  promo?: PromoCantidad;
}

export interface LineaBolsa {
  ref: string;
  cantidad: number;
  variante?: string;
}

export interface LineaResumen extends LineaBolsa {
  nombre: string;
  unitarioMayor: number;
  unitarioDetal: number;
  subtotalMayor: number;
  subtotalDetal: number;
  /** Bloques de la promoción por cantidad que se aplicaron. */
  bloquesPromo: number;
}

export interface ResumenPedido {
  lineas: LineaResumen[];
  /** Referencias de la bolsa que ya no existen en el catálogo. */
  desconocidas: string[];
  unidades: number;
  subtotalMayor: number;
  subtotalDetal: number;
  minimo: number;
  alcanzaMayor: boolean;
  /** Lo que falta (a precio por mayor) para llegar al mínimo; 0 si ya llegó. */
  falta: number;
  /** Fracción 0..1 del camino al mínimo, para la barra. */
  progreso: number;
  precioAplicado: "mayor" | "detal";
  total: number;
  /** Diferencia entre pagar al detal y lo que se paga. */
  ahorro: number;
}

function subtotalLinea(p: ProductoParaPedido, cantidad: number) {
  const promo = p.promo;
  if (promo && promo.unidades > 1 && cantidad >= promo.unidades) {
    const bloques = Math.floor(cantidad / promo.unidades);
    const resto = cantidad % promo.unidades;
    return {
      bloques,
      mayor: bloques * promo.precio + resto * p.precioMayor,
      detal: bloques * precioDetalDesdeMayor(promo.precio) + resto * p.precioDetal,
    };
  }
  return { bloques: 0, mayor: cantidad * p.precioMayor, detal: cantidad * p.precioDetal };
}

/** Junta líneas repetidas (misma referencia y variante) y descarta cantidades no válidas. */
export function normalizarBolsa(lineas: LineaBolsa[]): LineaBolsa[] {
  const juntas = new Map<string, LineaBolsa>();
  for (const l of lineas) {
    const cantidad = Math.floor(l.cantidad);
    if (!Number.isFinite(cantidad) || cantidad <= 0) continue;
    const ref = l.ref.trim().toUpperCase();
    const clave = `${ref}|${l.variante ?? ""}`;
    const previa = juntas.get(clave);
    if (previa) previa.cantidad += cantidad;
    else juntas.set(clave, { ref, cantidad, ...(l.variante ? { variante: l.variante } : {}) });
  }
  return [...juntas.values()];
}

export function resumirPedido(
  bolsa: LineaBolsa[],
  productos: ReadonlyMap<string, ProductoParaPedido>,
  opciones: { recompra?: boolean; minimo?: number } = {},
): ResumenPedido {
  const lineas: LineaResumen[] = [];
  const desconocidas: string[] = [];
  for (const l of normalizarBolsa(bolsa)) {
    const p = productos.get(l.ref);
    if (!p) {
      desconocidas.push(l.ref);
      continue;
    }
    const s = subtotalLinea(p, l.cantidad);
    lineas.push({
      ...l,
      nombre: p.nombre,
      unitarioMayor: p.precioMayor,
      unitarioDetal: p.precioDetal,
      subtotalMayor: s.mayor,
      subtotalDetal: s.detal,
      bloquesPromo: s.bloques,
    });
  }
  const subtotalMayor = lineas.reduce((t, l) => t + l.subtotalMayor, 0);
  const subtotalDetal = lineas.reduce((t, l) => t + l.subtotalDetal, 0);
  // Una promoción puede bajar el mínimo (lib/promo.ts); si no, rige el de primera compra o recompra.
  const minimo = opciones.minimo ?? minimoMayorista(Boolean(opciones.recompra));
  const alcanzaMayor = subtotalMayor >= minimo;
  const total = alcanzaMayor ? subtotalMayor : subtotalDetal;
  return {
    lineas,
    desconocidas,
    unidades: lineas.reduce((t, l) => t + l.cantidad, 0),
    subtotalMayor,
    subtotalDetal,
    minimo,
    alcanzaMayor,
    falta: Math.max(0, minimo - subtotalMayor),
    progreso: Math.min(1, subtotalMayor / minimo),
    precioAplicado: alcanzaMayor ? "mayor" : "detal",
    total,
    ahorro: subtotalDetal - total,
  };
}
