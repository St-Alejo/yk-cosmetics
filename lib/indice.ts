/**
 * Arma los datos del buscador a partir del catálogo. Código puro: lo usan la ruta
 * /indice-busqueda.json (en el build) y las pruebas.
 */
import type { Categoria, Producto } from "./catalogo.ts";
import type { DatosIndice, Seccion } from "./buscar.ts";
import { aTarjeta } from "./tarjeta.ts";

export function rutaSeccion(categoria: string, subcategoria?: string | null): string {
  return subcategoria && subcategoria !== categoria ? `/${categoria}/${subcategoria}` : `/${categoria}`;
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
      ...(p.variantes?.length ? { variantes: p.variantes } : {}),
      ...(p.descripcion ? { descripcion: p.descripcion } : {}),
      ...(p.promo ? { promo: p.promo } : {}),
    })),
    secciones,
  };
}
