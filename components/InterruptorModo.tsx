"use client";

import { cambiarModo, useModo, type Modo } from "@/lib/modo";

const OPCIONES: { modo: Modo; largo: string; corto: string }[] = [
  { modo: "detal", largo: "Compro para mí", corto: "Para mí" },
  { modo: "mayor", largo: "Compro para vender", corto: "Para vender" },
];

/**
 * «Compro para mí / Compro para vender». El resaltado sale de html[data-modo] (CSS en
 * globals.css), no del estado de React, para que sea el correcto desde el primer pintado.
 */
export function InterruptorModo() {
  const modo = useModo();
  return (
    <fieldset className="flex shrink-0 bg-fondo-hondo p-1">
      <legend className="sr-only">Ver precios para</legend>
      {OPCIONES.map((o) => (
        <label
          key={o.modo}
          className={`segmento-${o.modo} flex min-h-10 cursor-pointer items-center px-3 text-sm font-semibold transition-colors hover:bg-rosa has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-beso sm:px-4 sm:text-base`}
        >
          <input
            type="radio"
            name="modo-compra"
            value={o.modo}
            checked={modo === o.modo}
            onChange={() => cambiarModo(o.modo)}
            className="sr-only"
          />
          <span className="sm:hidden">{o.corto}</span>
          <span className="hidden sm:inline">{o.largo}</span>
        </label>
      ))}
    </fieldset>
  );
}
