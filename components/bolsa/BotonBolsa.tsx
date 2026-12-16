"use client";

import Link from "next/link";
import { unidades, useBolsa } from "@/lib/bolsa";
import { Bolsa } from "../Iconos";

/** La bolsa en la cabecera, con las unidades que lleva (se ven cuando el navegador ya leyó la bolsa). */
export function BotonBolsa() {
  const bolsa = useBolsa();
  const n = bolsa ? unidades(bolsa) : 0;
  return (
    <Link
      href="/pedido"
      aria-label={n > 0 ? `Bolsa, ${n} ${n === 1 ? "unidad" : "unidades"}` : "Bolsa"}
      className="flex min-h-11 items-center gap-2 px-1 font-semibold hover:text-beso"
    >
      <Bolsa width={26} height={26} />
      <span className="hidden sm:inline">Bolsa</span>
      {n > 0 && (
        <span aria-hidden className="cifras min-w-7 bg-beso px-1.5 text-center text-sm leading-7 text-white">
          {n > 99 ? "99+" : n}
        </span>
      )}
    </Link>
  );
}
