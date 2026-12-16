"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { buscar, formatoRef, prepararIndice, type DatosIndice, type Indice, type Seccion } from "@/lib/buscar";
import { baldosa, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { formatoCOP } from "@/lib/precios";
import { FotoProducto } from "./FotoProducto";
import { Cerrar, Lupa } from "./Iconos";

/* El índice (≈30 KB comprimido) se pide la primera vez que alguien usa el buscador. */
let promesa: Promise<Indice> | null = null;

function cargarIndice(): Promise<Indice> {
  promesa ??= fetch("/indice-busqueda.json")
    .then((r) => {
      if (!r.ok) throw new Error(`Índice: ${r.status}`);
      return r.json() as Promise<DatosIndice>;
    })
    .then(prepararIndice);
  promesa.catch(() => {
    promesa = null;
  });
  return promesa;
}

export function useIndice(pedir: boolean) {
  const [indice, setIndice] = useState<Indice | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    if (!pedir || indice) return;
    let vivo = true;
    cargarIndice().then(
      (ix) => vivo && setIndice(ix),
      () => vivo && setFallo(true),
    );
    return () => {
      vivo = false;
    };
  }, [pedir, indice]);
  return { indice, fallo };
}

const MARCADOR = "Busca labial, rímel o una referencia (P034)";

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
  | { tipo: "todos"; n: number; href: string };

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

  const opciones = useMemo((): Opcion[] => {
    if (!resultado) return [];
    if (resultado.exacta) return [{ tipo: "producto", p: resultado.exacta, href: rutaProducto(resultado.exacta.slug) }];
    const ops: Opcion[] = [
      ...resultado.secciones.slice(0, 3).map((s): Opcion => ({ tipo: "seccion", s, href: s.ruta })),
      ...resultado.productos.slice(0, 6).map((p): Opcion => ({ tipo: "producto", p, href: rutaProducto(p.slug) })),
    ];
    if (resultado.productos.length) ops.push({ tipo: "todos", n: resultado.productos.length, href: hrefTodos });
    return ops;
  }, [resultado, hrefTodos]);

  const ir = (href: string) => {
    setAbierto(false);
    setActivo(-1);
    router.push(href);
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consulta) return;
    if (activo >= 0 && opciones[activo]) return ir(opciones[activo].href);
    if (resultado?.exacta) return ir(rutaProducto(resultado.exacta.slug));
    ir(hrefTodos);
  };

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAbierto(true);
      setActivo((i) => Math.min(i + 1, opciones.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      if (abierto) setAbierto(false);
      else setValor("");
      setActivo(-1);
    }
  };

  const mostrar = abierto && listo;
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
          className="h-12 w-full bg-transparent pr-12 pl-11 text-base outline-none [&::-webkit-search-cancel-button]:appearance-none"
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
        className={`absolute top-full right-0 left-0 z-40 mt-2 max-h-[min(70vh,36rem)] overflow-y-auto bg-fondo shadow-[0_18px_50px_-12px_rgb(28_16_20/0.28)] ${mostrar ? "" : "hidden"}`} // taste-skill-ignore: desplegable que flota sobre la página
      >
        {mostrar && !indice && (
          <p className="px-4 py-4 text-base text-tinta-suave">
            {fallo ? "No pudimos cargar el catálogo. Presiona Enter para buscar." : "Cargando el catálogo…"}
          </p>
        )}
        {mostrar && indice && opciones.length === 0 && (
          <p className="px-4 py-4 text-base">
            No encontramos «{consulta}». Prueba con otra palabra o con la referencia del catálogo.
          </p>
        )}
        <ul id={idLista} role="listbox" aria-label="Sugerencias" className={opciones.length ? "py-2" : "hidden"}>
          {opciones.map((o, i) => (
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
                  <span className={`relative aspect-[4/5] w-11 shrink-0 ${baldosa(o.p.ref)}`}>
                    <FotoProducto foto={o.p.foto} alt="" sizes="44px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base">{o.p.nombre}</span>
                    <span className="cifras block text-sm text-tinta-suave">
                      {o.p.ref} ·{" "}
                      <span className="solo-detal">{formatoCOP(o.p.detal)}</span>
                      <span className="solo-mayor">{formatoCOP(o.p.mayor)} por mayor</span>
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
