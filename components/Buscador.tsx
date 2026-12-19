"use client";

import { useCallback, useId, useRef, useState, type ComponentType } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useIndice } from "@/lib/indice-cliente";
import { Cerrar, Lupa } from "./Iconos";
import type { PropsSugerencias, Reporte } from "./SugerenciasBuscador";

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

/*
 * Las sugerencias (la búsqueda, los atajos y la lista) son su propio pedazo de JavaScript
 * (SugerenciasBuscador.tsx): se piden al pasar el puntero, al primer foco o al escribir, y no
 * pesan en la primera carga de cada página (R9.6, PLAN-R9 §5). Mientras llegan, el desplegable dice
 * «Cargando el catálogo…», como cuando falta el índice.
 */
let Sugerencias: ComponentType<PropsSugerencias> | null = null;
let pedido: Promise<void> | null = null;
function pedirSugerencias(): Promise<void> {
  pedido ??= import("./SugerenciasBuscador").then((m) => {
    Sugerencias = m.SugerenciasBuscador;
  });
  pedido.catch(() => {
    pedido = null;
  });
  return pedido;
}

function CampoBusqueda({ inicial }: { inicial: string }) {
  const router = useRouter();
  const id = useId();
  const [valor, setValor] = useState(inicial);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [pedir, setPedir] = useState(false);
  const [, setCargadas] = useState(false);
  const [falloSugerencias, setFalloSugerencias] = useState(false);
  const { indice, fallo } = useIndice(pedir);
  // Lo que la lista cuenta de sí misma (destinos y referencia exacta), para las flechas y Enter.
  const reporte = useRef<Reporte>({ hrefs: [], exacta: null });
  const reportar = useCallback((r: Reporte) => {
    reporte.current = r;
  }, []);

  const consulta = valor.trim();
  const hrefTodos = `/buscar?q=${encodeURIComponent(consulta)}`;

  const precargar = () => {
    if (Sugerencias) return;
    pedirSugerencias().then(
      () => setCargadas(true),
      () => setFalloSugerencias(true),
    );
  };
  const preparar = () => {
    precargar();
    setPedir(true);
  };

  const ir = (href: string) => {
    setAbierto(false);
    setActivo(-1);
    router.push(href);
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const { hrefs, exacta } = reporte.current;
    if (activo >= 0 && hrefs[activo]) return ir(hrefs[activo]);
    if (!consulta) return;
    if (exacta) return ir(exacta);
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
      mover(Math.min(activo + 1, reporte.current.hrefs.length - 1));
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
  const Lista = indice ? Sugerencias : null;

  return (
    <form
      action="/buscar"
      role="search"
      onSubmit={enviar}
      onPointerEnter={precargar}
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
            preparar();
          }}
          onFocus={() => {
            preparar();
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
        {Lista && indice ? (
          <Lista
            id={id}
            idLista={idLista}
            indice={indice}
            consulta={consulta}
            activo={activo}
            setActivo={setActivo}
            ir={ir}
            reportar={reportar}
          />
        ) : (
          <>
            {mostrar && (
              <p className="px-4 py-4 text-base text-tinta-suave">
                {fallo || falloSugerencias
                  ? "No pudimos cargar el catálogo. Presiona Enter para buscar."
                  : "Cargando el catálogo…"}
              </p>
            )}
            {/* La lista que nombra aria-controls existe desde el principio, vacía. */}
            <ul id={idLista} role="listbox" aria-label="Sugerencias" className="hidden" />
          </>
        )}
      </div>
    </form>
  );
}
