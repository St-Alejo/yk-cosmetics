"use client";

import { addTransitionType, startTransition, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ORDENES,
  SIN_FILTROS,
  aplicarFiltros,
  cuantosActivos,
  escribirFiltros,
  leerFiltros,
  opcionesFiltro,
  type Filtros,
  type OpcionesFiltro,
  type Orden,
} from "@/lib/filtros";
import { useModo } from "@/lib/modo";
import { enlaceWhatsApp } from "@/lib/contacto";
import type { Tarjeta } from "@/lib/tarjeta";
import { Rejilla, type Franja } from "./TarjetaProducto";
import { Abajo, Ajustes, Cerrar, Chulo } from "./Iconos";

/**
 * Catálogo de una sección con filtros en la URL. Lee `?marca=…&precio=…` (por eso va
 * dentro de <Suspense>); el HTML estático muestra <VistaCatalogo> sin filtros, que es
 * también lo que ve quien no tiene JavaScript.
 */
export function Catalogo({ items, franjas }: { items: Tarjeta[]; franjas?: Franja[] }) {
  const parametros = useSearchParams();
  const router = useRouter();
  const ruta = usePathname();
  const modo = useModo();
  const desdeUrl = useMemo(() => leerFiltros(parametros), [parametros]);
  // Lo que se acaba de marcar se ve al instante; la URL llega un momento después y, al
  // llegar, manda ella (el estado local queda atado a la URL de la que partió).
  const [marcado, setMarcado] = useState<{ base: Filtros; f: Filtros } | null>(null);
  // La rejilla sigue a lo marcado en una transición aparte («filtro»): el panel responde en
  // el acto y las baldosas se reacomodan con una view transition (TarjetaProducto.tsx).
  const [enRejilla, setEnRejilla] = useState<{ base: Filtros; f: Filtros } | null>(null);
  const filtros = marcado?.base === desdeUrl ? marcado.f : desdeUrl;
  const filtrosRejilla = enRejilla?.base === desdeUrl ? enRejilla.f : desdeUrl;
  const visibles = useMemo(() => aplicarFiltros(items, filtrosRejilla, modo), [items, filtrosRejilla, modo]);
  const opciones = useMemo(() => opcionesFiltro(items, filtros, modo), [items, filtros, modo]);

  // replace (no push): el botón «atrás» desde una ficha vuelve a la lista filtrada,
  // no a cada paso del filtro. scroll:false deja la página donde está.
  const cambiar = (f: Filtros) => {
    const nuevo = { base: desdeUrl, f };
    setMarcado(nuevo);
    // En escritorio la rejilla está a la vista mientras se filtra. Con el panel en diálogo
    // (celular) queda detrás, y con «reducir movimiento» no se anima: cambio directo.
    const conVista = !document.querySelector("dialog[open]") && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (conVista) {
      startTransition(() => {
        addTransitionType("filtro");
        setEnRejilla(nuevo);
      });
    } else {
      setEnRejilla(nuevo);
    }
    const qs = escribirFiltros(f);
    router.replace(qs ? `${ruta}?${qs}` : ruta, { scroll: false });
  };

  return (
    <VistaCatalogo items={items} franjas={franjas} visibles={visibles} filtros={filtros} opciones={opciones} cambiar={cambiar} />
  );
}

interface PropsVista {
  items: Tarjeta[];
  /** Franjas editoriales entre las baldosas (solo en la lista sin filtrar). */
  franjas?: Franja[];
  visibles?: Tarjeta[];
  filtros?: Filtros;
  opciones?: OpcionesFiltro;
  cambiar?: (f: Filtros) => void;
}

export function VistaCatalogo({ items, franjas, visibles = items, filtros = SIN_FILTROS, opciones, cambiar }: PropsVista) {
  const ops = opciones ?? opcionesFiltro(items, SIN_FILTROS, "detal");
  const panel = useRef<HTMLDialogElement>(null);
  const activos = cuantosActivos(filtros);
  const poner = (cambio: Partial<Filtros>) => cambiar?.({ ...filtros, ...cambio });
  const limpiar = () => cambiar?.({ ...SIN_FILTROS, orden: filtros.orden });
  const hayFiltros = ops.rangos.some((r) => r.n > 0) || ops.marcas.length > 1;
  // Sin `cambiar` es la vista estática (antes de hidratar): los controles esperan quietos.
  const quieto = !cambiar;

  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      {hayFiltros && (
        <aside aria-label="Filtros" className="hidden lg:block">
          <div className="sticky top-6">
            <PanelFiltros filtros={filtros} opciones={ops} poner={poner} total={items.length} quieto={quieto} />
          </div>
        </aside>
      )}

      <div className={hayFiltros ? "" : "lg:col-span-2"}>
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="cifras mr-auto text-base" aria-live="polite" data-cuenta>
            <strong className="font-semibold">{visibles.length}</strong>{" "}
            {visibles.length === 1 ? "producto" : "productos"}
            {activos > 0 && <span className="text-tinta-suave"> de {items.length}</span>}
          </p>
          {hayFiltros && (
            <button
              type="button"
              disabled={quieto}
              onClick={() => panel.current?.showModal()}
              className="flex min-h-11 items-center gap-2 bg-fondo-hondo px-4 text-base font-medium transition-colors hover:bg-rosa lg:hidden"
            >
              <Ajustes />
              Filtrar{activos > 0 && <span className="cifras">({activos})</span>}
            </button>
          )}
          <SelectorOrden orden={filtros.orden} poner={(orden) => poner({ orden })} quieto={quieto} />
        </div>

        {activos > 0 && <FiltrosActivos filtros={filtros} opciones={ops} poner={poner} limpiar={limpiar} />}

        {visibles.length > 0 ? (
          <Rejilla items={visibles} franjas={activos === 0 ? franjas : undefined} />
        ) : (
          <div className="bg-fondo-hondo px-6 py-12 sm:px-10">
            <p className="font-titular text-3xl font-semibold">Nada con esos filtros.</p>
            <p className="mt-3 max-w-[41.66em] text-base">
              Quita alguno para ver más productos, o escríbenos por WhatsApp con lo que buscas.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={limpiar}
                className="min-h-11 bg-tinta px-5 font-semibold text-fondo transition-colors hover:bg-beso"
              >
                Quitar filtros
              </button>
              <a
                href={enlaceWhatsApp("Hola YK, estoy buscando un producto que no encuentro en el catálogo.")}
                className="flex min-h-11 items-center px-5 font-semibold underline hover:text-beso"
              >
                Preguntar por WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>

      {hayFiltros && (
        <dialog
          ref={panel}
          aria-label="Filtrar productos"
          className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-fondo p-0 text-tinta shadow-[0_0_60px_rgb(28_16_20/0.25)] backdrop:bg-tinta/40" // taste-skill-ignore: panel de filtros en diálogo
          onClick={(e) => e.target === e.currentTarget && panel.current?.close()}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 py-4">
              <p className="font-titular text-2xl font-semibold">Filtrar</p>
              <button
                type="button"
                onClick={() => panel.current?.close()}
                className="grid size-11 place-items-center hover:bg-fondo-hondo"
                aria-label="Cerrar filtros"
              >
                <Cerrar />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-6">
              <PanelFiltros filtros={filtros} opciones={ops} poner={poner} total={items.length} quieto={quieto} amplio />
            </div>
            <div className="flex gap-3 bg-fondo-hondo px-5 py-4">
              {activos > 0 && (
                <button type="button" onClick={limpiar} className="min-h-12 px-4 font-semibold underline">
                  Quitar todo
                </button>
              )}
              <button
                type="button"
                onClick={() => panel.current?.close()}
                className="cifras min-h-12 flex-1 bg-tinta px-5 font-semibold text-fondo transition-colors hover:bg-beso"
              >
                Ver {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

function SelectorOrden({ orden, poner, quieto }: { orden: Orden; poner: (o: Orden) => void; quieto: boolean }) {
  return (
    <label className="flex items-center gap-2 text-base">
      <span className="text-tinta-suave">Ordenar</span>
      <span className="relative">
        <select
          value={orden}
          disabled={quieto}
          onChange={(e) => poner(e.target.value as Orden)}
          className="min-h-11 cursor-pointer appearance-none bg-fondo-hondo py-2 pr-10 pl-3 font-medium transition-colors hover:bg-rosa"
        >
          {ORDENES.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nombre}
            </option>
          ))}
        </select>
        <Abajo className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
      </span>
    </label>
  );
}

function FiltrosActivos({
  filtros,
  opciones,
  poner,
  limpiar,
}: {
  filtros: Filtros;
  opciones: OpcionesFiltro;
  poner: (c: Partial<Filtros>) => void;
  limpiar: () => void;
}) {
  const chips: { clave: string; texto: string; quitar: () => void }[] = [];
  for (const m of filtros.marcas) {
    const nombre = opciones.marcas.find((x) => x.slug === m)?.nombre ?? m;
    chips.push({ clave: `m-${m}`, texto: nombre, quitar: () => poner({ marcas: filtros.marcas.filter((x) => x !== m) }) });
  }
  if (filtros.precio) {
    const r = opciones.rangos.find((x) => x.id === filtros.precio);
    chips.push({ clave: "precio", texto: r?.nombre ?? "Precio", quitar: () => poner({ precio: null }) });
  }
  if (filtros.tonos) chips.push({ clave: "tonos", texto: "Con tonos", quitar: () => poner({ tonos: false }) });
  if (filtros.kit) chips.push({ clave: "kit", texto: "Kits y sets", quitar: () => poner({ kit: false }) });
  if (filtros.oferta) chips.push({ clave: "oferta", texto: "En oferta", quitar: () => poner({ oferta: false }) });

  return (
    <ul className="-mt-2 mb-6 flex flex-wrap items-center gap-2" aria-label="Filtros puestos">
      {chips.map((c) => (
        <li key={c.clave}>
          <button
            type="button"
            onClick={c.quitar}
            className="flex min-h-10 items-center gap-2 bg-tinta py-1.5 pr-2.5 pl-3.5 text-sm font-medium text-fondo transition-colors hover:bg-beso"
          >
            {c.texto}
            <Cerrar width={16} height={16} />
            <span className="sr-only">(quitar)</span>
          </button>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <button type="button" onClick={limpiar} className="min-h-10 px-2 text-sm font-medium underline hover:text-beso">
            Quitar todo
          </button>
        </li>
      )}
    </ul>
  );
}

function PanelFiltros({
  filtros,
  opciones,
  poner,
  total,
  quieto,
  amplio = false,
}: {
  filtros: Filtros;
  opciones: OpcionesFiltro;
  poner: (c: Partial<Filtros>) => void;
  total: number;
  quieto: boolean;
  /** En el panel del celular las filas son más altas para el pulgar. */
  amplio?: boolean;
}) {
  const [todasLasMarcas, setTodasLasMarcas] = useState(false);
  const fila = amplio ? "min-h-12" : "min-h-9";
  const marcasVisibles =
    todasLasMarcas || opciones.marcas.length <= 8
      ? opciones.marcas
      : opciones.marcas.filter((m, i) => i < 7 || filtros.marcas.includes(m.slug));
  const nombreGrupo = amplio ? "movil" : "lado";

  return (
    <div className="space-y-9">
      <Grupo titulo="Precio">
        <Opcion
          quieto={quieto}
          tipo="radio"
          nombre={`precio-${nombreGrupo}`}
          clase={fila}
          marcada={!filtros.precio}
          onChange={() => poner({ precio: null })}
          n={null}
        >
          Cualquier precio
        </Opcion>
        {opciones.rangos.map((r) => (
          <Opcion
            key={r.id}
            quieto={quieto}
            tipo="radio"
            nombre={`precio-${nombreGrupo}`}
            clase={fila}
            marcada={filtros.precio === r.id}
            onChange={() => poner({ precio: r.id })}
            n={r.n}
          >
            {r.nombre}
          </Opcion>
        ))}
      </Grupo>

      {opciones.marcas.length > 1 && (
        <Grupo titulo="Marca">
          {marcasVisibles.map((m) => (
            <Opcion
              key={m.slug}
              quieto={quieto}
              tipo="checkbox"
              clase={fila}
              marcada={filtros.marcas.includes(m.slug)}
              onChange={(si) =>
                poner({ marcas: si ? [...filtros.marcas, m.slug] : filtros.marcas.filter((x) => x !== m.slug) })
              }
              n={m.n}
            >
              {m.nombre}
            </Opcion>
          ))}
          {marcasVisibles.length < opciones.marcas.length && (
            <button
              type="button"
              disabled={quieto}
              onClick={() => setTodasLasMarcas(true)}
              className={`${fila} text-left text-base font-medium underline hover:text-beso`}
            >
              Ver las {opciones.marcas.length} marcas
            </button>
          )}
        </Grupo>
      )}

      {(opciones.tonos > 0 || opciones.kit > 0 || opciones.oferta > 0 || filtros.tonos || filtros.kit || filtros.oferta) && (
        <Grupo titulo="Más filtros">
          {(opciones.tonos > 0 || filtros.tonos) && (
            <Opcion quieto={quieto} tipo="checkbox" clase={fila} marcada={filtros.tonos} onChange={(si) => poner({ tonos: si })} n={opciones.tonos}>
              Con tonos o variantes
            </Opcion>
          )}
          {(opciones.kit > 0 || filtros.kit) && (
            <Opcion quieto={quieto} tipo="checkbox" clase={fila} marcada={filtros.kit} onChange={(si) => poner({ kit: si })} n={opciones.kit}>
              Kits y sets
            </Opcion>
          )}
          {(opciones.oferta > 0 || filtros.oferta) && (
            <Opcion quieto={quieto} tipo="checkbox" clase={fila} marcada={filtros.oferta} onChange={(si) => poner({ oferta: si })} n={opciones.oferta}>
              En oferta
            </Opcion>
          )}
        </Grupo>
      )}

      <p className="cifras text-sm text-tinta-suave">{total} productos en esta sección</p>
    </div>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-base font-semibold">{titulo}</legend>
      <div className="flex flex-col">{children}</div>
    </fieldset>
  );
}

function Opcion({
  tipo,
  nombre,
  marcada,
  onChange,
  n,
  clase,
  quieto,
  children,
}: {
  quieto: boolean;
  tipo: "radio" | "checkbox";
  nombre?: string;
  marcada: boolean;
  onChange: (marcada: boolean) => void;
  n: number | null;
  clase: string;
  children: ReactNode;
}) {
  const vacia = n === 0 && !marcada;
  return (
    <label
      className={`group flex items-center gap-3 text-base ${clase} ${vacia ? "cursor-default text-tinta-suave" : "cursor-pointer"}`}
    >
      <span className="relative grid size-5 shrink-0 place-items-center">
        <input
          type={tipo}
          name={nombre}
          checked={marcada}
          disabled={vacia || quieto}
          onChange={(e) => onChange(e.target.checked)}
          className={`peer size-5 cursor-pointer appearance-none bg-fondo-hondo transition-colors checked:bg-tinta group-hover:bg-rosa checked:group-hover:bg-beso disabled:cursor-default disabled:group-hover:bg-fondo-hondo ${tipo === "radio" ? "rounded-full checked:shadow-[inset_0_0_0_4px_var(--color-fondo-hondo)]" : ""}`} // taste-skill-ignore: punto del radio, campo de formulario
        />
        {tipo === "checkbox" && (
          <Chulo width={14} height={14} strokeWidth={3} className="pointer-events-none absolute hidden text-fondo peer-checked:block" />
        )}
      </span>
      <span className={marcada ? "font-semibold" : ""}>{children}</span>
      {n !== null && <span className="cifras ml-auto text-sm text-tinta-suave">{n}</span>}
    </label>
  );
}
