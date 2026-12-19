"use client";

import { useId, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { buscar, formatoRef, type Seccion } from "@/lib/buscar";
import { useIndice } from "@/lib/indice-cliente";
import { ESCENA, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { formatoCOP } from "@/lib/precios";
import { FotoProducto } from "./FotoProducto";
import { Cerrar, Lupa } from "./Iconos";

const MARCADOR = "Busca labial, rímel o P034";

/** Versión sin JavaScript (y la del HTML estático): un formulario que va a /buscar. */
export function BuscadorEstatico() {
  return (
    <form action="/buscar" role="search" className="relative">
      <CajaBusqueda>
        <input
          type="search"
          name="q"
          aria-label="Buscar en el catálogo"
          placeholder={MARCADOR}
          className="h-12 w-full bg-transparent pr-4 pl-11 text-base outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
      </CajaBusqueda>
    </form>
  );
}

export function Buscador() {
  const parametros = useSearchParams();
  const ruta = usePathname();
  const q = ruta === "/buscar" ? (parametros.get("q") ?? "") : "";
  // La llave reinicia el campo cuando cambia la búsqueda de la URL.
  return <CampoBusqueda key={q} inicial={q} />;
}

function CajaBusqueda({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative bg-fondo-hondo transition-colors focus-within:bg-fondo focus-within:outline-3 focus-within:outline-beso hover:bg-rosa/60">
      <Lupa className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2" />
      {children}
    </div>
  );
}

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

function CampoBusqueda({ inicial }: { inicial: string }) {
  const router = useRouter();
  const id = useId();
  const [valor, setValor] = useState(inicial);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [pedir, setPedir] = useState(false);
  const { indice, fallo } = useIndice(pedir);

  const consulta = valor.trim();
  const listo = consulta.length >= 2 || !!formatoRef(consulta);
  const resultado = useMemo(() => (indice && listo ? buscar(indice, consulta) : null), [indice, listo, consulta]);
  const hrefTodos = `/buscar?q=${encodeURIComponent(consulta)}`;

  // Vacío (o con una sola letra): atajos a las categorías y a las marcas del catálogo. Las marcas
  // llegan contadas en el índice (lib/indice.ts).
  const grupos = useMemo((): GrupoAtajos[] => {
    if (!indice || listo) return [];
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

  const ir = (href: string) => {
    setAbierto(false);
    setActivo(-1);
    router.push(href);
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (activo >= 0 && opciones[activo]) return ir(opciones[activo].href);
    if (!consulta) return;
    if (resultado?.exacta) return ir(rutaProducto(resultado.exacta.slug));
    ir(hrefTodos);
  };

  // Con aria-activedescendant el foco se queda en el campo y el navegador no desplaza la lista:
  // la opción activa se trae a la vista a mano.
  const mover = (i: number) => {
    setActivo(i);
    document.getElementById(`${id}-op-${i}`)?.scrollIntoView({ block: "nearest" });
  };

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAbierto(true);
      mover(Math.min(activo + 1, opciones.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      mover(Math.max(activo - 1, -1));
    } else if (e.key === "Escape") {
      if (abierto) setAbierto(false);
      else setValor("");
      setActivo(-1);
    }
  };

  const mostrar = abierto;
  const idLista = `${id}-lista`;

  return (
    <form
      action="/buscar"
      role="search"
      onSubmit={enviar}
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAbierto(false);
      }}
    >
      <CajaBusqueda>
        <input
          type="search"
          name="q"
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
            setActivo(-1);
            setAbierto(true);
            setPedir(true);
          }}
          onFocus={() => {
            setPedir(true);
            setAbierto(true);
          }}
          onKeyDown={teclas}
          role="combobox"
          aria-label="Buscar en el catálogo"
          aria-expanded={mostrar}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={activo >= 0 ? `${id}-op-${activo}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={MARCADOR}
          className={`h-12 w-full bg-transparent pl-11 text-base outline-none [&::-webkit-search-cancel-button]:appearance-none ${valor ? "pr-12" : "pr-4"}`}
        />
        {valor && (
          <button
            type="button"
            aria-label="Borrar la búsqueda"
            onClick={(e) => {
              setValor("");
              setActivo(-1);
              (e.currentTarget.previousElementSibling as HTMLInputElement | null)?.focus();
            }}
            className="absolute top-0 right-0 grid size-12 place-items-center text-tinta-suave hover:text-tinta"
          >
            <Cerrar width={18} height={18} />
          </button>
        )}
      </CajaBusqueda>

      <div
        className={`absolute top-full right-0 left-0 z-40 mt-2 xl:left-auto xl:w-[28rem] bg-fondo shadow-[0_18px_50px_-12px_rgb(28_16_20/0.28)] ${mostrar ? "" : "hidden"}`} // taste-skill-ignore: desplegable que flota sobre la página
      >
        {mostrar && !indice && (
          <p className="px-4 py-4 text-base text-tinta-suave">
            {fallo ? "No pudimos cargar el catálogo. Presiona Enter para buscar." : "Cargando el catálogo…"}
          </p>
        )}
        {mostrar && indice && listo && opciones.length === 0 && (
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
          {!grupos.length && opciones.map((o, i) => (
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
      </div>
    </form>
  );
}
