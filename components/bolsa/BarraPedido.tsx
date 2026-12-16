"use client";

import Link from "next/link";
import { useBolsa } from "@/lib/bolsa";
import { productosParaPedido, useIndice } from "@/lib/indice-cliente";
import { useModo } from "@/lib/modo";
import { resumirPedido } from "@/lib/pedido";
import { formatoCOP } from "@/lib/precios";
import { PROMO_INSTAGRAM } from "@/lib/promo";
import { ProgresoMinimo } from "./BarraMinimo";

/**
 * Barra fija abajo mientras se arma el pedido desde la rejilla: cuántas unidades van, el
 * total con la misma regla de la bolsa y, al por mayor, cuánto falta para el mínimo. Aparece
 * cuando la bolsa tiene algo; los precios salen del índice del catálogo (el mismo que usa
 * /pedido), que solo se pide entonces.
 */
export function BarraPedido() {
  const bolsa = useBolsa();
  const modo = useModo();
  const hay = !!bolsa && bolsa.lineas.length > 0;
  const { indice } = useIndice(hay);
  if (!hay || !indice) return null;

  const r = resumirPedido(bolsa.lineas, productosParaPedido(indice), {
    recompra: bolsa.recompra,
    ...(PROMO_INSTAGRAM.activa ? { minimo: PROMO_INSTAGRAM.minimo } : {}),
  });
  const mayor = modo === "mayor";

  return (
    <section aria-label="Tu pedido" data-barra-pedido className="barra-pedido fixed inset-x-0 bottom-0 z-40 bg-tinta text-fondo">
      {mayor && <ProgresoMinimo resumen={r} className="h-1.5 bg-fondo/20" avance="bg-rosa" />}
      <div className="marco flex min-h-16 items-center justify-between gap-4 py-2">
        <p aria-live="polite" className="cifras min-w-0 text-base leading-snug">
          {/* Al por mayor cuenta a precio por mayor, como la barra de la bolsa; al detal, lo que se cobra. */}
          <span className="font-semibold">
            {r.unidades} {r.unidades === 1 ? "unidad" : "unidades"} · {formatoCOP(mayor ? r.subtotalMayor : r.total)}
          </span>
          {mayor && (
            <span className="block text-fondo/80 sm:ml-2 sm:inline">
              {r.alcanzaMayor ? "Ya tienes precio por mayor" : `Faltan ${formatoCOP(r.falta)} para el mínimo`}
            </span>
          )}
        </p>
        <Link
          href="/pedido"
          className="inline-flex min-h-12 shrink-0 items-center bg-fondo px-5 font-semibold text-tinta transition-colors hover:bg-beso hover:text-white"
        >
          Ver pedido
        </Link>
      </div>
    </section>
  );
}
