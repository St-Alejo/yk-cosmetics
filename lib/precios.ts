/**
 * Reglas de precio de la propuesta.
 *
 * El catálogo de YK trae solo precios por mayor. El precio al detal es un supuesto
 * aprobado por Steven (decisión 1 del PLAN): mayor × 1,45 redondeado hacia arriba
 * al múltiplo de $500. Se calcula con enteros para que no haya errores de coma flotante
 * (scripts/enriquecer.py usa la misma fórmula).
 */

export const MARGEN_DETAL_POR_CIEN = 145;
export const REDONDEO = 500;

/** Compra mínima para precio por mayor, surtido. */
export const MINIMO_PRIMERA_COMPRA = 150_000;
export const MINIMO_RECOMPRA = 120_000;

/** Domicilio dentro de Pasto. Al resto del país se cotiza por WhatsApp. */
export const DOMICILIO_PASTO = { cercano: 6_000, periferico: 7_000 } as const;

export function precioDetalDesdeMayor(mayor: number): number {
  if (!Number.isInteger(mayor) || mayor < 0) {
    throw new RangeError(`Precio por mayor inválido: ${mayor}`);
  }
  const paso = REDONDEO * 100;
  return Math.ceil((mayor * MARGEN_DETAL_POR_CIEN) / paso) * REDONDEO;
}

/** Ganancia por unidad si la clienta revende al precio sugerido. */
export function gananciaPorUnidad(mayor: number, detal = precioDetalDesdeMayor(mayor)): number {
  return detal - mayor;
}

/** «$12.900»: signo pegado y punto de miles, como en el catálogo. */
export function formatoCOP(valor: number): string {
  const entero = Math.round(valor);
  const signo = entero < 0 ? "-" : "";
  const cifras = Math.abs(entero)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${signo}$${cifras}`;
}

export function minimoMayorista(recompra: boolean): number {
  return recompra ? MINIMO_RECOMPRA : MINIMO_PRIMERA_COMPRA;
}
