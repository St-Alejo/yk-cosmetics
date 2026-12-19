"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { agregarABolsa, unidades, useBolsa } from "@/lib/bolsa";
import { avisarAgregado, type ProductoCajon } from "@/lib/cajon";
import { enlaceWhatsApp } from "@/lib/contacto";
import { useModo } from "@/lib/modo";
import { formatoCOP } from "@/lib/precios";
import { origenVuelo, volarABolsa } from "@/lib/vuelo";
import { Cantidad } from "./Cantidad";
import { Rueda } from "@/components/Rueda";

interface Props {
  codigo: string;
  nombre: string;
  variantes?: string[];
  /** Precios para la barra fija del celular. */
  precio?: { detal: number; mayor: number };
  /** Lo que el cajón al agregar muestra del producto (lib/cajon.ts). */
  producto?: ProductoCajon;
}

/**
 * Compra desde la ficha: tono (si hay), cantidad y «Agregar a la bolsa». Debajo queda el
 * pedido directo por WhatsApp de esta sola referencia, que también funciona sin JavaScript.
 *
 * En el celular (PLAN-R8 §C), cuando el botón sale de la pantalla aparece abajo una barra con
 * el precio y «Agregar», encima de la barra al pulgar: se compra sin volver a subir.
 */
export function ComprarFicha({ codigo, nombre, variantes = [], precio, producto }: Props) {
  const [tono, setTono] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregadas, setAgregadas] = useState(0);
  const [sellos, setSellos] = useState(0);
  const [fuera, setFuera] = useState(false);
  const [bajo, setBajo] = useState(false);
  const fila = useRef<HTMLDivElement>(null);
  const tonos = useRef<HTMLFieldSetElement>(null);
  const modo = useModo();
  const bolsa = useBolsa();
  const enBolsa = bolsa ? unidades(bolsa) : 0;

  // La barra del celular sale cuando la fila de compra no se ve (por arriba o por abajo), una vez
  // que la persona empieza a bajar: en la primera pantalla taparía el nombre y el precio (R9.2).
  useEffect(() => {
    const el = fila.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFuera(!e.isIntersecting), { rootMargin: "0px 0px -60px 0px" });
    io.observe(el);
    const alBajar = () => {
      if (scrollY < 8) return;
      setBajo(true);
      removeEventListener("scroll", alBajar);
    };
    alBajar();
    addEventListener("scroll", alBajar, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("scroll", alBajar);
    };
  }, []);
  const conBarra = fuera && bajo;

  const mensaje = [
    "Hola YK, quiero pedir:",
    `• ${cantidad} × Ref. ${codigo} · ${nombre}${tono ? ` (${tono})` : variantes.length ? " (te digo el tono)" : ""}`,
    modo === "mayor" ? "Compro por mayor para surtir." : "",
    "¿Está disponible?",
  ].filter(Boolean);

  // Con la primera «Agregar» de la visita abre el cajón y la foto vuela hasta él (lib/cajon.ts);
  // las demás veces vuela a la bolsa de la cabecera.
  function agregar(e: MouseEvent<HTMLButtonElement>) {
    const boton = e.currentTarget;
    const foto = document.querySelector<HTMLElement>("[data-galeria] [data-actual]");
    const desde = foto ? { foto, inicio: origenVuelo(foto, boton) } : undefined;
    agregarABolsa([{ ref: codigo, cantidad, ...(tono ? { variante: tono } : {}) }]);
    setAgregadas(cantidad);
    setSellos((n) => n + 1);
    const enCajon =
      !!producto && avisarAgregado({ producto, cantidad, ...(tono ? { variante: tono } : {}), ...(desde ? { desde } : {}) });
    if (!enCajon) volarABolsa(foto, boton);
  }

  // Con tonos y ninguno elegido, la barra lleva a elegirlo en vez de agregar a ciegas.
  const faltaTono = variantes.length > 0 && !tono;
  function irATonos() {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    tonos.current?.scrollIntoView({ block: "center", behavior: quieto ? "instant" : "smooth" });
    tonos.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
  }

  return (
    <div className="mt-8">
      {variantes.length > 0 && (
        <fieldset ref={tonos} className="mb-6">
          <legend className="mb-3 text-base font-semibold">
            Tono o variante{tono ? <span className="font-normal">: {tono}</span> : ""}
          </legend>
          <div className="flex flex-wrap gap-2">
            {variantes.map((v) => (
              <label
                key={v}
                className={`flex min-h-12 cursor-pointer items-center px-5 text-[1.0625rem] font-medium transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-beso sm:min-h-11 sm:px-4 sm:text-base ${tono === v ? "bg-tinta text-fondo" : "bg-fondo-hondo hover:bg-rosa"}`}
              >
                <input
                  type="radio"
                  name={`tono-${codigo}`}
                  value={v}
                  checked={tono === v}
                  onChange={() => {
                    setTono(v);
                    setAgregadas(0);
                  }}
                  className="sr-only"
                />
                {v}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div ref={fila} className="flex gap-2">
        <Cantidad
          valor={cantidad}
          alCambiar={(n) => {
            setCantidad(n);
            setAgregadas(0);
          }}
          de={nombre}
        />
        <button
          type="button"
          onClick={agregar}
          className="relative flex min-h-14 flex-1 items-center justify-center gap-3 bg-beso px-4 text-base font-semibold text-white transition-colors hover:bg-beso-hondo min-[380px]:px-6 min-[380px]:text-lg"
        >
          {agregadas > 0 && <span key={sellos} aria-hidden className="sello forma-beso h-6 w-8 shrink-0 bg-white" />}
          <Rueda>{agregadas > 0 ? "Agregar otra vez" : "Agregar a la bolsa"}</Rueda>
        </button>
      </div>

      <p aria-live="polite" className="mt-3 min-h-[1lh] text-base">
        {agregadas > 0 && (
          <>
            Listo: {agregadas} en tu bolsa{variantes.length > 0 && !tono ? ", el tono lo confirmas por WhatsApp" : ""}.{" "}
            <Link href="/pedido" className="font-semibold underline underline-offset-4 hover:text-beso">
              Ver la bolsa ({enBolsa} {enBolsa === 1 ? "unidad" : "unidades"})
            </Link>
          </>
        )}
      </p>

      <a
        href={enlaceWhatsApp(mensaje.join("\n"))}
        className="mt-2 flex min-h-12 items-center justify-center bg-fondo-hondo px-6 text-base font-semibold transition-colors hover:bg-rosa"
      >
        Pedir solo esta por WhatsApp
      </a>
      <p className="mt-3 text-base text-tinta-suave">Te confirmamos disponibilidad y total por WhatsApp antes de pagar.</p>

      {precio && (
        <div
          data-barra-ficha
          data-visible={conBarra ? "" : undefined}
          inert={!conBarra}
          className="barra-ficha fixed inset-x-0 z-40 bg-tinta text-fondo md:hidden"
        >
          <div className="marco flex min-h-16 items-center justify-between gap-4 py-2">
            <p className="cifras min-w-0 leading-tight">
              <span className="block text-xl font-semibold">
                <span className="solo-detal">{formatoCOP(precio.detal)}</span>
                <span className="solo-mayor">{formatoCOP(precio.mayor)}</span>
                {cantidad > 1 && <span className="text-base font-normal text-fondo/80"> × {cantidad}</span>}
              </span>
              <span className="block truncate text-sm text-fondo/80">
                {tono ?? `Ref. ${codigo}`}
                <span className="solo-detal"> · al detal</span>
                <span className="solo-mayor"> · por mayor</span>
              </span>
            </p>
            {faltaTono ? (
              <button
                type="button"
                onClick={irATonos}
                className="min-h-12 shrink-0 bg-fondo px-5 font-semibold text-tinta transition-colors hover:bg-rosa"
              >
                Elegir tono
              </button>
            ) : (
              <button
                type="button"
                onClick={agregar}
                className="min-h-12 shrink-0 bg-beso px-5 font-semibold text-white transition-colors hover:bg-beso-hondo"
              >
                Agregar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
