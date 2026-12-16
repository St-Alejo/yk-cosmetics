"use client";

import Link from "next/link";
import { unidades, useBolsa } from "@/lib/bolsa";
import { Bolsa } from "../Iconos";

/** La bolsa en la cabecera, con las unidades que lleva (se ven cuando el navegador ya leyó la bolsa). */
export function BotonBolsa() {
  const bolsa = useBolsa();
  const n = bolsa ? unidades(bolsa) : 0;
  return (
    <Link href="/pedido" data-bolsa className="flex min-h-11 min-w-11 items-center justify-center gap-2 px-1 font-semibold hover:text-beso">
      <Bolsa width={26} height={26} />
      {/* El nombre que se lee es el texto visible: «Bolsa 3 unidades». En el celular la palabra se oculta a la vista. */}
      <span className="sr-only sm:not-sr-only">Bolsa</span>
      {n > 0 && (
        <span key={n} className="latido cifras min-w-7 bg-beso px-1.5 text-center text-sm leading-7 text-white">
          <span className="sr-only"> </span>
          {n > 99 ? "99+" : n}
          <span className="sr-only"> {n === 1 ? "unidad" : "unidades"}</span>
        </span>
      )}
    </Link>
  );
}
