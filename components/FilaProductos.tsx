import Link from "next/link";
import { slugMarca as slug } from "@/lib/filtros";
import type { Tarjeta } from "@/lib/tarjeta";
import { TarjetaProducto } from "./TarjetaProducto";

interface Props {
  titulo: string;
  items: Tarjeta[];
  enlace?: { href: string; texto: string };
  /** false en la ficha: ver TarjetaProducto. */
  morph?: boolean;
}

/**
 * Fila de especímenes que se arrastra de lado; la última baldosa se corta en el borde. A 240 px
 * por baldosa, a 1440 px se ven cinco y media (con 256 asomaba una tira de 48 px con texto pegado al
 * borde) y a 1920 px, seis y media.
 */
export function FilaProductos({ titulo, items, enlace, morph = true }: Props) {
  const id = `fila-${slug(titulo)}`;
  return (
    <section data-entra className="mt-16 sm:mt-24" aria-labelledby={id}>
      <div data-entra className="marco flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 data-lineas id={id} className="text-[clamp(1.875rem,3.5vw,2.75rem)]">
          {titulo}
        </h2>
        {enlace && (
          <Link href={enlace.href} className="cifras inline-flex min-h-11 items-center text-base font-semibold underline hover:text-beso">
            {enlace.texto}
          </Link>
        )}
      </div>
      <ul data-entra="baldosas" className="fila mt-6 gap-3 pb-4 sm:gap-4">
        {items.map((t) => (
          <li key={t.ref} className="flex w-[42vw] flex-col sm:w-56 lg:w-60">
            <TarjetaProducto t={t} titulo="h3" morph={morph} sizes="(min-width: 1024px) 240px, (min-width: 640px) 224px, 42vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
