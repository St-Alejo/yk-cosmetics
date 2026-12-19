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
  /**
   * La primera foto es la recreación de estudio (R8) y la segunda, la foto real del catálogo:
   * la baldosa ofrece «Ver foto real» para compararlas (R9.3, PLAN-R9 §2.1).
   */
  estudio?: boolean;
  /** Segunda foto, que se ve con «Ver foto real» (o «Ver otra foto») sobre la baldosa. */
  foto2?: { base: string; nivel: 1 | 2 };
}

/** Una foto de la galería de la ficha y del visor (la recreación de estudio va primero). */
export interface FotoGaleria {
  base: string;
  nivel: 1 | 2;
  estudio?: boolean;
}

export function aTarjeta(p: Producto): Tarjeta {
  const [foto, segunda] = p.fotos.filter((f) => f.base);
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
    ...(foto?.estudio && segunda?.base ? { estudio: true } : {}),
    ...(segunda?.base ? { foto2: { base: segunda.base, nivel: segunda.nivel ?? 2 } } : {}),
  };
}

/** Cuánto baja una oferta, en por ciento del precio al detal de antes («Oferta −31 %»). */
export function porcentajeOferta(t: Pick<Tarjeta, "detal" | "antes">): number | null {
  if (!t.antes || t.antes.detal <= t.detal) return null;
  return Math.round(((t.antes.detal - t.detal) / t.antes.detal) * 100);
}

/**
 * Cuánto menos cuesta por mayor que al detal, en por ciento del precio al detal
 * («Por mayor $2.300 (−34 %)», PLAN-R9 §3). Sale de los dos precios del catálogo.
 */
export function ahorroMayor(t: Pick<Tarjeta, "detal" | "mayor">): number {
  if (t.detal <= 0 || t.mayor >= t.detal) return 0;
  return Math.round(((t.detal - t.mayor) / t.detal) * 100);
}

/** En maquillaje las variantes son tonos; en brochas, accesorios o cuidado, opciones. */
const CON_TONOS = new Set(["labios", "sombras", "rostro", "ojos"]);

export function etiquetaTonos(t: Pick<Tarjeta, "tonos" | "categoria">): string | null {
  if (t.tonos < 2) return null;
  return `${t.tonos} ${CON_TONOS.has(t.categoria) ? "tonos" : "opciones"}`;
}

export function rutaProducto(slug: string): string {
  return `/producto/${slug}`;
}

/**
 * La vitrina (R9, PLAN-R9 §2.1): todos los productos están fotografiados en el mismo estudio,
 * sobre un único tono de escena. Las fotos recortadas (nivel 1, scripts/vitrina.py) traen su
 * sombra de contacto y el lienzo transparente, así que el tono lo pone la baldosa; las fotos
 * reales a sangre (nivel 2) la cubren entera y solo lo dejan ver mientras cargan.
 */
export const ESCENA = "bg-escena";

/**
 * Los campos rosa de la familia del logo (R8-B, research/colorimetria.md). Desde R9 ya no van
 * detrás de los productos: quedan para campos editoriales, como el de la portada, que cambia
 * con el producto que muestra.
 */
export const BALDOSAS = ["bg-rosa-claro", "bg-rosa", "bg-hueso"] as const;

/** Desfase por serie, para que dos categorías vecinas no empiecen en el mismo tono. */
const DESFASE_SERIE: Record<string, number> = { S: 1, P: 2, L: 0, R: 1, C: 2, B: 1, A: 0, N: 0, T: 0 };

/** El campo rosa que le toca a una referencia (lo usa el campo de la portada). */
export function baldosa(ref: string): (typeof BALDOSAS)[number] {
  const numero = Number.parseInt(ref.slice(1), 10) || 0;
  const desfase = DESFASE_SERIE[ref[0]?.toUpperCase() ?? ""] ?? 0;
  return BALDOSAS[(numero + desfase) % BALDOSAS.length];
}

/** Las fotos tratadas salen en 400 y 800 px de ancho (scripts/tratar_fotos.py, scripts/vitrina.py). */
export type Formato = "webp" | "avif";

/**
 * Cada foto sale en WebP y en AVIF (scripts/vitrina.py, R9.1): el AVIF pesa un 26 % menos con la
 * misma fidelidad y va primero en el `<picture>` (components/Imagen.tsx); el WebP es el respaldo.
 */
export function srcFoto(base: string, ancho: 400 | 800 = 400, formato: Formato = "webp"): string {
  return `${base}-${ancho}.${formato}`;
}

export function srcSetFoto(base: string, formato: Formato = "webp"): string {
  return `${srcFoto(base, 400, formato)} 400w, ${srcFoto(base, 800, formato)} 800w`;
}

/** Nombre de la transición compartida entre la baldosa y la foto de la ficha (ViewTransition). */
export const nombreFoto = (ref: string) => `foto-${ref}`;
