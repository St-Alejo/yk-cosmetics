import type { Metadata } from "next";
import Link from "next/link";
import { Migas } from "@/components/Migas";
import { BarraPedido } from "@/components/bolsa/BarraPedido";
import { DetalleOferta } from "@/components/portada/OfertasPortada";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { enlaceWhatsApp } from "@/lib/contacto";
import { REF_PROMO, ofertas } from "@/lib/portada";
import { formatoCOP, precioDetalDesdeMayor } from "@/lib/precios";
import { rutaProducto, srcFoto, srcSetFoto } from "@/lib/tarjeta";
import { TitularLineas } from "@/components/TitularLineas";
import { Pagina } from "@/components/Pagina";
import { Rueda } from "@/components/Rueda";

export const metadata: Metadata = {
  title: "Ofertas del catálogo",
  description:
    "Ofertas del catálogo vigente de YK Cosmetics en Pasto: labial rojo 2 en 1, perfume en crema, primer y tintas con precio rebajado, y mascarillas surtidas por cantidad.",
  alternates: { canonical: "/ofertas" },
};

export default function PaginaOfertas() {
  const todas = ofertas();
  const rebajadas = todas.filter((o) => o.t.ref !== REF_PROMO);
  const promo = todas.find((o) => o.t.ref === REF_PROMO);

  return (
    <Pagina>
      <div className="marco pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Ofertas", href: "/ofertas" },
          ]}
        />
        <h1 className="titular-lineas mt-6 text-[clamp(2.25rem,6vw,4.5rem)] font-semibold">
          <TitularLineas partes={["Ofertas", "del catálogo"]} />
        </h1>
        <p className="mt-5 max-w-[38.46em] text-lg">
          Las rebajas que trae el catálogo vigente de YK, con el precio de antes a la vista. Se confirman por WhatsApp
          según existencias.
        </p>
        <a
          href={enlaceWhatsApp("Hola, quiero saber qué ofertas del catálogo tienen disponibles hoy.")}
          className="mt-8 inline-flex min-h-14 items-center bg-beso px-7 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo"
        >
          <Rueda>Preguntar por las ofertas</Rueda>
        </a>

        <ul data-entra="baldosas" className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 lg:grid-cols-4">
          {rebajadas.map(({ t }, i) => (
            <li key={t.ref} className="flex flex-col">
              <TarjetaProducto t={t} prioridad={i < 2} />
              <p className="cifras mt-1 text-sm font-semibold text-beso-hondo">
                <DetalleOferta t={t} />
              </p>
            </li>
          ))}
        </ul>

        {promo?.promo && (
          <section data-entra aria-labelledby="titulo-promo" className="mt-24 grid gap-8 bg-rosa-claro lg:grid-cols-12">
            <Link href={rutaProducto(promo.t.slug)} className="relative block aspect-[4/3] overflow-hidden lg:col-span-6 lg:aspect-auto lg:min-h-[28rem]">
              {promo.t.foto && (
                // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
                <img
                  src={srcFoto(promo.t.foto.base, 800)}
                  srcSet={srcSetFoto(promo.t.foto.base)}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  width={800}
                  height={1000}
                  alt={promo.t.nombre}
                  loading="lazy"
                  className="respira absolute inset-0 h-full w-full object-contain"
                />
              )}
            </Link>
            <div className="px-6 pb-10 lg:col-span-6 lg:py-14 lg:pr-12 lg:pl-0">
              <h2 id="titulo-promo" className="text-[clamp(1.875rem,3.5vw,3rem)] font-semibold">
                {promo.t.nombre}: {promo.promo.unidades} por{" "}
                <span className="solo-detal">{formatoCOP(precioDetalDesdeMayor(promo.promo.precio))}</span>
                <span className="solo-mayor">{formatoCOP(promo.promo.precio)}</span>
              </h2>
              <p className="cifras mt-5 text-lg font-semibold text-beso-hondo">
                <DetalleOferta t={promo.t} promo={promo.promo} />
              </p>
              <p className="mt-4 max-w-[30.77em]">
                {promo.descripcion} La promoción se cobra por bloque completo de {promo.promo.unidades}: si llevas {promo.promo.unidades * 2 + 5}, son 2
                bloques y 5 sueltas.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={enlaceWhatsApp(`Hola, quiero la promoción de ${promo.t.nombre} (${promo.t.ref}): ${promo.promo.texto}.`)}
                  className="inline-flex min-h-12 items-center bg-beso px-6 font-semibold text-white transition-colors hover:bg-beso-hondo"
                >
                  Pedir por WhatsApp
                </a>
                <Link
                  href={rutaProducto(promo.t.slug)}
                  className="inline-flex min-h-12 items-center px-2 font-semibold underline hover:text-beso-hondo"
                >
                  Ver el producto
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
      <BarraPedido />
    </Pagina>
  );
}
