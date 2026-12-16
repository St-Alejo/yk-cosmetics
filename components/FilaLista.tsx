import Link from "next/link";
import { formatoCOP, gananciaPorUnidad } from "@/lib/precios";
import { fondoBaldosa, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { AgregarTarjeta } from "./bolsa/AgregarTarjeta";
import { CopiarRef } from "./CopiarRef";
import { FotoProducto } from "./FotoProducto";

/**
 * Vista «Lista» de una sección (?vista=lista): para quien ya sabe qué quiere y surte por
 * referencia, como el pedido rápido pero dentro de la sección. Cada fila lleva la miniatura,
 * el nombre, la referencia que se copia, el precio del modo con lo que se gana, y la cantidad
 * (el mismo «+» de la rejilla, con su selector de tono).
 *
 * En el celular el precio y la referencia van bajo el nombre; desde 768 px cada dato tiene
 * su columna (la de la cantidad, de ancho fijo: el «+» y el «− n +» no corren las demás), para
 * recorrer la lista de arriba abajo.
 */
export function Lista({ items }: { items: Tarjeta[] }) {
  return (
    <ul data-lista className="flex flex-col gap-2">
      {items.map((t) => (
        <FilaLista key={t.ref} t={t} />
      ))}
    </ul>
  );
}

function FilaLista({ t }: { t: Tarjeta }) {
  const ruta = rutaProducto(t.slug);
  return (
    <li
      data-tarjeta
      className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 md:grid-cols-[4rem_minmax(0,1fr)_7rem_11rem_8.5rem] md:gap-x-6"
    >
      {/* La miniatura repite el enlace del nombre: fuera del orden del teclado y del lector. */}
      <Link href={ruta} tabIndex={-1} aria-hidden="true" className="row-span-2 md:row-span-1">
        <span data-foto className={`relative block aspect-[4/5] w-16 overflow-hidden ${fondoBaldosa(t.ref, t.foto)}`}>
          <FotoProducto foto={t.foto} alt="" sizes="64px" />
        </span>
      </Link>
      <div className="min-w-0 self-end md:self-center">
        {t.marca && <p className="versalitas text-sm leading-tight text-tinta-suave">{t.marca}</p>}
        <h2 className="font-texto text-base leading-snug font-medium tracking-normal">
          <Link href={ruta} className="line-clamp-2 hover:underline">
            {t.nombre}
          </Link>
        </h2>
      </div>
      <div className="col-start-2 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 self-start md:contents">
        <PrecioFila t={t} />
        <CopiarRef codigo={t.ref} pastilla className="md:col-start-3 md:row-start-1 md:justify-self-start" />
      </div>
      <AgregarTarjeta t={t} fondo="bg-fondo-hondo" className="col-start-3 row-span-2 row-start-1 justify-self-end md:col-start-5 md:row-span-1" />
    </li>
  );
}

/** El precio del modo y, debajo, el otro dato que importa: por mayor o lo que se gana. */
function PrecioFila({ t }: { t: Tarjeta }) {
  return (
    <p className="cifras text-base leading-snug md:col-start-4 md:row-start-1">
      <span className={`font-semibold ${t.antes ? "text-beso" : ""}`}>
        <span className="solo-detal">{formatoCOP(t.detal)}</span>
        <span className="solo-mayor">{formatoCOP(t.mayor)}</span>
      </span>
      {t.antes && (
        <s className="ml-2 text-sm text-tinta-suave [&>span]:line-through">
          <span className="sr-only">antes </span>
          <span className="solo-detal">{formatoCOP(t.antes.detal)}</span>
          <span className="solo-mayor">{formatoCOP(t.antes.mayor)}</span>
        </s>
      )}
      <span className="block text-sm text-tinta-suave">
        <span className="solo-detal">Por mayor {formatoCOP(t.mayor)}</span>
        <span className="solo-mayor">
          Ganas <strong className="font-semibold text-tinta">{formatoCOP(gananciaPorUnidad(t.mayor, t.detal))}</strong> c/u
        </span>
      </span>
    </p>
  );
}
