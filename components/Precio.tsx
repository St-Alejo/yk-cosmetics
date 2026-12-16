import { MINIMO_PRIMERA_COMPRA, formatoCOP, gananciaPorUnidad } from "@/lib/precios";
import type { Tarjeta } from "@/lib/tarjeta";

/*
 * Los dos precios van siempre en el HTML; el modo (html[data-modo]) esconde el que no
 * aplica con CSS. Así no hay parpadeo ni diferencia entre servidor y navegador.
 */

/** Precio de la tarjeta de la rejilla: el del modo, la referencia y el otro precio. */
export function PrecioTarjeta({ t }: { t: Tarjeta }) {
  const oferta = !!t.antes;
  return (
    <>
      <p className="mt-1 flex items-baseline justify-between gap-3">
        <span className={`cifras text-[1.0625rem] font-semibold ${oferta ? "text-beso" : ""}`}>
          <span className="solo-detal">{formatoCOP(t.detal)}</span>
          <span className="solo-mayor">{formatoCOP(t.mayor)}</span>
          {t.antes && (
            <s className="ml-2 text-sm font-normal text-tinta-suave">
              <span className="sr-only">antes </span>
              <span className="solo-detal">{formatoCOP(t.antes.detal)}</span>
              <span className="solo-mayor">{formatoCOP(t.antes.mayor)}</span>
            </s>
          )}
        </span>
        <span className="cifras text-sm text-tinta-suave">
          <span className="sr-only">Referencia </span>
          {t.ref}
        </span>
      </p>
      <p className="cifras text-sm text-tinta-suave">
        <span className="solo-detal">Por mayor {formatoCOP(t.mayor)}</span>
        <span className="solo-mayor">Se vende a {formatoCOP(t.detal)}</span>
      </p>
    </>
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
