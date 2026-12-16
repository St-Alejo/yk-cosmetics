import Link from "next/link";
import { Suspense } from "react";
import { categorias } from "@/lib/catalogo";
import { enlaceWhatsApp } from "@/lib/contacto";
import { Buscador, BuscadorEstatico } from "./Buscador";
import { BotonBolsa } from "./bolsa/BotonBolsa";
import { InterruptorModo } from "./InterruptorModo";
import { NavCategorias } from "./NavCategorias";

export function Cabecera() {
  const enlaces = categorias.map((c) => ({ slug: c.slug, nombre: c.nombre }));
  return (
    <header className="bg-fondo">
      <a
        href="#contenido"
        className="sr-only z-50 bg-tinta px-4 py-3 font-semibold text-fondo focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <div className="marco flex flex-wrap items-center gap-x-6 gap-y-3 pt-4 pb-3 md:flex-nowrap">
        <Link href="/" className="shrink-0" aria-label="YK Cosmetics, inicio">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG propio, sin optimizar */}
          <img src="/marca/yk-logo.svg" alt="" width={96} height={86} className="h-12 w-auto sm:h-14" />
        </Link>
        <div className="order-last w-full md:order-none md:max-w-2xl md:flex-1">
          <Suspense fallback={<BuscadorEstatico />}>
            <Buscador />
          </Suspense>
        </div>
        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <InterruptorModo />
          <BotonBolsa />
          <a
            href={enlaceWhatsApp()}
            className="hidden min-h-11 items-center font-semibold underline-offset-4 hover:text-beso hover:underline xl:flex"
          >
            WhatsApp 315 293 6008
          </a>
        </div>
      </div>
      <NavCategorias categorias={enlaces} />
    </header>
  );
}
