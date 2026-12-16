"use client";

import { useId, useState } from "react";
import { MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";

/**
 * Demostración de la barra del mínimo (PLAN §3.1, franja mayorista). Es la misma regla que
 * aplicará la bolsa en la fase 4: por debajo del mínimo se cobra al detal y se dice cuánto falta.
 */
export function BarraDemo() {
  const id = useId();
  const [valor, setValor] = useState(90_000);
  const [recompra, setRecompra] = useState(false);
  const minimo = recompra ? MINIMO_RECOMPRA : MINIMO_PRIMERA_COMPRA;
  const falta = Math.max(0, minimo - valor);
  const progreso = Math.min(1, valor / minimo);
  // Vendido al precio sugerido (mayor × 1,45, redondeado por pieza): unos 45 % más.
  const reventa = Math.round((valor * 1.45) / 1000) * 1000;

  return (
    <div className="flex h-full flex-col">
      <h3 className="font-texto text-xl font-medium tracking-normal">Prueba la barra del mínimo</h3>
      <label htmlFor={`${id}-valor`} className="mt-4 flex items-baseline justify-between gap-4">
        <span>Tu pedido a precio por mayor</span>
        <output htmlFor={`${id}-valor`} className="cifras text-2xl font-semibold">
          {formatoCOP(valor)}
        </output>
      </label>
      <input
        id={`${id}-valor`}
        type="range"
        min={10_000}
        max={300_000}
        step={5_000}
        value={valor}
        onChange={(e) => setValor(Number(e.target.value))}
        className="mt-3 h-11 w-full cursor-pointer"
      />
      <div aria-hidden className="h-4 bg-fondo">
        <div
          className={`h-full w-full origin-left transition-[transform,background-color] duration-300 ease-sello ${falta === 0 ? "bg-beso" : "bg-tinta"}`}
          style={{ transform: `scaleX(${progreso})` }}
        />
      </div>
      <p aria-live="polite" className="cifras mt-3 min-h-[3lh] text-base">
        {falta > 0 ? (
          <>
            Te faltan <strong className="font-semibold">{formatoCOP(falta)}</strong> para el precio por mayor. Mientras
            tanto, la bolsa cobra al detal.
          </>
        ) : (
          <>
            Ya pagas precio por mayor. Vendido al precio sugerido serían unos{" "}
            <strong className="font-semibold">{formatoCOP(reventa)}</strong>.
          </>
        )}
      </p>
      <label className="mt-auto flex min-h-11 cursor-pointer items-center gap-3 pt-2 text-base">
        <input type="checkbox" checked={recompra} onChange={(e) => setRecompra(e.target.checked)} className="size-5" />
        Ya he comprado antes (mínimo {formatoCOP(MINIMO_RECOMPRA)})
      </label>
    </div>
  );
}
