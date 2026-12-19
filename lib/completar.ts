/**
 * «Complétalo con» (PLAN-R9 §3): la regla que eligen la ficha (en el servidor, con el catálogo) y el
 * cajón al agregar (en el navegador, con el índice). Una sola regla, así las dos dicen lo mismo:
 *
 * 1. hasta dos de la misma marca en otras secciones (lo que acompaña), por precio cercano;
 * 2. luego de la misma sección, de otras marcas, por precio cercano;
 * 3. luego de la misma marca y sección, y el resto de la marca.
 *
 * Siempre con foto. Quitar lo que ya está en la bolsa y reordenar al por mayor le toca a quien
 * muestra la lista (components/Completalo.tsx). Código puro: sin catálogo ni navegador.
 */
import type { Tarjeta } from "./tarjeta.ts";

type Candidato = Pick<Tarjeta, "ref" | "marca" | "categoria" | "subcategoria" | "detal" | "foto">;

export function paraCompletar<T extends Candidato>(p: Candidato, todos: Iterable<T>, n: number): T[] {
  const conFoto = [...todos].filter((x) => x.ref !== p.ref && x.foto !== null);
  const cerca = (a: T, b: T) => Math.abs(a.detal - p.detal) - Math.abs(b.detal - p.detal);
  const deMarca = p.marca ? conFoto.filter((x) => x.marca === p.marca && x.subcategoria !== p.subcategoria).sort(cerca) : [];
  const deSeccion = conFoto
    .filter((x) => x.categoria === p.categoria && x.subcategoria === p.subcategoria && x.marca !== p.marca)
    .sort(cerca);
  const mismas = p.marca ? conFoto.filter((x) => x.marca === p.marca && x.subcategoria === p.subcategoria).sort(cerca) : [];
  const salida: T[] = [];
  // Hasta dos de la marca y el resto de la sección, así no son tres del mismo frasco.
  for (const x of [...deMarca.slice(0, 2), ...deSeccion, ...mismas, ...deMarca.slice(2)]) {
    if (salida.length >= n) break;
    if (!salida.includes(x)) salida.push(x);
  }
  return salida;
}

/**
 * Lo que se muestra de los candidatos: sin lo que ya estaba en la bolsa y, al por mayor, por precio
 * por mayor cercano al del producto (PLAN-R9 §3). Tres como máximo.
 */
export function elegirSugerencias<T extends Pick<Tarjeta, "ref" | "mayor">>(
  candidatos: T[],
  enBolsa: ReadonlySet<string>,
  mayorDelProducto: number,
  alPorMayor: boolean,
  n = 3,
): T[] {
  let lista = candidatos.filter((t) => !enBolsa.has(t.ref));
  if (alPorMayor) lista = [...lista].sort((a, b) => Math.abs(a.mayor - mayorDelProducto) - Math.abs(b.mayor - mayorDelProducto));
  return lista.slice(0, n);
}
