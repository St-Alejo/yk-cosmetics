"use client";

import {
  addTransitionType,
  startTransition,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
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
  type Vista,
} from "@/lib/filtros";
import { useRefsEnBolsa } from "@/lib/bolsa";
import { useModo, type Modo } from "@/lib/modo";
import { enlaceWhatsApp } from "@/lib/contacto";
import type { Tarjeta } from "@/lib/tarjeta";
import { useScrollAlVolver } from "@/lib/volver";
import { Lista } from "./FilaLista";
import { Rejilla, type Franja } from "./TarjetaProducto";
import { Abajo, Ajustes, Cerrar, Chulo, Cuadricula, Filas } from "./Iconos";

/** Baldosas por tanda: llena filas enteras con 2, 3 y 4 columnas. */
export const TANDA = 24;

/*
 * Cuántas baldosas se ven, por sección y filtros. Vive fuera de React (y en sessionStorage) para
 * que al volver de una ficha la sección ya tenga su alto completo en el primer cuadro y el
 * navegador pueda devolver la página a donde estaba.
 */
const tandas = new Map<string, number>();
const avisos = new Set<() => void>();
const suscribir = (aviso: () => void) => {
  avisos.add(aviso);
  return () => {
    avisos.delete(aviso);
  };
};
function leerTanda(clave: string): number {
  let n = tandas.get(clave);
  if (n === undefined) {
    try {
      n = Number(sessionStorage.getItem(`yk-tanda:${clave}`)) || TANDA;
    } catch {
      n = TANDA;
    }
    tandas.set(clave, n);
  }
  return n;
}
function useTanda(clave: string): [number, (n: number) => void] {
  const n = useSyncExternalStore(suscribir, () => leerTanda(clave), () => TANDA);
  const poner = (m: number) => {
    tandas.set(clave, m);
    try {
      sessionStorage.setItem(`yk-tanda:${clave}`, String(m));
    } catch {
      // Sin sessionStorage la tanda dura lo que la pestaña.
    }
    avisos.forEach((a) => a());
  };
  return [n, poner];
}

/**
 * Catálogo de una sección con filtros en la URL. Lee `?marca=…&precio=…` (por eso va
 * dentro de <Suspense>); el HTML estático muestra <VistaCatalogo> sin filtros, que es
 * también lo que ve quien no tiene JavaScript.
 */
export function Catalogo({ items, franjas }: { items: Tarjeta[]; franjas?: Franja[] }) {
  useScrollAlVolver();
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
  // Las referencias en la bolsa como texto: cambiar una cantidad no toca el catálogo, y la
  // rejilla solo depende de la bolsa con «Ya en mi bolsa» marcado (INP de «Agregar»).
  const refsEnBolsa = useRefsEnBolsa() ?? "";
  const enBolsa = useMemo(() => new Set(refsEnBolsa ? refsEnBolsa.split(" ") : []), [refsEnBolsa]);
  const bolsaRejilla = filtrosRejilla.bolsa ? enBolsa : null;
  const visibles = useMemo(
    () => aplicarFiltros(items, filtrosRejilla, modo, bolsaRejilla ?? undefined),
    [items, filtrosRejilla, modo, bolsaRejilla],
  );
  const opciones = useMemo(() => opcionesFiltro(items, filtros, modo, enBolsa), [items, filtros, modo, enBolsa]);

  // replace (no push): el botón «atrás» desde una ficha vuelve a la lista filtrada,
  // no a cada paso del filtro. scroll:false deja la página donde está.
  const cambiar = (f: Filtros) => {
    const nuevo = { base: desdeUrl, f };
    setMarcado(nuevo);
    // En escritorio la rejilla está a la vista mientras se filtra. Con el panel en diálogo
    // (celular) queda detrás, y con «reducir movimiento» no se anima: cambio directo.
    // Pasar de cuadrícula a lista cambia todo de forma: sin reacomodo.
    const conVista =
      f.vista === filtrosRejilla.vista &&
      !document.querySelector("dialog[open]") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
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

  // Cada combinación de filtros empieza en 24; la que se deja al abrir una ficha se recuerda.
  const [mostrar, ponerMostrar] = useTanda(`${ruta}?${escribirFiltros({ ...filtrosRejilla, vista: "rejilla" })}`);
  // Tras «Ver 24 más», el foco pasa a la primera baldosa nueva (sin mover la página).
  const enfocarDesde = useRef<number | null>(null);
  useEffect(() => {
    const i = enfocarDesde.current;
    if (i === null) return;
    enfocarDesde.current = null;
    document.querySelector<HTMLElement>(`main li[data-i="${i}"] a`)?.focus({ preventScroll: true });
  }, [mostrar]);
  const verMas = () => {
    enfocarDesde.current = mostrar;
    ponerMostrar(mostrar + TANDA);
  };

  return (
    <VistaCatalogo
      items={items}
      franjas={franjas}
      visibles={visibles}
      filtros={filtros}
      opciones={opciones}
      modo={modo}
      cambiar={cambiar}
      mostrar={mostrar}
      verMas={verMas}
    />
  );
}

interface PropsVista {
  items: Tarjeta[];
  /** Franjas editoriales entre las baldosas (solo en la lista sin filtrar). */
  franjas?: Franja[];
  visibles?: Tarjeta[];
  filtros?: Filtros;
  opciones?: OpcionesFiltro;
  modo?: Modo;
  cambiar?: (f: Filtros) => void;
  /** Baldosas a la vista (carga por tandas) y cómo pedir la siguiente. */
  mostrar?: number;
  verMas?: () => void;
}

export function VistaCatalogo({
  items,
  franjas,
  visibles = items,
  filtros = SIN_FILTROS,
  opciones,
  modo = "detal",
  cambiar,
  mostrar = TANDA,
  verMas,
}: PropsVista) {
  const ops = opciones ?? opcionesFiltro(items, SIN_FILTROS, "detal");
  const panel = useRef<HTMLDialogElement>(null);
  const activos = cuantosActivos(filtros);
  const poner = (cambio: Partial<Filtros>) => cambiar?.({ ...filtros, ...cambio });
  const limpiar = () => cambiar?.({ ...SIN_FILTROS, orden: filtros.orden, vista: filtros.vista });
  const hayFiltros = ops.rangos.some((r) => r.n > 0) || ops.marcas.length > 1;
  // Sin `cambiar` es la vista estática (antes de hidratar): los controles esperan quietos.
  const quieto = !cambiar;
  // La rejilla es lo más caro de pintar: se rehace solo si cambian sus baldosas, sus franjas o
  // la tanda, no cuando cambia un contador del panel (las cifras de «Ya en mi bolsa»).
  const franjasRejilla = activos === 0 ? franjas : undefined;
  const rejilla = useMemo(
    () => <Rejilla items={visibles} franjas={franjasRejilla} mostrar={mostrar} />,
    [visibles, franjasRejilla, mostrar],
  );

  const rango = ops.rangos.find((r) => r.id === filtros.precio);
  const masMarcados = Number(filtros.tonos) + Number(filtros.kit) + Number(filtros.oferta) + Number(filtros.bolsa);

  return (
    <div>
      {/*
        En escritorio los filtros van en una barra que se queda arriba al bajar, cada grupo en su
        desplegable (los mismos grupos del panel del celular). En el celular, el botón «Filtrar»
        abre el panel en un diálogo.
      */}
      <div className="z-30 mb-6 flex flex-wrap items-center gap-x-4 gap-y-3 bg-fondo lg:sticky lg:top-[var(--alto-fijo)] lg:flex-nowrap lg:py-3">
        {hayFiltros && (
          <div role="group" aria-label="Filtros" className="hidden gap-2 lg:flex">
            <Desplegable etiqueta={rango?.nombre ?? "Precio"} marcados={rango ? 1 : 0} quieto={quieto} cerrarAlElegir contar={false}>
              <GrupoPrecio filtros={filtros} opciones={ops} poner={poner} quieto={quieto} fila="min-h-10" nombre="precio-barra" />
            </Desplegable>
            {ops.marcas.length > 1 && (
              <Desplegable etiqueta="Marca" marcados={filtros.marcas.length} quieto={quieto}>
                <GrupoMarca filtros={filtros} opciones={ops} poner={poner} quieto={quieto} fila="min-h-10" todas />
              </Desplegable>
            )}
            {hayMas(filtros, ops) && (
              <Desplegable etiqueta="Más filtros" marcados={masMarcados} quieto={quieto}>
                <GrupoMas filtros={filtros} opciones={ops} poner={poner} quieto={quieto} fila="min-h-10" />
              </Desplegable>
            )}
          </div>
        )}
        <p className="cifras mr-auto text-base" aria-live="polite" data-cuenta>
          <strong className="font-semibold">{visibles.length}</strong> {visibles.length === 1 ? "producto" : "productos"}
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
        <SelectorOrden orden={filtros.orden} modo={modo} poner={(orden) => poner({ orden })} quieto={quieto} />
        <SelectorVista vista={filtros.vista} poner={(vista) => poner({ vista })} quieto={quieto} />
      </div>

      <div>
        {activos > 0 && <FiltrosActivos filtros={filtros} opciones={ops} poner={poner} limpiar={limpiar} />}

        {visibles.length > 0 && filtros.vista === "lista" ? (
          <Lista items={visibles} />
        ) : visibles.length > 0 ? (
          <>
            {rejilla}
            <VerMas vistos={Math.min(mostrar, visibles.length)} total={visibles.length} verMas={verMas} />
          </>
        ) : (
          <div className="bg-fondo-hondo px-6 py-12 sm:px-10">
            <p className="font-titular text-3xl">Nada con esos filtros.</p>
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
          className="panel-filtros m-0 mt-auto max-h-[88svh] w-full max-w-none bg-fondo p-0 text-tinta shadow-[0_0_60px_rgb(28_16_20/0.25)] backdrop:bg-tinta/40 sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-none sm:max-w-md" // taste-skill-ignore: panel de filtros en diálogo (hoja que sube en el celular)
          onClick={(e) => e.target === e.currentTarget && panel.current?.close()}
        >
          <div className="flex h-full max-h-[88svh] flex-col sm:max-h-none">
            <div className="flex items-center justify-between px-5 py-4">
              <p className="font-titular text-2xl">Filtrar</p>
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
              <PanelFiltros filtros={filtros} opciones={ops} poner={poner} total={items.length} quieto={quieto} />
            </div>
            <div className="flex gap-3 bg-fondo-hondo px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {activos > 0 && (
                <button type="button" onClick={limpiar} className="min-h-12 px-4 font-semibold underline">
                  Quitar todo
                </button>
              )}
              <button
                type="button"
                onClick={() => panel.current?.close()}
                className="cifras min-h-12 flex-1 bg-beso px-5 font-semibold text-white transition-colors hover:bg-beso-hondo"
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

function SelectorOrden({
  orden,
  modo,
  poner,
  quieto,
}: {
  orden: Orden;
  modo: Modo;
  poner: (o: Orden) => void;
  quieto: boolean;
}) {
  // «Más ganancia» es para quien revende; si llegó en la URL se deja a la vista igual.
  const ordenes = ORDENES.filter((o) => !o.soloMayor || modo === "mayor" || o.id === orden);
  return (
    <label className="flex items-center gap-2 text-base">
      {/* En el celular el menú ya dice «Orden del catálogo»: la palabra queda para el lector. */}
      <span className="text-tinta-suave max-sm:sr-only">Ordenar</span>
      <span className="relative">
        <select
          value={orden}
          disabled={quieto}
          onChange={(e) => poner(e.target.value as Orden)}
          className="min-h-11 cursor-pointer appearance-none bg-fondo-hondo py-2 pr-10 pl-3 font-medium transition-colors hover:bg-rosa"
        >
          {ordenes.map((o) => (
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

/** «Cuadrícula» o «Lista» (?vista=lista); en el celular solo los íconos, con su nombre para el lector. */
function SelectorVista({ vista, poner, quieto }: { vista: Vista; poner: (v: Vista) => void; quieto: boolean }) {
  const opciones = [
    { id: "rejilla", nombre: "Cuadrícula", Icono: Cuadricula },
    { id: "lista", nombre: "Lista", Icono: Filas },
  ] as const;
  return (
    <div role="group" aria-label="Ver como" className="flex">
      {opciones.map(({ id, nombre, Icono }) => (
        <button
          key={id}
          type="button"
          aria-pressed={vista === id}
          disabled={quieto}
          onClick={() => vista !== id && poner(id)}
          className={`flex min-h-11 min-w-11 items-center justify-center gap-2 px-3 text-base font-medium transition-colors ${vista === id ? "bg-tinta text-fondo" : "bg-fondo-hondo hover:bg-rosa"}`}
        >
          <Icono />
          <span className="sr-only xl:not-sr-only">{nombre}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Pie de la rejilla mientras quedan baldosas por ver: cuántas van, una barra de avance y el
 * botón por la tanda siguiente. Sin JavaScript no aparece (se ven todas).
 */
function VerMas({ vistos, total, verMas }: { vistos: number; total: number; verMas?: () => void }) {
  const faltan = total - vistos;
  if (faltan <= 0) return null;
  return (
    <div className="ver-mas mx-auto mt-14 flex max-w-sm flex-col items-center gap-4 text-center">
      <p className="cifras text-base">
        Viendo {vistos} de {total} productos
      </p>
      <div aria-hidden className="h-1.5 w-full bg-fondo-hondo">
        <div className="h-full bg-tinta" style={{ width: `${(vistos / total) * 100}%` }} />
      </div>
      <button
        type="button"
        disabled={!verMas}
        onClick={verMas}
        className="cifras min-h-12 bg-tinta px-6 text-base font-semibold text-fondo transition-colors hover:bg-beso"
      >
        {faltan > TANDA ? `Ver ${TANDA} más (${faltan} restantes)` : `Ver ${faltan === 1 ? "el último" : `los ${faltan} restantes`}`}
      </button>
    </div>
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
  if (filtros.bolsa) chips.push({ clave: "bolsa", texto: "Ya en mi bolsa", quitar: () => poner({ bolsa: false }) });

  return (
    <ul className="-mt-2 mb-6 flex flex-wrap items-center gap-2" aria-label="Filtros puestos">
      {chips.map((c) => (
        <li key={c.clave}>
          <button
            type="button"
            onClick={c.quitar}
            className="flex min-h-11 items-center gap-2 bg-tinta py-1.5 pr-2.5 pl-3.5 text-sm font-medium text-fondo transition-colors hover:bg-beso"
          >
            {c.texto}
            <Cerrar width={16} height={16} />
            <span className="sr-only">(quitar)</span>
          </button>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <button type="button" onClick={limpiar} className="min-h-11 px-2 text-sm font-medium underline hover:text-beso">
            Quitar todo
          </button>
        </li>
      )}
    </ul>
  );
}

interface PropsGrupo {
  filtros: Filtros;
  opciones: OpcionesFiltro;
  poner: (c: Partial<Filtros>) => void;
  quieto: boolean;
  /** Alto de cada fila: más alto en el panel del celular, para el pulgar. */
  fila: string;
}

/** El panel completo, en el diálogo del celular. */
function PanelFiltros({
  filtros,
  opciones,
  poner,
  total,
  quieto,
}: {
  filtros: Filtros;
  opciones: OpcionesFiltro;
  poner: (c: Partial<Filtros>) => void;
  total: number;
  quieto: boolean;
}) {
  const g = { filtros, opciones, poner, quieto, fila: "min-h-12" };
  return (
    <div className="space-y-9">
      <GrupoPrecio {...g} nombre="precio-panel" />
      {opciones.marcas.length > 1 && <GrupoMarca {...g} />}
      {hayMas(filtros, opciones) && <GrupoMas {...g} />}
      <p className="cifras text-sm text-tinta-suave">{total} productos en esta sección</p>
    </div>
  );
}

function GrupoPrecio({ filtros, opciones, poner, quieto, fila, nombre }: PropsGrupo & { nombre: string }) {
  return (
    <Grupo titulo="Precio">
      <Opcion
        quieto={quieto}
        tipo="radio"
        nombre={nombre}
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
          nombre={nombre}
          clase={fila}
          marcada={filtros.precio === r.id}
          onChange={() => poner({ precio: r.id })}
          n={r.n}
        >
          {r.nombre}
        </Opcion>
      ))}
    </Grupo>
  );
}

/** Marcas de la más a la menos frecuente; en el panel, las primeras siete y «Ver todas». */
function GrupoMarca({ filtros, opciones, poner, quieto, fila, todas = false }: PropsGrupo & { todas?: boolean }) {
  const [todasLasMarcas, setTodasLasMarcas] = useState(todas);
  const marcasVisibles =
    todasLasMarcas || opciones.marcas.length <= 8
      ? opciones.marcas
      : opciones.marcas.filter((m, i) => i < 7 || filtros.marcas.includes(m.slug));
  return (
    <Grupo titulo="Marca">
      {marcasVisibles.map((m) => (
        <Opcion
          key={m.slug}
          quieto={quieto}
          tipo="checkbox"
          clase={fila}
          marcada={filtros.marcas.includes(m.slug)}
          onChange={(si) => poner({ marcas: si ? [...filtros.marcas, m.slug] : filtros.marcas.filter((x) => x !== m.slug) })}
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
  );
}

const hayMas = (f: Filtros, o: OpcionesFiltro) =>
  o.tonos > 0 || o.kit > 0 || o.oferta > 0 || o.bolsa > 0 || f.tonos || f.kit || f.oferta || f.bolsa;

function GrupoMas({ filtros, opciones, poner, quieto, fila }: PropsGrupo) {
  return (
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
      {(opciones.bolsa > 0 || filtros.bolsa) && (
        <Opcion quieto={quieto} tipo="checkbox" clase={fila} marcada={filtros.bolsa} onChange={(si) => poner({ bolsa: si })} n={opciones.bolsa}>
          Ya en mi bolsa
        </Opcion>
      )}
    </Grupo>
  );
}

/**
 * Botón de la barra de filtros con su desplegable (popover del navegador: se cierra con Esc o
 * tocando fuera y va por encima de todo). Se abre pegado debajo del botón y lo sigue si la
 * página se mueve. Con `cerrarAlElegir` (el precio, que es una sola opción) se cierra al elegir.
 */
function Desplegable({
  etiqueta,
  marcados,
  quieto,
  cerrarAlElegir = false,
  contar = true,
  children,
}: {
  etiqueta: string;
  marcados: number;
  /** El precio no lleva «(1)»: su botón ya dice el rango elegido. */
  contar?: boolean;
  quieto: boolean;
  cerrarAlElegir?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const boton = useRef<HTMLButtonElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = caja.current;
    if (!c) return;
    const colocar = () => {
      const b = boton.current?.getBoundingClientRect();
      if (!b) return;
      const ancho = c.offsetWidth || 320;
      c.style.top = `${Math.round(b.bottom + 8)}px`;
      c.style.left = `${Math.round(Math.max(16, Math.min(b.left, innerWidth - ancho - 16)))}px`;
    };
    const alCambiar = (e: Event) => {
      if ((e as ToggleEvent).newState === "open") {
        colocar();
        addEventListener("scroll", colocar, { passive: true });
        addEventListener("resize", colocar);
      } else {
        removeEventListener("scroll", colocar);
        removeEventListener("resize", colocar);
      }
    };
    // Antes de abrir para que no aparezca en otro lado; al abrir, otra vez con su ancho real.
    c.addEventListener("beforetoggle", alCambiar);
    c.addEventListener("toggle", colocar);
    return () => {
      c.removeEventListener("beforetoggle", alCambiar);
      c.removeEventListener("toggle", colocar);
      removeEventListener("scroll", colocar);
      removeEventListener("resize", colocar);
    };
  }, []);
  return (
    <>
      <button
        ref={boton}
        type="button"
        popoverTarget={id}
        disabled={quieto}
        className={`flex min-h-11 items-center gap-2 px-4 text-base font-medium transition-colors ${marcados > 0 ? "bg-tinta text-fondo hover:bg-beso" : "bg-fondo-hondo hover:bg-rosa"}`}
      >
        {etiqueta}
        {contar && marcados > 0 && <span className="cifras">({marcados})</span>}
        <Abajo />
      </button>
      <div
        ref={caja}
        id={id}
        popover="auto"
        onChange={cerrarAlElegir ? () => caja.current?.hidePopover() : undefined}
        className="fixed inset-auto m-0 max-h-[min(70vh,34rem)] w-80 overflow-y-auto bg-fondo p-5 text-tinta shadow-[0_16px_48px_rgb(28_16_20/0.18)]" // taste-skill-ignore: desplegable que flota sobre la rejilla
      >
        {children}
      </div>
    </>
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
