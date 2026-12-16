"use client";

import Link from "next/link";
import { useState } from "react";
import { agregarABolsa } from "@/lib/bolsa";
import type { LineaBolsa } from "@/lib/pedido";
import { Rueda } from "@/components/Rueda";

/** Pasa un kit o un surtido completo a la bolsa, para cambiar cantidades allí si hace falta. */
export function AgregarVarios({ lineas, className = "" }: { lineas: LineaBolsa[]; className?: string }) {
  const [listo, setListo] = useState(false);
  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => {
          agregarABolsa(lineas);
          setListo(true);
        }}
        className="inline-flex min-h-13 items-center bg-beso px-6 text-base font-semibold text-white transition-colors hover:bg-beso-hondo active:translate-y-px"
      >
        <Rueda>Llevar a la bolsa</Rueda>
      </button>
      <p aria-live="polite" className="mt-2 min-h-[1lh] text-base">
        {listo && (
          <>
            Listo, está en tu bolsa.{" "}
            <Link href="/pedido" className="font-semibold underline underline-offset-4 hover:text-beso">
              Ver la bolsa
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
