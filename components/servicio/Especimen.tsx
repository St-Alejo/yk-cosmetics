import Link from "next/link";
import { ESCENA, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { FotoProducto } from "../FotoProducto";

interface Props {
  t: Tarjeta;
  sizes: string;
  prioridad?: boolean;
  className?: string;
}

/** Un producto como espécimen (PLAN §4): solo, sobre la escena de la vitrina, con el código a la vista. */
export function Especimen({ t, sizes, prioridad = false, className = "" }: Props) {
  return (
    <Link
      href={rutaProducto(t.slug)}
      className={`group relative block overflow-hidden ${ESCENA} ${className}`}
      aria-label={`${t.nombre}, referencia ${t.ref}`}
    >
      <FotoProducto
        foto={t.foto}
        alt=""
        sizes={sizes}
        prioridad={prioridad}
        className="transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <span aria-hidden className="cifras absolute bottom-2 left-2 bg-fondo px-2 py-0.5 text-[0.9375rem] font-semibold">
        {t.ref}
      </span>
    </Link>
  );
}
