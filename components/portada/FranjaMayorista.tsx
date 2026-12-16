import Link from "next/link";
import { MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";
import { srcFoto, srcSetFoto, type Tarjeta } from "@/lib/tarjeta";
import { BarraDemo } from "./BarraDemo";

const PASOS = [
  "Pon «Compro para vender» y mira los precios por mayor.",
  `Surte tu pedido hasta ${formatoCOP(MINIMO_PRIMERA_COMPRA)}, mezclando referencias.`,
  "Envíalo por WhatsApp: te confirman existencias y total.",
  "Paga y recíbelo en Pasto o en tu ciudad.",
];

/**
 * Franja mayorista (dirección: «mosaic of unlike tiles»): cada baldosa trae una cosa distinta,
 * el título, una foto, la cifra del mínimo, los cuatro pasos y la barra para probar.
 */
export function FranjaMayorista({ foto }: { foto: Tarjeta }) {
  return (
    <section id="por-mayor" aria-labelledby="titulo-mayor" className="marco mt-28 scroll-mt-6 sm:mt-40">
      <div data-entra className="grid grid-cols-2 gap-1.5 lg:auto-rows-[minmax(6rem,auto)] lg:grid-cols-12 lg:gap-2">
        <div data-entra className="col-span-2 bg-fondo-hondo p-6 lg:col-[7/10] lg:row-[1/3]">
          <h2 data-lineas id="titulo-mayor" className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold">
            Compra por mayor
          </h2>
        </div>
        <Link
          href={`/producto/${foto.slug}`}
          className="relative col-span-2 block aspect-[4/3] overflow-hidden bg-cielo lg:col-[1/7] lg:row-[1/6] lg:aspect-auto"
        >
          {foto.foto && (
            // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
            <img
              src={srcFoto(foto.foto.base, 800)}
              srcSet={srcSetFoto(foto.foto.base)}
              sizes="(min-width: 1024px) 45vw, 100vw"
              width={800}
              height={1000}
              alt={`${foto.nombre}, referencia ${foto.ref}`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-contain"
            />
          )}
        </Link>
        <p className="col-span-2 bg-rosa p-6 text-[clamp(1.375rem,1.7vw,1.5rem)] leading-snug font-medium lg:col-[10/13] lg:row-[1/3]">
          Los precios por mayor se ven en todo el sitio, sin registrarte.
        </p>
        <div className="col-span-2 flex flex-col justify-between bg-menta p-6 lg:col-[7/13] lg:row-[3/6]">
          <p className="cifras font-titular text-[clamp(2.75rem,13vw,4rem)] lg:text-[clamp(3rem,5.5vw,6rem)] leading-none font-semibold tracking-[-0.03em]">
            {formatoCOP(MINIMO_PRIMERA_COMPRA)}
          </p>
          <p className="mt-4 max-w-[34ch] text-base">
            Primera compra surtida para precio por mayor. Desde la segunda, {formatoCOP(MINIMO_RECOMPRA)}.{" "}
            <Link href="/mayoristas" className="font-semibold underline underline-offset-4 hover:text-beso-hondo">
              Cómo comprar por mayor
            </Link>
          </p>
        </div>
        <ol className="col-span-2 bg-fondo-hondo p-6 text-base lg:col-[1/7] lg:row-[6/9] lg:text-xl">
          {PASOS.map((p) => (
            <li key={p} className="mt-2 first:mt-0">
              {p}
            </li>
          ))}
        </ol>
        <div className="col-span-2 bg-crema p-6 lg:col-[7/13] lg:row-[6/9]">
          <BarraDemo />
        </div>
      </div>
    </section>
  );
}
