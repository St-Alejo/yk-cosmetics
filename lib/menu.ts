/**
 * Datos del menú desplegable de la cabecera (R9, PLAN-R9 §3): cada categoría con sus secciones y
 * su conteo, y dos productos elegidos con foto de estudio. «Elegidos» es una selección de la
 * vitrina, no un dato de ventas: nunca se dice «lo más vendido». Solo servidor.
 */
import { categorias, productoPorRef, productosDe, type Producto } from "./catalogo";
import { REF_ZONA, REFS_DESTACADOS, REFS_ELEGIDOS } from "./portada";
import { aTarjeta, type Tarjeta } from "./tarjeta";

export interface EntradaMenu {
  slug: string;
  nombre: string;
  productos: number;
  /** Las secciones de la categoría (sin la que repite su nombre, como «Niñas» en Niñas). */
  secciones: { slug: string; nombre: string; productos: number }[];
  elegidos: Tarjeta[];
}

const conEstudio = (p: Producto | undefined): p is Producto => !!p?.fotos[0]?.estudio && !!p.fotos[0].base;

/** Los de la vitrina de la portada primero (la pieza de su zona, los elegidos, los destacados) y luego el catálogo. */
function elegidosDe(slug: string, n: number): Tarjeta[] {
  const candidatos = [REF_ZONA[slug], ...REFS_ELEGIDOS, ...REFS_DESTACADOS]
    .map((ref) => (ref ? productoPorRef(ref) : undefined))
    .filter((p) => p?.categoria === slug);
  const vistos = new Set<string>();
  const salida: Producto[] = [];
  for (const p of [...candidatos, ...productosDe(slug)]) {
    if (salida.length === n) break;
    if (!conEstudio(p) || vistos.has(p.ref)) continue;
    vistos.add(p.ref);
    salida.push(p);
  }
  return salida.map(aTarjeta);
}

export function menuCategorias(): EntradaMenu[] {
  return categorias.map((c) => ({
    slug: c.slug,
    nombre: c.nombre,
    productos: c.productos,
    secciones: c.subcategorias
      .filter((s) => s.slug !== c.slug)
      .map((s) => ({ slug: s.slug, nombre: s.nombre, productos: s.productos })),
    elegidos: elegidosDe(c.slug, 2),
  }));
}
