"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { brillar } from "@/lib/brillo";
import { useBolsa } from "@/lib/bolsa";
import type { Agregado, ProductoCajon } from "@/lib/cajon";
import { paraCompletar } from "@/lib/completar";
import { enlaceWhatsApp } from "@/lib/contacto";
import { productosParaPedido, useIndice } from "@/lib/indice-cliente";
import { mensajePedido } from "@/lib/mensaje-pedido";
import { prefiereQuieto } from "@/lib/movimiento";
import { resumirPedido } from "@/lib/pedido";
import { formatoCOP } from "@/lib/precios";
import { PROMO_INSTAGRAM } from "@/lib/promo";
import { ESCENA, rutaProducto } from "@/lib/tarjeta";
import { volarAlCajon } from "@/lib/vuelo";
import { Completalo } from "../Completalo";
import { FotoProducto } from "../FotoProducto";
import { Cerrar } from "../Iconos";
import { ProgresoMinimo } from "./BarraMinimo";

export interface PropsCajon {
  ancla: ProductoCajon;
  agregado: Agregado;
  /** Cuántas veces se agregó con el cajón ya abierto (para avisar a los lectores de pantalla). */
  despues: number;
  abierto: boolean;
  cerrar: () => void;
}

/**
 * Dónde queda la miniatura cuando el cajón termina de entrar: al tocar todavía viene deslizándose
 * (globals.css, [data-cajon]), así que se mide dentro del cajón y se ubica el cajón en su lugar
 * final: pegado a la derecha en escritorio y abajo en el celular.
 */
function destinoFinal(dialogo: HTMLElement, mini: HTMLElement): DOMRect {
  const d = dialogo.getBoundingClientRect();
  const m = mini.getBoundingClientRect();
  const raiz = document.documentElement;
  const lateral = window.matchMedia("(min-width: 48rem)").matches;
  const izquierda = lateral ? raiz.clientWidth - d.width : 0;
  const arriba = lateral ? 0 : raiz.clientHeight - d.height;
  return new DOMRect(
    izquierda + (m.left - d.left),
    arriba + (m.top - d.top),
    m.width,
    m.height,
  );
}

/**
 * El cajón al agregar (R9.4, PLAN-R9 §3 y §4): en escritorio, un panel que entra por la derecha;
 * en el celular, una hoja que sube. Muestra lo agregado, el total con la barra hacia el precio por
 * mayor, «Pedir por WhatsApp» con el mismo mensaje de la bolsa, «Ver la bolsa» y «Complétalo con».
 *
 * Es un diálogo modal (role="dialog", aria-modal) hecho con un popover en la capa superior y no con
 * <dialog>.showModal(): volver inerte el resto de la página obliga al navegador a recalcular el
 * estilo de todo el documento dentro del toque, y abrir el cajón tiene que responder en ≤ 120 ms
 * con la CPU 4× más lenta (PLAN-R9 §5). Lo que el modal nativo daba se hace aquí: el foco entra en
 * «Cerrar», queda dentro con Tab y Mayús+Tab y vuelve a donde estaba al cerrar; Esc, el velo,
 * «Cerrar» y «Seguir comprando» lo cierran; el velo tapa la página y la página no se desplaza.
 * Lee el título y lo agregado al abrir (aria-labelledby y aria-describedby). Los precios y las sugerencias salen del índice del catálogo; mientras llega,
 * su lugar queda guardado con el mismo alto, para que nada salte.
 */
export function CajonPanel({
  ancla,
  agregado,
  despues,
  abierto,
  cerrar,
}: PropsCajon) {
  const velo = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDivElement>(null);
  const botonCerrar = useRef<HTMLButtonElement>(null);
  /** A dónde vuelve el foco al cerrar (lo de antes de abrir, o lo que pidió quien agregó). */
  const previo = useRef<(() => HTMLElement | null) | null>(null);
  const mini = useRef<HTMLSpanElement>(null);
  const idTitulo = useId();
  const idLinea = useId();
  const bolsa = useBolsa();
  const { indice } = useIndice(true);
  const p = agregado.producto;

  // La barra del mínimo se llena desde donde estaba antes de agregar (sin movimiento: ya llena).
  const [desdeAntes, setDesdeAntes] = useState(() => !prefiereQuieto());

  const r = useMemo(
    () =>
      bolsa && indice
        ? resumirPedido(bolsa.lineas, productosParaPedido(indice), {
            recompra: bolsa.recompra,
            ...(PROMO_INSTAGRAM.activa
              ? { minimo: PROMO_INSTAGRAM.minimo }
              : {}),
          })
        : null,
    [bolsa, indice],
  );
  const estaAbierto = (d: HTMLElement) => d.matches(":popover-open");
  const sugeridas = useMemo(
    () => (indice ? paraCompletar(ancla, indice.porRef.values(), 9) : null),
    [indice, ancla],
  );

  useEffect(() => {
    const v = velo.current;
    if (!v) return;
    if (abierto && !estaAbierto(v)) {
      const activo =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const volver = agregado.volver;
      previo.current = () => volver?.() ?? activo;
      v.showPopover();
      document.documentElement.classList.add("cajon-abierto");
      botonCerrar.current?.focus({ preventScroll: true });
    } else if (!abierto && estaAbierto(v)) v.hidePopover();
    // Con cada producto que llega cambia «volver», pero solo se lee al abrir.
  }, [abierto, agregado.volver]);

  // Al cerrarse por cualquier camino: la página vuelve a desplazarse y el foco a donde estaba.
  useEffect(() => {
    const v = velo.current;
    if (!v) return;
    const alCambiar = (e: Event) => {
      if ((e as ToggleEvent).newState !== "closed") return;
      document.documentElement.classList.remove("cajon-abierto");
      const p = previo.current?.();
      previo.current = null;
      if (p?.isConnected) p.focus({ preventScroll: true });
      cerrar();
    };
    v.addEventListener("toggle", alCambiar);
    return () => {
      v.removeEventListener("toggle", alCambiar);
      document.documentElement.classList.remove("cajon-abierto");
    };
  }, [cerrar]);

  // Al abrir y con cada producto que se agrega desde dentro: la foto vuela hasta la miniatura y,
  // al posarse, la luz la cruza una vez. El vuelo sale en el cuadro siguiente al que muestra el
  // cajón: medir dónde cae la miniatura antes de pintar obligaría a armar la página dos veces
  // dentro del toque (INP de abrir ≤ 120 ms, PLAN-R9 §5); un cuadro después no se nota, porque el
  // cajón todavía viene entrando.
  useEffect(() => {
    const v = velo.current;
    const d = dialogo.current;
    const m = mini.current;
    if (!v || !d || !estaAbierto(v) || !m) return;
    const desde = agregado.desde;
    let cuadro = 0;
    if (desde)
      cuadro = requestAnimationFrame(() => {
        cuadro = requestAnimationFrame(() => {
          if (estaAbierto(v))
            volarAlCajon(desde.foto, desde.inicio, destinoFinal(d, m));
        });
      });
    const luz =
      agregado.producto.foto?.nivel === 1
        ? window.setTimeout(
            () =>
              brillar(
                m.querySelector<HTMLElement>("[data-brillo]"),
                m.querySelector("img"),
              ),
            desde ? 660 : 420,
          )
        : 0;
    return () => {
      cancelAnimationFrame(cuadro);
      clearTimeout(luz);
    };
  }, [agregado]);

  const listo = r !== null;
  useEffect(() => {
    if (!listo || !desdeAntes) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setDesdeAntes(false));
    });
    return () => cancelAnimationFrame(id);
  }, [listo, desdeAntes]);

  const lineas =
    bolsa?.lineas.filter(
      (l) =>
        l.ref === p.ref &&
        (agregado.variante ? l.variante === agregado.variante : true),
    ) ?? [];
  const cantidad = Math.max(
    1,
    lineas.reduce((t, l) => t + l.cantidad, 0),
  );
  const resumenLinea = r?.lineas.filter(
    (l) =>
      l.ref === p.ref &&
      (agregado.variante ? l.variante === agregado.variante : true),
  );
  const precioLinea = resumenLinea?.length
    ? resumenLinea.reduce(
        (t, l) => t + (r?.alcanzaMayor ? l.subtotalMayor : l.subtotalDetal),
        0,
      )
    : cantidad * p.detal;
  const progresoAntes = r
    ? Math.max(
        0,
        Math.min(
          1,
          (r.subtotalMayor - p.mayor * (agregado.cantidad ?? 1)) / r.minimo,
        ),
      )
    : 0;
  const mensaje =
    r && bolsa
      ? mensajePedido(r, {
          entrega: bolsa.entrega,
          ciudad: bolsa.ciudad,
          recompra: bolsa.recompra,
        })
      : null;
  const cerrarYa = () => {
    const v = velo.current;
    if (v && estaAbierto(v)) v.hidePopover();
  };

  // Esc cierra; Tab y Mayús+Tab dan la vuelta dentro del cajón.
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cerrarYa();
      return;
    }
    if (e.key !== "Tab") return;
    const enfocables = [
      ...e.currentTarget.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => el.checkVisibility());
    if (!enfocables.length) return;
    const primero = enfocables[0];
    const ultimo = enfocables[enfocables.length - 1];
    const activo = document.activeElement;
    if (e.shiftKey && (activo === primero || activo === e.currentTarget)) {
      e.preventDefault();
      ultimo.focus();
    } else if (
      !e.shiftKey &&
      (activo === ultimo || activo === e.currentTarget)
    ) {
      e.preventDefault();
      primero.focus();
    }
  };

  return (
    <div
      ref={velo}
      popover="manual"
      data-cajon
      data-lenis-prevent
      onClick={(e) => {
        // El velo (fuera de la hoja) y cualquier enlace de dentro lo cierran.
        const blanco = e.target as Element;
        if (blanco === e.currentTarget || blanco.closest("a[href]")) cerrarYa();
      }}
    >
      <div
        ref={dialogo}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={idLinea}
        tabIndex={-1}
        onKeyDown={teclas}
        className="cajon-hoja focus:outline-none"
      >
        <div className="flex min-h-full flex-col gap-4 p-5 md:gap-7 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2
              id={idTitulo}
              className="text-[clamp(1.75rem,5vw,2.125rem)] leading-tight"
            >
              Agregado a tu bolsa
            </h2>
            <button
              ref={botonCerrar}
              type="button"
              onClick={cerrarYa}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 bg-escena px-4 text-[0.9375rem] font-semibold transition-colors hover:bg-rosa"
            >
              <Cerrar aria-hidden className="size-4" />
              Cerrar
            </button>
          </div>

          <div
            id={idLinea}
            className="cifras grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4 md:grid-cols-[6rem_minmax(0,1fr)_auto]"
          >
            <span
              ref={mini}
              className={`relative block aspect-[4/5] overflow-hidden ${ESCENA}`}
            >
              <FotoProducto foto={p.foto} alt="" sizes="96px" prioridad />
              <span aria-hidden data-brillo className="brillo" />
            </span>
            <div className="min-w-0">
              <p className="leading-snug font-medium">
                <Link
                  href={rutaProducto(p.slug)}
                  className="hover:text-beso hover:underline"
                >
                  {p.nombre}
                </Link>
              </p>
              <p className="mt-1 text-[0.9375rem] text-tinta-suave">
                Ref. {p.ref}
                {agregado.variante && ` · ${agregado.variante}`} · {cantidad}{" "}
                {cantidad === 1 ? "unidad" : "unidades"}
              </p>
            </div>
            <p className="text-lg font-semibold">{formatoCOP(precioLinea)}</p>
          </div>

          <div className="cifras bg-escena p-4 md:p-5">
            <p className="flex items-baseline justify-between gap-4 text-[0.9375rem]">
              <span>
                Tu bolsa: {r?.unidades ?? cantidad}{" "}
                {(r?.unidades ?? cantidad) === 1 ? "unidad" : "unidades"}
              </span>
              {/* Lo que la bolsa cuesta hoy: al detal hasta llegar al mínimo, que se cuenta a precio
                  por mayor (por eso la frase de abajo dice cuánto se lleva contado así). */}
              <span>
                <span className="text-lg font-semibold">
                  {r ? (
                    <span key={r.total} className="cifra-nueva">
                      {formatoCOP(r.total)}
                    </span>
                  ) : (
                    "…"
                  )}
                </span>
                {r && (
                  <span className="ml-1.5 text-sm text-tinta-suave">
                    {r.alcanzaMayor ? "por mayor" : "al detal"}
                  </span>
                )}
              </span>
            </p>
            {r ? (
              <ProgresoMinimo
                resumen={{
                  ...r,
                  progreso: desdeAntes ? progresoAntes : r.progreso,
                }}
                className="mt-3 h-2 bg-rosa"
                avance="bg-beso"
              />
            ) : (
              <div aria-hidden className="mt-3 h-2 bg-rosa" />
            )}
            <p className="mt-3 min-h-[2lh] text-[0.9375rem] text-tinta-suave">
              {!r ? (
                "Sumando con los precios del catálogo…"
              ) : r.alcanzaMayor ? (
                <>
                  Ya tienes precio por mayor
                  {r.ahorro > 0 && (
                    <>
                      : ahorras{" "}
                      <strong className="font-semibold text-tinta">
                        {formatoCOP(r.ahorro)}
                      </strong>{" "}
                      frente al detal
                    </>
                  )}
                  .
                </>
              ) : (
                <>
                  Por mayor llevas {formatoCOP(r.subtotalMayor)} de{" "}
                  {formatoCOP(r.minimo)}: te faltan{" "}
                  <strong className="font-semibold text-tinta">
                    {formatoCOP(r.falta)}
                  </strong>{" "}
                  para pagar todo a ese precio.
                </>
              )}
            </p>
          </div>

          <div className="grid gap-2.5">
            <a
              href={mensaje ? enlaceWhatsApp(mensaje) : "/pedido"}
              className="flex min-h-14 items-center justify-center bg-beso px-6 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo"
            >
              Pedir por WhatsApp
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/pedido"
                className="flex min-h-12 items-center justify-center bg-escena px-4 font-semibold transition-colors hover:bg-rosa"
              >
                Ver la bolsa
              </Link>
              <button
                type="button"
                onClick={cerrarYa}
                className="min-h-12 px-1 text-[0.9375rem] font-semibold underline underline-offset-4 transition-colors hover:text-beso sm:px-4 sm:text-base"
              >
                Seguir comprando
              </button>
            </div>
          </div>

          {sugeridas ? (
            <Completalo
              candidatos={sugeridas}
              mayor={ancla.mayor}
              sizes="(min-width: 48rem) 136px, 28vw"
            />
          ) : (
            // El lugar de las sugerencias mientras llega el índice: mismo alto, sin texto.
            <div aria-hidden>
              <div className="h-8 w-48 bg-escena" />
              <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
                <span className="aspect-[4/5] bg-escena" />
                <span className="aspect-[4/5] bg-escena" />
                <span className="aspect-[4/5] bg-escena" />
              </div>
            </div>
          )}

          {/* Lo que se agrega con el cajón abierto (desde «Complétalo con») también se anuncia. */}
          <p aria-live="polite" className="sr-only">
            {despues > 0 && r
              ? `Agregado a tu bolsa: ${p.nombre}. Tu bolsa: ${r.unidades} unidades.`
              : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
