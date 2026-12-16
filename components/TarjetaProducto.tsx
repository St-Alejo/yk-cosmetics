import Link from "next/link";
import { ViewTransition } from "react";
import { baldosa, nombreFoto, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { AgregarTarjeta } from "./bolsa/AgregarTarjeta";
import { EnlaceBaldosa } from "./EnlaceBaldosa";
import { FotoProducto } from "./FotoProducto";
import { PrecioTarjeta } from "./Precio";

interface Props {
  t: Tarjeta;
  /** Baldosa doble (2 × 2): una de cada nueve en la rejilla. */
  grande?: boolean;
  prioridad?: boolean;
  sizes?: string;
  titulo?: "h2" | "h3";
  /**
   * La foto se transforma en la de la ficha al abrirla (desde la rejilla, las filas de la
   * portada, ofertas y kits). En las filas de la propia ficha no, para que la foto de la
   * ficha que se deja no vuele hacia una baldosa de abajo.
   */
  morph?: boolean;
}

const SIZES = "(min-width: 1536px) 20vw, (min-width: 768px) 30vw, 50vw";
const SIZES_GRANDE = "(min-width: 1536px) 40vw, (min-width: 768px) 60vw, 100vw";

/**
 * Un «espécimen»: el producto solo sobre su baldosa, y debajo, fuera del color,
 * nombre, precio y referencia (dirección de arte, PLAN §4).
 */
export function TarjetaProducto({
  t,
  grande = false,
  prioridad = false,
  sizes,
  titulo: Titulo = "h2",
  morph = true,
}: Props) {
  const foto = (
    <div
      data-foto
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
  );
  const clase = "group relative flex h-full flex-col outline-offset-4";
  const texto = (
    <div className="pt-3">
      <Titulo
        className={`font-texto font-medium tracking-normal text-pretty group-hover:underline ${grande ? "text-xl leading-tight" : "line-clamp-2 text-base leading-snug"}`}
      >
        {t.nombre}
      </Titulo>
      <PrecioTarjeta t={t} />
    </div>
  );
  // La foto de la baldosa tocada se transforma en la primera foto de la ficha (Galeria).
  const enlace = morph ? (
    <EnlaceBaldosa href={rutaProducto(t.slug)} nombre={nombreFoto(t.ref)} foto={foto} className={clase}>
      {texto}
    </EnlaceBaldosa>
  ) : (
    <Link href={rutaProducto(t.slug)} className={clase}>
      {foto}
      {texto}
    </Link>
  );
  // El «+» va al lado del enlace, no dentro (un botón dentro de un enlace no se puede usar con
  // el teclado ni con un lector de pantalla), sobre la esquina de abajo de la foto.
  return (
    <div data-tarjeta className="relative h-full">
      {enlace}
      {/* En la baldosa doble la foto estira hasta el texto: ahí el «+» va arriba. */}
      <div className={`pointer-events-none absolute inset-x-0 top-0 ${grande ? "aspect-square md:aspect-auto md:h-16" : "aspect-[4/5]"}`}>
        <AgregarTarjeta
          t={t}
          className={`pointer-events-auto absolute right-2 ${grande ? "bottom-2 md:top-2 md:bottom-auto" : "bottom-2"}`}
        />
      </div>
    </div>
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
          // Al filtrar (transición «filtro», components/Catalogo.tsx) las baldosas que quedan
          // se reacomodan, las nuevas aparecen y las que sobran se desvanecen.
          <ViewTransition
            key={t.ref}
            update={{ filtro: "reacomoda", default: "none" }}
            enter={{ filtro: "entra", default: "none" }}
            exit={{ filtro: "sale", default: "none" }}
            default="none"
          >
            <li className={grande ? "col-span-2 md:row-span-2" : undefined}>
              <TarjetaProducto t={t} grande={grande} prioridad={i < 3} titulo={titulo} />
            </li>
          </ViewTransition>
        );
      })}
    </ul>
  );
}
