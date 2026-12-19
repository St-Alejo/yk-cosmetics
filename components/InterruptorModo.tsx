"use client";

import { cambiarModo, useModo, type Modo } from "@/lib/modo";

const OPCIONES: { modo: Modo; largo: string; corto: string }[] = [
  { modo: "detal", largo: "Compro para mí", corto: "Para mí" },
  { modo: "mayor", largo: "Compro para vender", corto: "Para vender" },
];

/**
 * «Compro para mí / Compro para vender». El resaltado sale de html[data-modo] (CSS en
 * globals.css), no del estado de React, para que sea el correcto desde el primer pintado.
 *
 * Puede haber tres en una página (cabecera, contenido del celular y hoja de «Categorías»): cada
 * uno lleva su propio grupo de radios, o el navegador los trataría como uno solo.
 */
export function InterruptorModo({
  ancho = false,
  cabecera = false,
  grupo,
}: {
  ancho?: boolean;
  /** En la cabecera el espacio es del buscador y de las categorías: va con los nombres cortos. */
  cabecera?: boolean;
  grupo?: string;
}) {
  const modo = useModo();
  return (
    <fieldset className={`flex shrink-0 p-1 ${ancho ? "w-full bg-fondo" : "bg-fondo-hondo"}`}>
      <legend className="sr-only">Ver precios para</legend>
      {OPCIONES.map((o) => (
        <label
          key={o.modo}
          className={`segmento-${o.modo} flex cursor-pointer items-center font-semibold transition-colors hover:bg-rosa has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-beso ${ancho ? "min-h-12 flex-1 basis-0 justify-center px-2 text-center text-base leading-tight" : "min-h-11 px-3 text-sm sm:px-4 sm:text-base"}`}
        >
          <input
            type="radio"
            name={grupo ?? (ancho ? "modo-compra-hoja" : "modo-compra")}
            value={o.modo}
            checked={modo === o.modo}
            onChange={() => cambiarModo(o.modo)}
            className="sr-only"
          />
          {ancho ? (
            o.largo
          ) : cabecera ? (
            o.corto
          ) : (
            <>
              <span className="sm:hidden">{o.corto}</span>
              <span className="hidden sm:inline">{o.largo}</span>
            </>
          )}
        </label>
      ))}
    </fieldset>
  );
}
