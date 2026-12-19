import Link from "next/link";
import { MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";
import type { Tarjeta } from "@/lib/tarjeta";
import { BarraDemo } from "./BarraDemo";
import { EscenaPedido, type LineaEscena } from "./EscenaPedido";
import { Imagen } from "@/components/Imagen";

const PASOS = [
  "Pon «Compro para vender» y mira los precios por mayor.",
  `Surte tu pedido hasta ${formatoCOP(MINIMO_PRIMERA_COMPRA)}, mezclando referencias.`,
  "Envíalo por WhatsApp: te confirman existencias y total.",
  "Paga y recíbelo en Pasto o en tu ciudad.",
];

type Props = {
  foto: Tarjeta;
  surtido: { nombre: string; slug: string; lineas: LineaEscena[] };
};

/**
 * Franja mayorista: abre con la escena «El pedido se llena» (los pasos y un surtido real que llena
 * la bolsa) y sigue con un mosaico de baldosas distintas (dirección «mosaic of unlike tiles»): una
 * foto, los precios sin registro, la cifra del mínimo y la barra para probar. En el celular (R10.2) el
 * mosaico se aprieta: sin la foto, y los precios sin registro van dentro de la baldosa del mínimo.
 */
export function FranjaMayorista({ foto, surtido }: Props) {
  return (
    <section id="por-mayor" aria-labelledby="titulo-mayor" className="mt-16 scroll-mt-6 sm:mt-40">
      <EscenaPedido
        pasos={PASOS}
        lineas={surtido.lineas}
        minimo={MINIMO_PRIMERA_COMPRA}
        surtido={{ nombre: surtido.nombre, href: `/kits#${surtido.slug}` }}
      />
      <div data-entra className="marco mt-1.5 grid grid-cols-2 gap-1.5 lg:mt-2 lg:grid-cols-12 lg:gap-2">
        <Link
          href={`/producto/${foto.slug}`}
          className="relative col-span-2 block aspect-[4/3] overflow-hidden bg-escena max-md:hidden lg:col-[1/6] lg:row-[1/3] lg:aspect-auto"
        >
          {foto.foto && (
            <Imagen
              base={foto.foto.base}
              ancho={800}
              sizes="(min-width: 1024px) 38vw, 100vw"
              width={800}
              height={1000}
              alt={`${foto.nombre}, referencia ${foto.ref}`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-contain"
            />
          )}
        </Link>
        <p className="col-span-2 bg-rosa p-6 text-[clamp(1.375rem,1.7vw,1.5rem)] leading-snug font-medium max-md:hidden lg:col-[6/9] lg:row-[2]">
          Los precios por mayor se ven en todo el sitio, sin registrarte.
        </p>
        <div className="col-span-2 flex flex-col justify-between bg-hueso p-6 max-md:bg-rosa lg:col-[6/13] lg:row-[1] lg:min-h-[20rem]">
          <p className="cifras font-titular text-[clamp(2.75rem,13vw,4rem)] lg:text-[clamp(3rem,5.5vw,6rem)] leading-none">
            {formatoCOP(MINIMO_PRIMERA_COMPRA)}
          </p>
          <p className="mt-4 max-w-[21.79em] text-base">
            <span className="md:hidden">Los precios por mayor se ven en todo el sitio, sin registrarte. </span>
            Primera compra surtida para precio por mayor. Desde la segunda, {formatoCOP(MINIMO_RECOMPRA)}.{" "}
            <Link href="/mayoristas" className="font-semibold underline underline-offset-4 hover:text-beso-hondo">
              Cómo comprar por mayor
            </Link>
          </p>
        </div>
        <div className="col-span-2 bg-fondo-hondo p-6 lg:col-[9/13] lg:row-[2]">
          <BarraDemo />
        </div>
      </div>
    </section>
  );
}
