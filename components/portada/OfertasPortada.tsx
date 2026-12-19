import Link from "next/link";
import { formatoCOP, precioDetalDesdeMayor } from "@/lib/precios";
import type { PromoCantidad } from "@/lib/pedido";
import type { Tarjeta } from "@/lib/tarjeta";
import { TarjetaProducto } from "@/components/TarjetaProducto";

export interface Oferta {
  t: Tarjeta;
  promo?: PromoCantidad;
  descripcion: string;
}

/** Lo que dice cada oferta en cada modo: precio de ahora y por qué es oferta. */
export function DetalleOferta({ t, promo }: { t: Tarjeta; promo?: PromoCantidad }) {
  if (promo) {
    const bloqueDetal = precioDetalDesdeMayor(promo.precio);
    return (
      <>
        <span className="solo-detal">
          {promo.unidades} por {formatoCOP(bloqueDetal)} en vez de <span className="tachado">{formatoCOP(promo.unidades * t.detal)}</span>
        </span>
        <span className="solo-mayor">
          {promo.unidades} por {formatoCOP(promo.precio)} en vez de <span className="tachado">{formatoCOP(promo.unidades * t.mayor)}</span>
        </span>
      </>
    );
  }
  if (!t.antes) return null;
  return (
    <>
      <span className="solo-detal">
        Antes <span className="tachado">{formatoCOP(t.antes.detal)}</span>: ahorras {formatoCOP(t.antes.detal - t.detal)}
      </span>
      <span className="solo-mayor">
        Antes <span className="tachado">{formatoCOP(t.antes.mayor)}</span>: ahorras {formatoCOP(t.antes.mayor - t.mayor)}
      </span>
    </>
  );
}

/**
 * Ofertas del catálogo (R9.5, PLAN-R9 §6: «las ofertas en rejilla»): la misma baldosa de vitrina
 * del catálogo, con la etiqueta «Oferta −N %» en beso y el precio de antes tachado, y debajo el
 * ahorro o la promoción por cantidad. En el celular (PLAN-R8 §C) es un carrusel.
 */
export function OfertasPortada({ ofertas }: { ofertas: Oferta[] }) {
  return (
    <section data-entra aria-labelledby="titulo-ofertas" className="marco mt-16 sm:mt-40">
      <div data-entra className="flex items-baseline justify-between gap-6">
        <h2 data-lineas id="titulo-ofertas" className="text-titular-2">
          Ofertas del catálogo
        </h2>
        <Link href="/ofertas" className="cifras inline-flex min-h-11 shrink-0 items-center text-base font-semibold underline hover:text-beso">
          Ver las {ofertas.length} ofertas
        </Link>
      </div>
      <ul
        data-entra="baldosas"
        className="carrusel-movil mt-8 md:mt-10 md:grid md:grid-cols-3 md:gap-x-4 md:gap-y-10 lg:grid-cols-5"
      >
        {ofertas.map(({ t, promo }) => (
          <li key={t.ref} className="flex flex-col">
            <TarjetaProducto t={t} titulo="h3" sizes="(min-width: 1024px) 18vw, (min-width: 768px) 30vw, 64vw" />
            <p className="cifras mt-1 text-sm font-semibold text-beso-hondo">
              <DetalleOferta t={t} promo={promo} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
