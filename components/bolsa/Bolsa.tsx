"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import type { Indice, ProductoBuscable } from "@/lib/buscar";
import {
  fijarCantidad,
  fijarCiudad,
  fijarEntrega,
  fijarRecompra,
  useBolsa,
  vaciarBolsa,
  type EstadoBolsa,
} from "@/lib/bolsa";
import { enlaceWhatsApp } from "@/lib/contacto";
import { ENTREGAS, opcionEntrega } from "@/lib/envio";
import { productosParaPedido, useIndice } from "@/lib/indice-cliente";
import { mensajePedido } from "@/lib/mensaje-pedido";
import { resumirPedido, type LineaResumen } from "@/lib/pedido";
import { MINIMO_RECOMPRA, formatoCOP, precioDetalDesdeMayor } from "@/lib/precios";
import { PROMO_INSTAGRAM } from "@/lib/promo";
import { ESCENA, rutaProducto } from "@/lib/tarjeta";
import { useVistos } from "@/lib/vistos";
import { FotoProducto } from "../FotoProducto";
import { BarraMinimo } from "./BarraMinimo";
import { Cantidad } from "./Cantidad";
import { Rueda } from "@/components/Rueda";

/**
 * La bolsa (/pedido): la cosa viva del sitio. Lee lo guardado en el navegador, toma nombres
 * y precios del catálogo, aplica la regla del mínimo y arma el mensaje de WhatsApp con lo
 * mismo que se ve en pantalla.
 */
export function Bolsa() {
  const bolsa = useBolsa();
  const hayLineas = !!bolsa && bolsa.lineas.length > 0;
  const { indice, fallo } = useIndice(hayLineas);

  if (bolsa === null) return <p className="mt-8 text-lg text-tinta-suave">Abriendo tu bolsa…</p>;
  if (!hayLineas) return <BolsaVacia />;
  if (!indice) {
    return fallo ? (
      <p className="mt-8 max-w-[41.66em] text-lg">
        No pudimos cargar los precios del catálogo. Revisa tu conexión y vuelve a abrir la página, o{" "}
        <a href={enlaceWhatsApp()} className="font-semibold underline underline-offset-4 hover:text-beso">
          escríbenos tu pedido por WhatsApp
        </a>
        .
      </p>
    ) : (
      <p className="mt-8 text-lg text-tinta-suave">Cargando los precios del catálogo…</p>
    );
  }
  return <BolsaLlena bolsa={bolsa} indice={indice} />;
}

function BolsaLlena({ bolsa, indice }: { bolsa: EstadoBolsa; indice: Indice }) {
  const id = useId();
  const r = resumirPedido(bolsa.lineas, productosParaPedido(indice), {
    recompra: bolsa.recompra,
    ...(PROMO_INSTAGRAM.activa ? { minimo: PROMO_INSTAGRAM.minimo } : {}),
  });
  const porMayor = r.alcanzaMayor;
  const entrega = opcionEntrega(bolsa.entrega);
  const total = entrega.costo === null ? null : r.total + entrega.costo;
  const mensaje = mensajePedido(r, { entrega: bolsa.entrega, ciudad: bolsa.ciudad, recompra: bolsa.recompra });
  const enviar = useRef<HTMLAnchorElement>(null);

  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-12 lg:grid-cols-12">
      {/* La barra hacia el precio por mayor va arriba, a todo el ancho (PLAN-R9 §6): en el celular
          ya no queda debajo de todas las líneas. */}
      <section aria-label="Precio por mayor" data-minimo className="bg-fondo-hondo p-5 sm:p-6 lg:col-span-12">
        <BarraMinimo resumen={r} recompra={bolsa.recompra} />
      </section>

      <section aria-labelledby={`${id}-lineas`} className="lg:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id={`${id}-lineas`} className="text-[clamp(1.5rem,3vw,2rem)]">
            {r.unidades} {r.unidades === 1 ? "unidad" : "unidades"} en {r.lineas.length}{" "}
            {r.lineas.length === 1 ? "referencia" : "referencias"}
          </h2>
          <VaciarBolsa />
        </div>

        {r.desconocidas.length > 0 && (
          <div className="mt-6 bg-rosa p-5 text-base">
            <p>
              {r.desconocidas.length === 1 ? "Esta referencia ya no está" : "Estas referencias ya no están"} en el
              catálogo: <strong className="cifras font-semibold">{r.desconocidas.join(", ")}</strong>. No entran en
              el total.
            </p>
            <button
              type="button"
              onClick={() => r.desconocidas.forEach((ref) => fijarCantidad(ref, undefined, 0))}
              className="mt-3 min-h-11 bg-fondo px-4 font-semibold transition-colors hover:bg-tinta hover:text-fondo"
            >
              Quitarlas de la bolsa
            </button>
          </div>
        )}

        <ul className="mt-6 grid gap-2">
          {r.lineas.map((l) => (
            <LineaBolsa
              key={`${l.ref}|${l.variante ?? ""}`}
              linea={l}
              producto={indice.porRef.get(l.ref)!}
              porMayor={porMayor}
            />
          ))}
        </ul>

        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base">
          <Link href="/mayoristas/pedido-rapido" className="font-semibold underline underline-offset-4 hover:text-beso">
            Agregar varias referencias a la vez
          </Link>
          <Link href="/#zonas" className="font-semibold underline underline-offset-4 hover:text-beso">
            Seguir comprando
          </Link>
        </p>
      </section>

      <section aria-labelledby={`${id}-resumen`} className="lg:col-span-5">
        <div className="bg-fondo-hondo p-5 sm:p-6 lg:sticky lg:top-[calc(var(--alto-fijo)+1.5rem)]">
          <h2 id={`${id}-resumen`} className="text-[clamp(1.5rem,3vw,2rem)]">
            Resumen
          </h2>

          {/* La recompra cambia el mínimo de la barra de arriba; se elige aquí, con la entrega. */}
          {!PROMO_INSTAGRAM.activa && (
            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-base">
              <input
                type="checkbox"
                checked={bolsa.recompra}
                onChange={(e) => fijarRecompra(e.target.checked)}
                className="size-5 accent-beso"
              />
              Ya les he comprado antes (mínimo {formatoCOP(MINIMO_RECOMPRA)})
            </label>
          )}

          <fieldset className="mt-5">
            <legend className="text-lg font-semibold">Entrega</legend>
            <div className="mt-2 grid gap-1">
              {ENTREGAS.map((e) => (
                <label
                  key={e.id}
                  className={`flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2 text-base transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-beso ${bolsa.entrega === e.id ? "bg-fondo" : "hover:bg-fondo/60"}`}
                >
                  <input
                    type="radio"
                    name={`${id}-entrega`}
                    value={e.id}
                    checked={bolsa.entrega === e.id}
                    onChange={() => fijarEntrega(e.id)}
                    className="size-5 shrink-0 accent-beso"
                  />
                  <span className="flex-1">{e.nombre}</span>
                  <span className="cifras shrink-0 font-semibold">
                    {e.costo === null ? "Se cotiza" : e.costo === 0 ? "Sin costo" : formatoCOP(e.costo)}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-[0.9375rem] text-tinta-suave">{entrega.detalle}</p>
          </fieldset>

          {bolsa.entrega === "nacional" && (
            <label className="mt-4 block text-base">
              <span className="font-semibold">Ciudad de destino</span>
              <input
                type="text"
                value={bolsa.ciudad}
                onChange={(e) => fijarCiudad(e.target.value)}
                autoComplete="address-level2"
                placeholder="Ipiales, Cali, Bogotá…"
                className="mt-2 block min-h-12 w-full bg-fondo px-4 text-base focus:outline-3 focus:outline-beso"
              />
            </label>
          )}

          <dl className="cifras mt-6 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-base">
            <dt>Subtotal, {porMayor ? "precio por mayor" : "precio al detal"}</dt>
            <dd className="text-right font-semibold">{formatoCOP(r.total)}</dd>
            <dt>Entrega</dt>
            <dd className="text-right font-semibold">
              {entrega.costo === null ? "Se cotiza" : entrega.costo === 0 ? "Sin costo" : formatoCOP(entrega.costo)}
            </dd>
            <dt className="pt-2 text-xl font-semibold">Total</dt>
            <dd className="pt-2 text-right text-xl font-semibold">
              {/* La cifra nueva sube cada vez que el total cambia (globals.css, .cifra-nueva). */}
              <span key={total ?? r.total} className="cifra-nueva">
                {total === null ? `${formatoCOP(r.total)} + envío` : formatoCOP(total)}
              </span>
            </dd>
          </dl>

          <a
            ref={enviar}
            href={enlaceWhatsApp(mensaje)}
            className="mt-6 flex min-h-14 items-center justify-center bg-beso px-6 text-center text-lg font-semibold text-white transition-colors hover:bg-beso-hondo"
          >
            <Rueda>Enviar el pedido por WhatsApp</Rueda>
          </a>
          <p className="mt-3 text-base">
            Pagas por transferencia Bancolombia, Nequi o contra entrega en Pasto; los datos de pago llegan por
            WhatsApp.
          </p>
          <details className="mt-4 text-base">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold hover:text-beso">
              Ver el mensaje que se envía
            </summary>
            <p className="mt-2 bg-fondo p-4 text-[0.9375rem] whitespace-pre-line" data-mensaje>
              {mensaje}
            </p>
          </details>
        </div>
      </section>

      <BarraBolsa
        objetivo={enviar}
        total={total === null ? `${formatoCOP(r.total)} + envío` : formatoCOP(total)}
        unidades={r.unidades}
        href={enlaceWhatsApp(mensaje)}
      />
    </div>
  );
}

/**
 * Resumen fijo del celular (PLAN-R8 §C): el total y «Enviar por WhatsApp» quedan abajo, encima de
 * la barra al pulgar, mientras el botón del resumen no se ve. Envía el mismo mensaje.
 */
function BarraBolsa({
  objetivo,
  total,
  unidades,
  href,
}: {
  objetivo: React.RefObject<HTMLAnchorElement | null>;
  total: string;
  unidades: number;
  href: string;
}) {
  const [fuera, setFuera] = useState(false);
  useEffect(() => {
    const el = objetivo.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFuera(!e.isIntersecting), { rootMargin: "0px 0px -60px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [objetivo]);
  return (
    <div
      data-barra-bolsa
      data-visible={fuera ? "" : undefined}
      inert={!fuera}
      className="barra-ficha fixed inset-x-0 z-40 bg-tinta text-fondo md:hidden"
    >
      <div className="marco flex min-h-16 items-center justify-between gap-4 py-2">
        <p className="cifras min-w-0 leading-tight">
          <span className="block text-xl font-semibold">{total}</span>
          <span className="block text-sm text-fondo/80">
            {unidades} {unidades === 1 ? "unidad" : "unidades"}
          </span>
        </p>
        <a
          href={href}
          className="flex min-h-12 shrink-0 items-center bg-beso px-5 font-semibold text-white transition-colors hover:bg-beso-hondo"
        >
          Enviar por WhatsApp
        </a>
      </div>
    </div>
  );
}

/** La fila se desliza y se desvanece antes de salir de la lista (sin movimiento: sale de una). */
function salirYQuitar(fila: HTMLElement | null, quitar: () => void) {
  if (!fila || matchMedia("(prefers-reduced-motion: reduce)").matches) return quitar();
  fila.style.pointerEvents = "none";
  fila
    .animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(-1.5rem)" }], {
      duration: 200,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    })
    .finished.catch(() => {})
    .finally(quitar);
}

function LineaBolsa({
  linea: l,
  producto: p,
  porMayor,
}: {
  linea: LineaResumen;
  producto: ProductoBuscable;
  porMayor: boolean;
}) {
  const unitario = porMayor ? l.unitarioMayor : l.unitarioDetal;
  const subtotal = porMayor ? l.subtotalMayor : l.subtotalDetal;
  const tono = l.variante ?? (p.variantes?.length ? "tono por confirmar" : null);
  return (
    <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 bg-fondo-hondo p-3 sm:grid-cols-[6.5rem_minmax(0,1fr)_auto] sm:items-center">
      <Link
        href={rutaProducto(p.slug)}
        tabIndex={-1}
        aria-hidden
        className={`relative block aspect-[4/5] overflow-hidden ${ESCENA}`}
      >
        <FotoProducto foto={p.foto} alt="" sizes="104px" />
      </Link>
      <div className="min-w-0 self-center">
        <p className="text-[1.0625rem] leading-snug font-semibold">
          <Link href={rutaProducto(p.slug)} className="hover:text-beso hover:underline">
            {l.nombre}
          </Link>
        </p>
        <p className="cifras mt-1 text-[0.9375rem] text-tinta-suave">
          Ref. {l.ref}
          {tono && ` · ${tono}`}
        </p>
        <p className="cifras mt-1 text-[0.9375rem]">
          {formatoCOP(unitario)} c/u
          {l.bloquesPromo > 0 && p.promo && (
            <span className="text-beso-hondo">
              {" "}
              · {l.bloquesPromo} {l.bloquesPromo === 1 ? "bloque" : "bloques"} de {p.promo.unidades} por{" "}
              {formatoCOP(porMayor ? p.promo.precio : precioDetalDesdeMayor(p.promo.precio))}
            </span>
          )}
        </p>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end sm:gap-2">
        <Cantidad
          valor={l.cantidad}
          minimo={0}
          compacto
          de={l.nombre}
          alCambiar={(n) => fijarCantidad(l.ref, l.variante, n)}
        />
        <p className="cifras text-lg font-semibold">{formatoCOP(subtotal)}</p>
        <button
          type="button"
          onClick={(e) => salirYQuitar(e.currentTarget.closest("li"), () => fijarCantidad(l.ref, l.variante, 0))}
          className="min-h-11 text-[0.9375rem] underline underline-offset-4 hover:text-beso sm:min-h-0"
        >
          Quitar<span className="sr-only"> {l.nombre}</span>
        </button>
      </div>
    </li>
  );
}

function VaciarBolsa() {
  const [seguro, setSeguro] = useState(false);
  if (!seguro) {
    return (
      <button
        type="button"
        onClick={() => setSeguro(true)}
        className="min-h-11 text-base underline underline-offset-4 hover:text-beso"
      >
        Vaciar la bolsa
      </button>
    );
  }
  return (
    <span className="flex items-center gap-3 text-base">
      ¿Vaciarla?
      <button
        type="button"
        onClick={() => {
          vaciarBolsa();
          setSeguro(false);
        }}
        className="min-h-11 bg-tinta px-4 font-semibold text-fondo transition-colors hover:bg-beso-hondo"
      >
        Sí, vaciar
      </button>
      <button type="button" onClick={() => setSeguro(false)} className="min-h-11 px-2 underline underline-offset-4">
        No
      </button>
    </span>
  );
}

/**
 * «Vistos hace poco» con la bolsa vacía (R9.4, PLAN-R9 §6): las fichas que se abrieron en este
 * navegador, para volver a ellas y agregar desde la baldosa. Va fuera del marco de la página, a
 * todo el ancho como en la ficha; con algo en la bolsa no aparece. La fila (baldosas, precios,
 * «Agregar») se pide solo cuando hay algo que mostrar: la bolsa no la carga de entrada.
 */
type PropsVistos = { actual?: string };
let Vistos: ComponentType<PropsVistos> | null = null;

export function VistosSiVacia() {
  const bolsa = useBolsa();
  const vistos = useVistos();
  const mostrar = !!bolsa && bolsa.lineas.length === 0 && !!vistos && vistos.length > 0;
  const [, setListo] = useState(!!Vistos);
  useEffect(() => {
    if (!mostrar || Vistos) return;
    let vivo = true;
    import("../VistosHacePoco").then(
      (m) => {
        Vistos = m.VistosHacePoco;
        if (vivo) setListo(true);
      },
      () => {},
    );
    return () => {
      vivo = false;
    };
  }, [mostrar]);
  if (!mostrar || !Vistos) return null;
  return (
    <div className="pb-8">
      <Vistos />
    </div>
  );
}

function BolsaVacia() {
  const opciones = [
    { href: "/#zonas", titulo: "Ver el catálogo", texto: "653 referencias por zonas del rostro.", fondo: "bg-rosa" },
    {
      href: "/mayoristas/pedido-rapido",
      titulo: "Pedido rápido",
      texto: "Pega tu lista de referencias y cantidades.",
      fondo: "bg-rosa-claro",
    },
    { href: "/kits", titulo: "Kits y surtidos", texto: "Armados por presupuesto o para vender.", fondo: "bg-hueso" },
  ];
  return (
    <div className="mt-8">
      <p className="text-[clamp(1.375rem,3vw,1.75rem)] leading-snug">Tu bolsa está vacía. Empieza por aquí:</p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-3">
        {opciones.map((o) => (
          <li key={o.href}>
            <Link
              href={o.href}
              className={`flex min-h-40 flex-col justify-between p-6 transition-colors hover:bg-tinta hover:text-fondo ${o.fondo}`}
            >
              <span className="font-titular text-[clamp(1.5rem,2.4vw,2rem)] leading-tight">
                {o.titulo}
              </span>
              <span className="mt-4 text-base">{o.texto}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-base">
        ¿Ya tienes la lista?{" "}
        <a
          href={enlaceWhatsApp("Hola YK, quiero hacer este pedido:")}
          className="font-semibold underline underline-offset-4 hover:text-beso"
        >
          Escríbela por WhatsApp al 315 293 6008
        </a>
        .
      </p>
    </div>
  );
}
