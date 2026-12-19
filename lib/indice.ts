/**
 * Arma los datos del buscador a partir del catálogo. Código puro: lo usan la ruta
 * /indice-busqueda.json (en el build) y las pruebas.
 */
import type { Categoria, Producto } from "./catalogo.ts";
import type { DatosIndice, Marca, Seccion } from "./buscar.ts";
import { aTarjeta } from "./tarjeta.ts";

export function rutaSeccion(categoria: string, subcategoria?: string | null): string {
  return subcategoria && subcategoria !== categoria ? `/${categoria}/${subcategoria}` : `/${categoria}`;
}

/**
 * Las marcas con más referencias del catálogo, de más a menos (y por nombre si empatan): lo que
 * el buscador vacío ofrece junto a las categorías (R9.5, PLAN-R9 §3). Nada inventado: solo
 * marcas que están en el catálogo, con su cuenta real.
 */
export function marcasPrincipales(productos: Producto[], n = 6): Marca[] {
  const cuenta = new Map<string, number>();
  for (const p of productos) if (p.marca) cuenta.set(p.marca, (cuenta.get(p.marca) ?? 0) + 1);
  return [...cuenta]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
    .slice(0, n)
    .map(([nombre, productos]) => ({ nombre, productos }));
}

export function construirDatosIndice(productos: Producto[], categorias: Categoria[]): DatosIndice {
  const secciones: Seccion[] = [];
  for (const c of categorias) {
    secciones.push({
      categoria: c.slug,
      subcategoria: null,
      nombre: c.nombre,
      nombreCategoria: c.nombre,
      ruta: rutaSeccion(c.slug),
      productos: c.productos,
      sinonimos: [],
    });
    for (const s of c.subcategorias) {
      // Niñas tiene una sola sección, igual a la categoría: no se repite.
      if (s.slug === c.slug) {
        secciones[secciones.length - 1].sinonimos = s.sinonimos;
        continue;
      }
      secciones.push({
        categoria: c.slug,
        subcategoria: s.slug,
        nombre: s.nombre,
        nombreCategoria: c.nombre,
        ruta: rutaSeccion(c.slug, s.slug),
        productos: s.productos,
        sinonimos: s.sinonimos,
      });
    }
  }
  return {
    productos: productos.map((p) => ({
      ...aTarjeta(p),
      ...(p.descripcion ? { descripcion: p.descripcion } : {}),
      ...(p.promo ? { promo: p.promo } : {}),
    })),
    secciones,
    marcas: marcasPrincipales(productos),
  };
}
