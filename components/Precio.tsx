import { MINIMO_PRIMERA_COMPRA, formatoCOP, gananciaPorUnidad } from "@/lib/precios";
import type { Tarjeta } from "@/lib/tarjeta";
import { CopiarRef } from "./CopiarRef";

/*
 * Los dos precios van siempre en el HTML; el modo (html[data-modo]) esconde el que no
 * aplica con CSS. Así no hay parpadeo ni diferencia entre servidor y navegador.
 */

/**
 * Precio de la tarjeta de la rejilla: el del modo, la referencia que se copia y una sola línea
 * más debajo: al detal, el precio por mayor; al por mayor, lo que se gana por unidad. Va fuera
 * del enlace de la tarjeta, porque la pastilla de la referencia es un botón.
 */
export function PrecioTarjeta({ t, dormida = false }: { t: Tarjeta; dormida?: boolean }) {
  const oferta = !!t.antes;
  return (
    <div className="mt-1">
      <div className="flex items-center justify-between gap-2">
        <p className={`cifras flex flex-wrap items-baseline gap-x-2 text-[1.0625rem] font-semibold ${oferta ? "text-beso" : ""}`}>
          <span className="solo-detal">{formatoCOP(t.detal)}</span>
          <span className="solo-mayor">{formatoCOP(t.mayor)}</span>
          {t.antes && (
            <s className="text-sm font-normal text-tinta-suave [&>span]:line-through">
              <span className="sr-only">antes </span>
              <span className="solo-detal">{formatoCOP(t.antes.detal)}</span>
              <span className="solo-mayor">{formatoCOP(t.antes.mayor)}</span>
            </s>
          )}
        </p>
        {/* En una baldosa dormida (TarjetaProducto) la referencia va como texto: sin botón que hidratar. */}
        {dormida ? (
          <span className="cifras flex h-7 shrink-0 items-center bg-fondo-hondo px-2 text-sm text-tinta-suave">{t.ref}</span>
        ) : (
          <CopiarRef codigo={t.ref} pastilla />
        )}
      </div>
      <p className="cifras text-sm text-tinta-suave">
        <span className="solo-detal">Por mayor {formatoCOP(t.mayor)}</span>
        <span className="solo-mayor">
          Ganas <strong className="font-semibold text-tinta">{formatoCOP(gananciaPorUnidad(t.mayor, t.detal))}</strong> c/u
          <span className="sr-only">, vendiéndolo a {formatoCOP(t.detal)}</span>
        </span>
      </p>
    </div>
  );
}

/** Bloque de precio de la ficha, con la ganancia por unidad para quien revende. */
export function PrecioFicha({ t }: { t: Tarjeta }) {
  const ganancia = gananciaPorUnidad(t.mayor, t.detal);
  return (
    <div className="cifras">
      <div className="solo-detal">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className={`text-4xl font-semibold ${t.antes ? "text-beso" : ""}`}>{formatoCOP(t.detal)}</span>
          {t.antes && (
            <s className="text-lg text-tinta-suave">
              <span className="sr-only">antes </span>
              {formatoCOP(t.antes.detal)}
            </s>
          )}
          <span className="text-base text-tinta-suave">al detal</span>
        </p>
        <p className="mt-2 text-base">
          Por mayor: <strong className="font-semibold">{formatoCOP(t.mayor)}</strong>, surtiendo desde{" "}
          {formatoCOP(MINIMO_PRIMERA_COMPRA)}.
        </p>
      </div>
      <div className="solo-mayor">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className={`text-4xl font-semibold ${t.antes ? "text-beso" : ""}`}>{formatoCOP(t.mayor)}</span>
          {t.antes && (
            <s className="text-lg text-tinta-suave">
              <span className="sr-only">antes </span>
              {formatoCOP(t.antes.mayor)}
            </s>
          )}
          <span className="text-base text-tinta-suave">por mayor</span>
        </p>
        <p className="mt-2 text-base">
          Se vende a <strong className="font-semibold">{formatoCOP(t.detal)}</strong>: ganas{" "}
          <strong className="font-semibold">{formatoCOP(ganancia)}</strong> por unidad.
        </p>
      </div>
    </div>
  );
}
