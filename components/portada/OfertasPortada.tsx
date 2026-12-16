import Link from "next/link";
import { formatoCOP, precioDetalDesdeMayor } from "@/lib/precios";
import type { PromoCantidad } from "@/lib/pedido";
import { fondoBaldosa, rutaProducto, srcFoto, type Tarjeta } from "@/lib/tarjeta";
import { encuadreFoto } from "../FotoProducto";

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
 * Ofertas del catálogo (dirección: «two-column menu, photo bullets»): cada oferta con su foto
 * pequeña donde iría la viñeta, el precio de ahora a la derecha y el ahorro en el color de acento.
 */
export function OfertasPortada({ ofertas }: { ofertas: Oferta[] }) {
  return (
    <section data-entra aria-labelledby="titulo-ofertas" className="marco mt-28 sm:mt-40">
      <div data-entra className="flex items-baseline justify-between gap-6">
        <h2 data-lineas id="titulo-ofertas" className="text-[clamp(2rem,8.5vw,3.125rem)] font-semibold lg:text-[clamp(2rem,3.4vw,3.125rem)]">
          Ofertas del catálogo
        </h2>
        <Link href="/ofertas" className="cifras shrink-0 text-base font-semibold underline hover:text-beso">
          {ofertas.length} ofertas
        </Link>
      </div>
      <ul data-entra="filas" className="mt-10 grid gap-x-16 gap-y-9 md:grid-cols-2">
        {ofertas.map(({ t, promo, descripcion }) => (
          <li key={t.ref}>
            <Link href={rutaProducto(t.slug)} className="group grid grid-cols-[3.5rem_1fr] gap-x-5 sm:grid-cols-[4rem_1fr]">
              <span className={`relative row-span-3 block aspect-[4/5] overflow-hidden ${fondoBaldosa(t.ref, t.foto)}`}>
                {t.foto && (
                  // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas
                  <img
                    src={srcFoto(t.foto.base, 400)}
                    width={800}
                    height={1000}
                    alt=""
                    loading="lazy"
                    className={`absolute ${encuadreFoto(t.foto.nivel)}`}
                  />
                )}
              </span>
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-lg font-semibold group-hover:underline">{t.nombre}</span>
                <span className="cifras shrink-0 text-lg font-semibold">
                  <span className="solo-detal">{formatoCOP(t.detal)}</span>
                  <span className="solo-mayor">{formatoCOP(t.mayor)}</span>
                </span>
              </span>
              {descripcion && <span className="mt-1 line-clamp-3 max-w-[24.36em] text-[0.9375rem] text-tinta-suave">{descripcion}</span>}
              <span className="cifras mt-1 text-[0.9375rem] font-semibold text-beso-hondo">
                <DetalleOferta t={t} promo={promo} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
