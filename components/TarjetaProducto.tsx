import Link from "next/link";
import { baldosa, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { FotoProducto } from "./FotoProducto";
import { PrecioTarjeta } from "./Precio";

interface Props {
  t: Tarjeta;
  /** Baldosa doble (2 × 2): una de cada nueve en la rejilla. */
  grande?: boolean;
  prioridad?: boolean;
  sizes?: string;
  titulo?: "h2" | "h3";
}

const SIZES = "(min-width: 1536px) 20vw, (min-width: 768px) 30vw, 50vw";
const SIZES_GRANDE = "(min-width: 1536px) 40vw, (min-width: 768px) 60vw, 100vw";

/**
 * Un «espécimen»: el producto solo sobre su baldosa, y debajo, fuera del color,
 * nombre, precio y referencia (dirección de arte, PLAN §4).
 */
export function TarjetaProducto({ t, grande = false, prioridad = false, sizes, titulo: Titulo = "h2" }: Props) {
  return (
    <Link href={rutaProducto(t.slug)} className="group relative flex h-full flex-col outline-offset-4">
      <div
        className={`relative overflow-hidden ${baldosa(t.ref)} ${grande ? "aspect-square md:aspect-auto md:min-h-0 md:flex-1" : "aspect-[4/5]"}`}
      >
        <FotoProducto
          foto={t.foto}
          alt=""
          sizes={sizes ?? (grande ? SIZES_GRANDE : SIZES)}
          prioridad={prioridad}
          className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </div>
      <div className="pt-3">
        <Titulo
          className={`font-texto font-medium tracking-normal text-pretty group-hover:underline ${grande ? "text-xl leading-tight" : "line-clamp-2 text-base leading-snug"}`}
        >
          {t.nombre}
        </Titulo>
        <PrecioTarjeta t={t} />
      </div>
    </Link>
  );
}

/**
 * Rejilla del catálogo. 2, 3 o 4 columnas; la primera de cada nueve va doble. Con 1 doble
 * (4 celdas) + 8 sencillas = 12 celdas, el bloque llena justo 3 o 4 columnas; en el celular
 * la doble ocupa una fila entera (2 + 8 = 10 celdas). Nunca deja huecos ni cambia el orden.
 */
export function Rejilla({ items, titulo = "h2" }: { items: Tarjeta[]; titulo?: "h2" | "h3" }) {
  const conGrandes = items.length >= 9;
  return (
    <ul data-entra="baldosas" className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-3 2xl:grid-cols-4">
      {items.map((t, i) => {
        const grande = conGrandes && i % 9 === 0;
        return (
          <li key={t.ref} className={grande ? "col-span-2 md:row-span-2" : undefined}>
            <TarjetaProducto t={t} grande={grande} prioridad={i < 3} titulo={titulo} />
          </li>
        );
      })}
    </ul>
  );
}
