"use client";

import { useEffect, useMemo } from "react";
import { buscar, formatoRef, type Indice, type Seccion } from "@/lib/buscar";
import { ESCENA, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { formatoCOP } from "@/lib/precios";
import { FotoProducto } from "./FotoProducto";

/*
 * Las sugerencias del buscador de la cabecera (R9.6): la búsqueda, los atajos y la lista. Es su
 * propio pedazo de JavaScript y el campo (Buscador.tsx) lo pide al primer foco, al escribir o al
 * pasar el puntero, como el cajón: así no pesa en la primera carga de cada página (PLAN-R9 §5).
 */

type Opcion =
  | { tipo: "seccion"; s: Seccion; href: string }
  | { tipo: "producto"; p: Tarjeta; href: string }
  | { tipo: "todos"; n: number; href: string }
  | { tipo: "atajo"; texto: string; cuenta: number; href: string };

/** Los atajos del buscador vacío (R9.5), en dos grupos: categorías y marcas. */
interface GrupoAtajos {
  titulo: string;
  opciones: Extract<Opcion, { tipo: "atajo" }>[];
}

/** Lo que el campo necesita saber de la lista para las flechas y Enter. */
export interface Reporte {
  /** El destino de cada opción, en el orden de las flechas. */
  hrefs: string[];
  /** La ficha a la que va Enter cuando la consulta es una referencia exacta. */
  exacta: string | null;
}

export interface PropsSugerencias {
  id: string;
  idLista: string;
  indice: Indice;
  consulta: string;
  activo: number;
  setActivo: (i: number) => void;
  ir: (href: string) => void;
  reportar: (r: Reporte) => void;
}

export function SugerenciasBuscador({ id, idLista, indice, consulta, activo, setActivo, ir, reportar }: PropsSugerencias) {
  const listo = consulta.length >= 2 || !!formatoRef(consulta);
  const resultado = useMemo(() => (listo ? buscar(indice, consulta) : null), [indice, listo, consulta]);
  const hrefTodos = `/buscar?q=${encodeURIComponent(consulta)}`;

  // Vacío (o con una sola letra): atajos a las categorías y a las marcas del catálogo. Las marcas
  // llegan contadas en el índice (lib/indice.ts).
  const grupos = useMemo((): GrupoAtajos[] => {
    if (listo) return [];
    return [
      {
        titulo: "Categorías",
        opciones: indice.secciones
          .filter(({ seccion: c }) => !c.subcategoria)
          .map(({ seccion: c }) => ({ tipo: "atajo", texto: c.nombre, cuenta: c.productos, href: c.ruta })),
      },
      {
        titulo: "Marcas",
        opciones: indice.marcas.map((m) => ({
          tipo: "atajo",
          texto: m.nombre,
          cuenta: m.productos,
          href: `/buscar?q=${encodeURIComponent(m.nombre)}`,
        })),
      },
    ];
  }, [indice, listo]);

  const opciones = useMemo((): Opcion[] => {
    if (grupos.length) return grupos.flatMap((g) => g.opciones);
    if (!resultado) return [];
    if (resultado.exacta) return [{ tipo: "producto", p: resultado.exacta, href: rutaProducto(resultado.exacta.slug) }];
    const ops: Opcion[] = [
      ...resultado.secciones.slice(0, 3).map((s): Opcion => ({ tipo: "seccion", s, href: s.ruta })),
      ...resultado.productos.slice(0, 6).map((p): Opcion => ({ tipo: "producto", p, href: rutaProducto(p.slug) })),
    ];
    if (resultado.productos.length) ops.push({ tipo: "todos", n: resultado.productos.length, href: hrefTodos });
    return ops;
  }, [grupos, resultado, hrefTodos]);

  const exacta = resultado?.exacta ? rutaProducto(resultado.exacta.slug) : null;
  useEffect(() => {
    reportar({ hrefs: opciones.map((o) => o.href), exacta });
  }, [opciones, exacta, reportar]);

  return (
    <>
      {listo && opciones.length === 0 && (
        <p className="px-4 py-4 text-base">
          No encontramos «{consulta}». Prueba con otra palabra o con la referencia del catálogo.
        </p>
      )}
      {/* El scroll va en la lista misma (el desplegable del combobox), no en su envoltura. */}
      <ul
        id={idLista}
        role="listbox"
        aria-label="Sugerencias"
        className={opciones.length ? "max-h-[min(70vh,36rem)] overflow-y-auto overscroll-contain py-2" : "hidden"}
      >
        {grupos.map((g, k) => {
          const desde = k ? grupos[0].opciones.length : 0;
          return (
            <li key={g.titulo} role="group" aria-labelledby={`${id}-grupo-${k}`} className="px-4 py-2">
              <span id={`${id}-grupo-${k}`} className="block pb-2 text-sm text-tinta-suave">
                {g.titulo}
              </span>
              <ul role="none" className="flex flex-wrap gap-2">
                {g.opciones.map((o, j) => {
                  const i = desde + j;
                  return (
                    <li
                      key={o.href}
                      id={`${id}-op-${i}`}
                      role="option"
                      aria-selected={i === activo}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => ir(o.href)}
                      onMouseEnter={() => setActivo(i)}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 px-3 text-base transition-colors ${i === activo ? "bg-rosa" : "bg-fondo-hondo"}`}
                    >
                      <span className="font-semibold">{o.texto}</span>
                      <span className="cifras text-sm text-tinta-suave">{o.cuenta}</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
        {!grupos.length &&
          opciones.map((o, i) => (
            <li
              key={o.href}
              id={`${id}-op-${i}`}
              role="option"
              aria-selected={i === activo}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => ir(o.href)}
              onMouseEnter={() => setActivo(i)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2 ${i === activo ? "bg-fondo-hondo" : ""}`}
            >
              {o.tipo === "seccion" && (
                <span className="flex min-h-10 flex-1 items-baseline justify-between gap-3">
                  <span className="font-semibold">{o.s.nombre}</span>
                  <span className="cifras text-sm text-tinta-suave">
                    {o.s.subcategoria ? `${o.s.nombreCategoria} · ` : ""}
                    {o.s.productos}
                  </span>
                </span>
              )}
              {o.tipo === "producto" && (
                <>
                  {/* La foto de vitrina (R9.5): el recorte en la escena, como en la rejilla. */}
                  <span className={`relative aspect-[4/5] w-14 shrink-0 ${ESCENA}`}>
                    <FotoProducto foto={o.p.foto} alt="" sizes="56px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base">{o.p.nombre}</span>
                    <span className="cifras block text-sm text-tinta-suave">{o.p.ref}</span>
                  </span>
                  <span className="cifras shrink-0 text-right text-base font-semibold">
                    <span className="solo-detal">{formatoCOP(o.p.detal)}</span>
                    <span className="solo-mayor">
                      {formatoCOP(o.p.mayor)}
                      <span className="block text-sm font-normal text-tinta-suave">por mayor</span>
                    </span>
                  </span>
                </>
              )}
              {o.tipo === "todos" && (
                <span className="cifras min-h-10 py-2 font-semibold underline">
                  Ver {o.n === 1 ? "el resultado" : `los ${o.n} resultados`}
                </span>
              )}
            </li>
          ))}
      </ul>
    </>
  );
}
