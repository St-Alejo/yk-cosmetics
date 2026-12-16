"use client";

import { useState } from "react";
import { CANTIDAD_MAXIMA } from "@/lib/pedido-rapido";
import { Mas, Menos } from "../Iconos";

interface Props {
  valor: number;
  alCambiar: (n: number) => void;
  /** Nombre del producto, para que el lector de pantalla diga de qué es la cantidad. */
  de: string;
  /** 0 permite bajar a cero (en la bolsa, quitar); 1 en la ficha. */
  minimo?: 0 | 1;
  compacto?: boolean;
  /** Color de fondo: sobre una foto va el del papel, no el gris. */
  fondo?: string;
}

/**
 * Botones de menos y más con el número en medio; se puede escribir la cantidad. Mientras se
 * escribe, un campo vacío o en cero no cambia nada (borrar para reescribir no quita el producto);
 * solo los botones o «Quitar» bajan a cero.
 */
export function Cantidad({ valor, alCambiar, de, minimo = 1, compacto = false, fondo = "bg-fondo-hondo" }: Props) {
  const alto = compacto ? "h-11" : "h-14";
  const [borrador, setBorrador] = useState<string | null>(null);
  const fijar = (n: number) => {
    setBorrador(null);
    alCambiar(Math.min(CANTIDAD_MAXIMA, Math.max(minimo, n)));
  };
  const escribir = (texto: string) => {
    setBorrador(texto);
    const n = Math.floor(Number(texto));
    if (texto.trim() !== "" && Number.isFinite(n) && n >= 1) alCambiar(Math.min(CANTIDAD_MAXIMA, n));
  };
  return (
    <div className={`flex ${alto} shrink-0 items-stretch ${fondo}`}>
      <button
        type="button"
        onClick={() => fijar(valor - 1)}
        disabled={valor <= minimo}
        aria-label={`Una menos de ${de}`}
        className="grid w-11 place-items-center transition-colors hover:bg-rosa disabled:cursor-default disabled:text-tinta-suave disabled:hover:bg-transparent"
      >
        <Menos />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={minimo}
        max={CANTIDAD_MAXIMA}
        value={borrador ?? String(valor)}
        onChange={(e) => escribir(e.target.value)}
        onBlur={() => setBorrador(null)}
        aria-label={`Cantidad de ${de}`}
        className="cifras w-12 appearance-none bg-transparent text-center text-lg font-semibold [-moz-appearance:textfield] focus:outline-3 focus:outline-beso [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => fijar(valor + 1)}
        disabled={valor >= CANTIDAD_MAXIMA}
        aria-label={`Una más de ${de}`}
        className="grid w-11 place-items-center transition-colors hover:bg-rosa disabled:cursor-default disabled:text-tinta-suave"
      >
        <Mas />
      </button>
    </div>
  );
}
