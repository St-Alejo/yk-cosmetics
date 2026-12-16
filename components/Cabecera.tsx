import Link from "next/link";
import { Suspense } from "react";
import { categorias, productosDe } from "@/lib/catalogo";
import { enlaceWhatsApp } from "@/lib/contacto";
import { BarraMovil } from "./BarraMovil";
import { Buscador, BuscadorEstatico } from "./Buscador";
import { BotonBolsa } from "./bolsa/BotonBolsa";
import { BotonBuscar } from "./BotonBuscar";
import { InterruptorModo } from "./InterruptorModo";
import { NavCategorias } from "./NavCategorias";

/**
 * Cabecera. En el celular (PLAN-R8 §C) es una fila fija de 56 px: logo, lupa y bolsa; el
 * buscador se despliega bajo ella, el interruptor de precios pasa a la hoja de «Categorías» y al
 * contenido, y abajo queda la barra al pulgar. Desde 768 px es la de siempre (app/celular.css).
 */
export function Cabecera() {
  const enlaces = categorias.map((c) => ({ slug: c.slug, nombre: c.nombre }));
  const conCuenta = categorias.map((c) => ({ ...c, productos: productosDe(c.slug).length }));
  return (
    <>
      <header className="cabecera bg-fondo">
        <a
          href="#contenido"
          className="sr-only z-50 bg-tinta px-4 py-3 font-semibold text-fondo focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
        >
          Saltar al contenido
        </a>
        <div className="marco relative flex min-h-14 flex-wrap items-center gap-x-6 md:flex-nowrap md:pt-4 md:pb-3">
          <Link href="/" className="flex min-h-11 shrink-0 items-center" aria-label="YK Cosmetics, inicio">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG propio, sin optimizar */}
            <img src="/marca/yk-logo.svg" alt="" width={96} height={86} className="h-10 w-auto md:h-14" />
          </Link>
          <div id="buscador-cabecera" className="buscador-cabecera md:max-w-2xl md:flex-1">
            <Suspense fallback={<BuscadorEstatico />}>
              <Buscador />
            </Suspense>
          </div>
          <div className="ml-auto flex items-center gap-1 md:gap-5">
            <BotonBuscar />
            <div className="hidden md:block">
              <InterruptorModo />
            </div>
            <BotonBolsa />
            <a
              href={enlaceWhatsApp()}
              className="hidden min-h-11 items-center font-semibold underline-offset-4 hover:text-beso hover:underline xl:flex"
            >
              WhatsApp 315 293 6008
            </a>
          </div>
        </div>
      </header>
      <NavCategorias categorias={enlaces} />
      <BarraMovil categorias={conCuenta} />
    </>
  );
}
