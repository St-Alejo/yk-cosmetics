import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { ESCENA, etiquetaTonos, nombreFoto, porcentajeOferta, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { AgregarTarjeta } from "./bolsa/AgregarTarjeta";
import { EnlaceBaldosa } from "./EnlaceBaldosa";
import { FotoProducto, encuadreFoto } from "./FotoProducto";
import { Imagen } from "./Imagen";
import { PrecioTarjeta } from "./Precio";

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
 * Un «espécimen» en la vitrina (R9.3, PLAN-R9 §3 y §4): el producto sobre la escena común y,
 * debajo, la marca, el nombre, el precio con su ahorro por mayor y la referencia. El enlace a la
 * ficha lleva la foto y el nombre; «Agregar», «Ver foto real» y la referencia que se copia van
 * aparte, en una capa encima de la escena, porque son botones.
 *
 * Con ratón, al pasar el puntero la cámara se acerca a 1,055 desde el suelo, una franja de luz
 * cruza la silueta (components/Vitrina.tsx), sube la barra «Agregar a la bolsa» y baja «Ver foto
 * real». En el celular queda el «+» de siempre. El precio baja hasta el pie de la tarjeta (crece
 * dentro de un `li` en columna), así los precios de una fila quedan parejos.
 */
export function TarjetaProducto({ t, prioridad = false, sizes = SIZES, titulo: Titulo = "h2", morph = true, dormida = false }: Props) {
  const conSegunda = !!t.foto2 && !dormida;
  const foto = (
    <div data-foto className={`relative aspect-[4/5] overflow-hidden ${ESCENA}`}>
      <div data-camara className="camara absolute inset-0">
        {conSegunda && t.foto2 && (
          // Sin src: Vitrina la pide al primer paso del ratón (ver ese archivo).
          <Imagen
            base={t.foto2.base}
            diferida
            data-foto2
            sizes={sizes}
            width={800}
            height={1000}
            alt=""
            decoding="async"
            className={`absolute ${encuadreFoto(t.foto2.nivel)}`}
          />
        )}
        <FotoProducto foto={t.foto} alt="" sizes={sizes} prioridad={prioridad} className={conSegunda ? "foto-uno" : ""} />
        {/* La luz recorre la silueta recortada; la foto real a sangre no tiene silueta. */}
        {t.foto?.nivel === 1 && !dormida && <span aria-hidden data-brillo className="brillo" />}
      </div>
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
      {/* Encima de la escena y recortada a ella: la barra «Agregar» sube desde su pie. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5] overflow-hidden">
        {conSegunda && (
          // Lo prende y apaga Vitrina (un solo oyente para todo el sitio): sin JavaScript no se muestra.
          <button type="button" data-ver-real aria-pressed="false" className="ver-real pointer-events-auto">
            {t.estudio ? "Ver foto real" : "Ver otra foto"}
            <span className="sr-only"> de {t.nombre}</span>
          </button>
        )}
        <AgregarTarjeta t={t} barra className="pointer-events-auto absolute right-2 bottom-2" />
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
          <li className={`${clase} py-6 sm:py-3`} data-tanda={n >= mostrar ? "" : undefined}>
            {franja.nodo}
          </li>
        </ViewTransition>,
      );
    }
  });
  return (
    <ul
      data-entra="baldosas"
      className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
    >
      {hijos}
    </ul>
  );
}
