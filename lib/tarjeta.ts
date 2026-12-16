/**
 * La «tarjeta»: lo mínimo de un producto que viaja al navegador para pintar la rejilla,
 * filtrar y buscar. El registro completo (descripción, página del PDF, todas las fotos)
 * se queda en el servidor.
 *
 * Código puro: no importa el catálogo, solo sus tipos.
 */
import type { Producto } from "./catalogo.ts";

export interface Tarjeta {
  ref: string;
  slug: string;
  nombre: string;
  marca: string | null;
  categoria: string;
  subcategoria: string;
  mayor: number;
  detal: number;
  /** Precios anteriores de las referencias en oferta. */
  antes?: { mayor: number; detal: number };
  kit: boolean;
  /** Cantidad de tonos o variantes («#1 #2…», colores). */
  tonos: number;
  /** Los tonos mismos, para elegir uno al agregar desde la rejilla (solo si hay). */
  variantes?: string[];
  foto: { base: string; nivel: 1 | 2 } | null;
}

export function aTarjeta(p: Producto): Tarjeta {
  const foto = p.fotos.find((f) => f.base);
  return {
    ref: p.ref,
    slug: p.slug,
    nombre: p.nombre,
    marca: p.marca,
    categoria: p.categoria,
    subcategoria: p.subcategoria,
    mayor: p.precioMayor,
    detal: p.precioDetal,
    ...(p.oferta ? { antes: { mayor: p.oferta.mayorAntes, detal: p.oferta.detalAntes } } : {}),
    kit: p.esKit,
    tonos: p.variantes?.length ?? 0,
    ...(p.variantes?.length ? { variantes: p.variantes } : {}),
    foto: foto?.base ? { base: foto.base, nivel: foto.nivel ?? 2 } : null,
  };
}

export function rutaProducto(slug: string): string {
  return `/producto/${slug}`;
}

/**
 * Baldosas tornasol (PLAN §4): cada producto vive siempre sobre el mismo color, que sale
 * de su referencia. Como el catálogo va en orden de referencia, la rejilla rota sola.
 */
export const BALDOSAS = ["bg-rosa", "bg-lila", "bg-menta", "bg-cielo", "bg-crema"] as const;

const DESFASE_SERIE: Record<string, number> = { S: 1, P: 3, L: 0, R: 4, C: 2, B: 1, A: 4, N: 0, T: 0 };

export function baldosa(ref: string): (typeof BALDOSAS)[number] {
  const numero = Number.parseInt(ref.slice(1), 10) || 0;
  const desfase = DESFASE_SERIE[ref[0]?.toUpperCase() ?? ""] ?? 0;
  return BALDOSAS[(numero + desfase) % BALDOSAS.length];
}

/** Las fotos tratadas salen en 400 y 800 px de ancho (scripts/tratar_fotos.py). */
export function srcFoto(base: string, ancho: 400 | 800 = 400): string {
  return `${base}-${ancho}.webp`;
}

export function srcSetFoto(base: string): string {
  return `${srcFoto(base, 400)} 400w, ${srcFoto(base, 800)} 800w`;
}

/** Nombre de la transición compartida entre la baldosa y la foto de la ficha (ViewTransition). */
export const nombreFoto = (ref: string) => `foto-${ref}`;
