/**
 * Acceso al catálogo. Los datos salen de data/productos.json y data/categorias.json,
 * que genera scripts/enriquecer.py a partir del PDF (no se editan a mano: las
 * correcciones van en data/ajustes.json).
 *
 * Solo para componentes de servidor: el JSON completo no debe viajar al navegador.
 */
import productosJson from "@/data/productos.json";
import categoriasJson from "@/data/categorias.json";
import type { PromoCantidad } from "./pedido.ts";

export interface Foto {
  /** Nombre del archivo crudo sacado del PDF (research/fotos-pdf, no versionado). */
  origen: string;
  /** Ruta pública de la versión tratada, sin tamaño ni extensión: `/productos/p034-1`. */
  base?: string;
  ancho?: number;
  alto?: number;
  /** 1 = recortada sobre baldosa; 2 = foto real encuadrada. */
  nivel?: 1 | 2;
  /** Recreación de estudio de la foto real (scripts/fotos_estudio.py); va primero. */
  estudio?: boolean;
}

export interface Producto {
  ref: string;
  slug: string;
  nombre: string;
  nombreCatalogo: string;
  categoria: string;
  subcategoria: string;
  marca: string | null;
  precioMayor: number;
  precioDetal: number;
  pagina: number;
  esKit: boolean;
  descripcion: string;
  oferta?: { mayorAntes: number; detalAntes: number };
  variantes?: string[];
  incluye?: string[];
  promo?: PromoCantidad;
  fotos: Foto[];
}

export interface Subcategoria {
  slug: string;
  nombre: string;
  productos: number;
  /** Palabras con que la gente busca esta sección («rímel» → pestañinas). */
  sinonimos: string[];
}

export interface Categoria {
  slug: string;
  nombre: string;
  productos: number;
  subcategorias: Subcategoria[];
}

export const productos = productosJson as Producto[];
export const categorias = categoriasJson as Categoria[];

const porRef = new Map(productos.map((p) => [p.ref, p]));
const porSlug = new Map(productos.map((p) => [p.slug, p]));

export function productoPorRef(ref: string): Producto | undefined {
  return porRef.get(ref.trim().toUpperCase());
}

export function productoPorSlug(slug: string): Producto | undefined {
  return porSlug.get(slug);
}

export function categoriaPorSlug(slug: string): Categoria | undefined {
  return categorias.find((c) => c.slug === slug);
}

export function productosDe(categoria: string, subcategoria?: string): Producto[] {
  return productos.filter(
    (p) => p.categoria === categoria && (!subcategoria || p.subcategoria === subcategoria),
  );
}

/** Ofertas: las referencias T del catálogo, que llevan precio anterior. */
export function productosEnOferta(): Producto[] {
  return productos.filter((p) => p.oferta);
}

/** Precio al detal más bajo y más alto del catálogo, para los datos de la tienda. */
export function rangoDetal(): { min: number; max: number } {
  const precios = productos.map((p) => p.precioDetal);
  return { min: Math.min(...precios), max: Math.max(...precios) };
}
