"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { agregarABolsa, unidades, useBolsa } from "@/lib/bolsa";
import { enlaceWhatsApp } from "@/lib/contacto";
import { useModo } from "@/lib/modo";
import { volarABolsa } from "@/lib/vuelo";
import { Cantidad } from "./Cantidad";
import { Rueda } from "@/components/Rueda";

interface Props {
  codigo: string;
  nombre: string;
  variantes?: string[];
}

/**
 * Compra desde la ficha: tono (si hay), cantidad y «Agregar a la bolsa». Debajo queda el
 * pedido directo por WhatsApp de esta sola referencia, que también funciona sin JavaScript.
 */
export function ComprarFicha({ codigo, nombre, variantes = [] }: Props) {
  const [tono, setTono] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregadas, setAgregadas] = useState(0);
  const [sellos, setSellos] = useState(0);
  const modo = useModo();
  const bolsa = useBolsa();
  const enBolsa = bolsa ? unidades(bolsa) : 0;

  const mensaje = [
    "Hola YK, quiero pedir:",
    `• ${cantidad} × Ref. ${codigo} · ${nombre}${tono ? ` (${tono})` : variantes.length ? " (te digo el tono)" : ""}`,
    modo === "mayor" ? "Compro por mayor para surtir." : "",
    "¿Está disponible?",
  ].filter(Boolean);

  function agregar(e: MouseEvent<HTMLButtonElement>) {
    volarABolsa(document.querySelector<HTMLElement>("[data-galeria] [data-actual]"), e.currentTarget);
    agregarABolsa([{ ref: codigo, cantidad, ...(tono ? { variante: tono } : {}) }]);
    setAgregadas(cantidad);
    setSellos((n) => n + 1);
  }

  return (
    <div className="mt-8">
      {variantes.length > 0 && (
        <fieldset className="mb-6">
          <legend className="mb-3 text-base font-semibold">
            Tono o variante{tono ? <span className="font-normal">: {tono}</span> : ""}
          </legend>
          <div className="flex flex-wrap gap-2">
            {variantes.map((v) => (
              <label
                key={v}
                className={`flex min-h-11 cursor-pointer items-center px-4 text-base font-medium transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-beso ${tono === v ? "bg-tinta text-fondo" : "bg-fondo-hondo hover:bg-rosa"}`}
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

      <div className="flex gap-2">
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
          className="relative flex min-h-14 flex-1 items-center justify-center gap-3 bg-beso px-6 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo"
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
    </div>
  );
}
