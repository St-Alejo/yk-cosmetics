import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { etiquetaTonos, fondoBaldosa, nombreFoto, porcentajeOferta, rutaProducto, srcFoto, srcSetFoto, type Tarjeta } from "@/lib/tarjeta";
import { AgregarTarjeta } from "./bolsa/AgregarTarjeta";
import { EnlaceBaldosa } from "./EnlaceBaldosa";
import { FotoProducto, encuadreFoto } from "./FotoProducto";
import { PrecioTarjeta } from "./Precio";
import { SegundaFoto } from "./SegundaFoto";

interface Props {
  t: Tarjeta;
  prioridad?: boolean;
  sizes?: string;
  titulo?: "h2" | "h3";
  /**
   * La foto se transforma en la de la ficha al abrirla (desde la rejilla, las filas de la
   * portada, ofertas y kits). En las filas de la propia ficha no, para que la foto de la
   * ficha que se deja no vuele hacia una baldosa de abajo.
   */
  morph?: boolean;
  /**
   * Baldosa de una tanda que aún no se pidió (Rejilla, `mostrar`): está oculta con JavaScript
   * y solo sirve para que el enlace siga en el HTML. Va sin los controles que necesitan
   * JavaScript (el «+», la referencia que se copia, la segunda foto) y con un `<a>` simple, así
   * la página no hidrata cien botones que nadie ve. Al pedir su tanda se vuelve una tarjeta entera.
   */
  dormida?: boolean;
}

/** 2 columnas en el celular, 3 desde 768 px, 4 desde 1280 y 5 desde 1536 (Rejilla). */
const SIZES = "(min-width: 1536px) 18vw, (min-width: 1280px) 23vw, (min-width: 768px) 31vw, 48vw";

/**
 * Un «espécimen»: el producto solo sobre su baldosa, y debajo, fuera del color, la marca, el
 * nombre, el precio y la referencia (dirección de arte, PLAN §4). El enlace a la ficha lleva
 * la foto y el nombre; el «+» y la referencia que se copia van al lado, porque son botones.
 * El precio baja hasta el pie de la tarjeta (crece dentro de un `li` en columna), así los
 * precios de una fila quedan parejos.
 */
export function TarjetaProducto({ t, prioridad = false, sizes = SIZES, titulo: Titulo = "h2", morph = true, dormida = false }: Props) {
  const foto = (
    <div data-foto className={`relative aspect-[4/5] overflow-hidden ${fondoBaldosa(t.ref, t.foto)}`}>
      {t.foto2 && !dormida && (
        // Sin src: SegundaFoto la pide al primer paso del ratón (ver ese archivo).
        // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
        <img
          data-foto2
          data-src={srcFoto(t.foto2.base, 400)}
          data-srcset={srcSetFoto(t.foto2.base)}
          sizes={sizes}
          width={800}
          height={1000}
          alt=""
          decoding="async"
          className={`absolute ${encuadreFoto(t.foto2.nivel)}`}
        />
      )}
      <FotoProducto
        foto={t.foto}
        alt=""
        sizes={sizes}
        prioridad={prioridad}
        className={
          t.foto2 && !dormida
            ? "foto-uno transition-opacity duration-300 motion-reduce:transition-none"
            : "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
        }
      />
    </div>
  );
  const texto = (
    <div className="pt-3">
      {t.marca && <p className="versalitas text-[0.9375rem] leading-tight text-tinta-suave">{t.marca}</p>}
      <Titulo className="line-clamp-2 font-texto text-base leading-snug font-medium tracking-normal text-pretty group-hover:underline">
        {t.nombre}
      </Titulo>
      <Etiquetas t={t} />
    </div>
  );
  const clase = "group relative flex flex-col outline-offset-4";
  if (dormida) {
    return (
      <div data-tarjeta className="relative flex grow flex-col">
        <a href={rutaProducto(t.slug)} className={clase}>
          {foto}
          {texto}
        </a>
        <div className="mt-auto">
          <PrecioTarjeta t={t} dormida />
        </div>
      </div>
    );
  }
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
  return (
    <div data-tarjeta className="relative flex grow flex-col">
      {enlace}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5]">
        <AgregarTarjeta t={t} className="pointer-events-auto absolute right-2 bottom-2" />
      </div>
      <div className="mt-auto">
        <PrecioTarjeta t={t} />
      </div>
    </div>
  );
}

/**
 * Lo que distingue a un producto de un vistazo, arriba a la izquierda de la foto. Va dentro
 * del enlace pero después del nombre, para que el lector de pantalla diga primero qué es.
 */
function Etiquetas({ t }: { t: Tarjeta }) {
  const oferta = porcentajeOferta(t);
  const tonos = etiquetaTonos(t);
  if (oferta === null && !t.kit && !tonos) return null;
  return (
    <span className="absolute top-2 left-2 flex flex-col items-start gap-1 text-sm leading-6 font-semibold">
      {oferta !== null && <span className="cifras bg-beso px-2 text-white">Oferta −{oferta} %</span>}
      {t.kit && <span className="bg-tinta px-2 text-fondo">Kit</span>}
      {tonos && <span className="cifras bg-fondo px-2 text-tinta">{tonos}</span>}
    </span>
  );
}

export interface Franja {
  clave: string;
  nodo: ReactNode;
}

/**
 * Rejilla del catálogo: 2, 3, 4 o 5 columnas, todas las baldosas iguales. Cada 12 productos
 * puede ir una franja editorial a todo el ancho (components/FranjaRejilla.tsx); 12 llena filas
 * enteras con 2, 3 y 4 columnas. Con 5 la franja va cada 15, así nunca queda un hueco: las dos
 * copias están en el HTML y el CSS muestra la que corresponde al ancho.
 *
 * Con `mostrar`, las baldosas de ahí en adelante (y sus franjas) llevan `data-tanda`: siguen en
 * el HTML con su enlace, pero con JavaScript no se ven hasta pedir la tanda siguiente
 * (components/Catalogo.tsx, globals.css). Sin JavaScript se ven todas.
 */
export function Rejilla({
  items,
  titulo = "h2",
  franjas = [],
  mostrar = Number.POSITIVE_INFINITY,
}: {
  items: Tarjeta[];
  titulo?: "h2" | "h3";
  franjas?: Franja[];
  mostrar?: number;
}) {
  const hijos: ReactNode[] = [];
  items.forEach((t, i) => {
    hijos.push(
      // Al filtrar (transición «filtro», components/Catalogo.tsx) las baldosas que quedan
      // se reacomodan, las nuevas aparecen y las que sobran se desvanecen.
      <ViewTransition
        key={t.ref}
        update={{ filtro: "reacomoda", default: "none" }}
        enter={{ filtro: "entra", default: "none" }}
        exit={{ filtro: "sale", default: "none" }}
        default="none"
      >
        <li className="flex flex-col" data-i={i} data-tanda={i >= mostrar ? "" : undefined}>
          <TarjetaProducto t={t} prioridad={i < 3} titulo={titulo} dormida={i >= mostrar} />
        </li>
      </ViewTransition>,
    );
    const n = i + 1;
    if (n >= items.length) return;
    for (const [cada, clase] of [
      [12, "col-span-full 2xl:hidden"],
      [15, "col-span-full hidden 2xl:block"],
    ] as const) {
      const franja = n % cada === 0 ? franjas[n / cada - 1] : undefined;
      if (!franja) continue;
      hijos.push(
        <ViewTransition
          key={`${franja.clave}-${cada}`}
          enter={{ filtro: "entra", default: "none" }}
          exit={{ filtro: "sale", default: "none" }}
          default="none"
        >
          <li className={`${clase} py-3`} data-tanda={n >= mostrar ? "" : undefined}>
            {franja.nodo}
          </li>
        </ViewTransition>,
      );
    }
  });
  return (
    <>
      <ul
        data-entra="baldosas"
        className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
      >
        {hijos}
      </ul>
      <SegundaFoto />
    </>
  );
}
