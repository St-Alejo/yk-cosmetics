import Link from "next/link";
import { INSTAGRAM } from "@/lib/contacto";
import { BALDOSAS } from "@/lib/tarjeta";

/**
 * Prueba honesta (dirección: «large marks on tiles»): las marcas que trae el catálogo, con
 * cuántas referencias tiene cada una, y las clientas reales en Instagram. Sin testimonios
 * inventados (PLAN §3.1).
 */
export function MarcasPortada({
  marcas,
}: {
  marcas: { nombre: string; productos: number }[];
}) {
  return (
    <section aria-labelledby="titulo-marcas" className="marco mt-28 sm:mt-40">
      <div data-entra className="grid grid-cols-2 gap-1.5 lg:grid-cols-4 lg:gap-2">
        <div data-entra className="col-span-2 flex min-h-30 flex-col justify-between bg-beso p-6 text-fondo lg:aspect-[3/1] lg:min-h-0">
          <h2
            data-lineas
            id="titulo-marcas"
            className="text-[clamp(1.875rem,3vw,3rem)] font-semibold"
          >
            Las marcas de la casa
          </h2>
          <p className="mt-3 text-base">
            Las que tienen más referencias en el catálogo de YK.
          </p>
        </div>
        <ul data-entra="baldosas" className="contents">
          {marcas.map((m, i) => (
            <li key={m.nombre}>
              <Link
                href={`/buscar?q=${encodeURIComponent(m.nombre)}`}
                className={`flex aspect-[3/2] flex-col gap-1 p-4 lg:justify-between transition-colors hover:bg-rosa sm:p-6 ${BALDOSAS[(i + 1) % BALDOSAS.length]}`}
              >
                <span className="text-[clamp(1.25rem,5vw,2rem)] leading-tight font-bold lg:text-[clamp(1.5rem,2.2vw,2rem)]">
                  {m.nombre}
                </span>
                <span className="cifras text-base">
                  {m.productos} referencias
                </span>
              </Link>
            </li>
          ))}
          <li>
            <a
              href={INSTAGRAM}
              className="flex aspect-[3/2] flex-col justify-between bg-tinta p-4 text-fondo transition-colors hover:bg-beso-hondo sm:p-6"
            >
              <span className="text-[clamp(1.25rem,5vw,2rem)] leading-tight font-bold lg:text-[clamp(1.5rem,2.2vw,2rem)]">
                Lindas clientas
              </span>
              <span className="text-base underline">
                Sus fotos, en @ykcosmetics01
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
