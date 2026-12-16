/**
 * Promoción de Instagram (decisión 7 del PLAN): YK a veces publica «toda la tienda al por
 * mayor con compra mínima de $30.000». En el sitio es un aviso configurable que viene
 * apagado; mientras lo esté, rigen los mínimos de $150.000 (primera compra) y $120.000.
 * Para encenderla basta con `activa: true`: el aviso aparece y la bolsa usa su mínimo.
 */
import { minimoMayorista } from "./precios.ts";

export interface Promo {
  activa: boolean;
  minimo: number;
  texto: string;
}

export const PROMO_INSTAGRAM: Promo = {
  activa: false,
  minimo: 30_000,
  texto: "Promoción de Instagram: toda la tienda al por mayor con compra mínima de $30.000.",
};

export function minimoVigente(recompra: boolean, promo: Promo = PROMO_INSTAGRAM): number {
  return promo.activa ? promo.minimo : minimoMayorista(recompra);
}
