import Link from "next/link";
import { Suspense } from "react";
import type { Categoria, Subcategoria } from "@/lib/catalogo";
import { rutaSeccion } from "@/lib/indice";
import { INTRO_CATEGORIA, introSubcategoria } from "@/lib/textos";
import type { Tarjeta } from "@/lib/tarjeta";
import { Catalogo, VistaCatalogo } from "./Catalogo";
import { BarraPedido } from "./bolsa/BarraPedido";
import { franjasSeccion } from "./FranjaRejilla";
import { InterruptorModo } from "./InterruptorModo";
import { Migas } from "./Migas";

interface Props {
  categoria: Categoria;
  subcategoria: Subcategoria | null;
  items: Tarjeta[];
}

/** Página de una categoría o de una de sus secciones: título, secciones y catálogo filtrable. */
export function VistaSeccion({ categoria, subcategoria, items }: Props) {
  const titulo = subcategoria?.nombre ?? categoria.nombre;
  const intro = subcategoria
    ? introSubcategoria(subcategoria.nombre, categoria.nombre, subcategoria.productos)
    : INTRO_CATEGORIA[categoria.slug];
  const secciones = categoria.subcategorias.filter((s) => s.slug !== categoria.slug);
  const franjas = franjasSeccion(items);
  const pasos = [
    { nombre: "Inicio", href: "/" },
    { nombre: categoria.nombre, href: rutaSeccion(categoria.slug) },
    ...(subcategoria ? [{ nombre: subcategoria.nombre, href: rutaSeccion(categoria.slug, subcategoria.slug) }] : []),
  ];

  return (
    <div className="marco pt-4 sm:pt-8">
      <Migas pasos={pasos} />
      <div className="mt-3 grid gap-x-12 gap-y-3 sm:mt-5 sm:gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end">
        <h1 className="text-[2.25rem] sm:text-[clamp(2.5rem,7.5vw,6rem)]">{titulo}</h1>
        {intro && <p className="max-w-md text-base sm:text-lg lg:pb-2">{intro}</p>}
        {/* En el celular el interruptor de precios baja de la cabecera al contenido (PLAN-R8 §C). */}
        <div className="flex items-center gap-3 md:hidden">
          <span aria-hidden className="text-base text-tinta-suave">
            Precios
          </span>
          <InterruptorModo grupo="modo-compra-contenido" />
        </div>
      </div>

      {secciones.length > 1 && (
        <nav aria-label={`Secciones de ${categoria.nombre}`} className="mt-5 sm:mt-8">
          <ul className="-mx-[var(--margen)] flex gap-2 overflow-x-auto px-[var(--margen)] pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            <ChipSeccion href={rutaSeccion(categoria.slug)} activa={!subcategoria} n={categoria.productos}>
              Todo
            </ChipSeccion>
            {secciones.map((s) => (
              <ChipSeccion
                key={s.slug}
                href={rutaSeccion(categoria.slug, s.slug)}
                activa={subcategoria?.slug === s.slug}
                n={s.productos}
              >
                {s.nombre}
              </ChipSeccion>
            ))}
          </ul>
        </nav>
      )}

      <div className="mt-4 sm:mt-10">
        <Suspense fallback={<VistaCatalogo items={items} franjas={franjas} />}>
          <Catalogo items={items} franjas={franjas} />
        </Suspense>
      </div>
      <BarraPedido />
    </div>
  );
}

function ChipSeccion({
  href,
  activa,
  n,
  children,
}: {
  href: string;
  activa: boolean;
  n: number;
  children: React.ReactNode;
}) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        aria-current={activa ? "page" : undefined}
        className={`flex min-h-11 items-center gap-2 px-4 text-base font-medium whitespace-nowrap transition-colors ${activa ? "bg-tinta text-fondo" : "bg-fondo-hondo hover:bg-rosa"}`}
      >
        {children}
        <span className={`cifras text-sm ${activa ? "text-fondo/80" : "text-tinta-suave"}`}>{n}</span>
      </Link>
    </li>
  );
}
