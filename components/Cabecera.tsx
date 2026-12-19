import Link from "next/link";
import { Suspense } from "react";
import { categorias, productosDe } from "@/lib/catalogo";
import { TELEFONO, enlaceWhatsApp } from "@/lib/contacto";
import { DOMICILIO_PASTO, MINIMO_PRIMERA_COMPRA, formatoCOP } from "@/lib/precios";
import { BarraAnuncios, type Anuncio } from "./BarraAnuncios";
import { BarraMovil } from "./BarraMovil";
import { Buscador, BuscadorEstatico } from "./Buscador";
import { BotonBolsa } from "./bolsa/BotonBolsa";
import { BotonBuscar } from "./BotonBuscar";
import { InterruptorModo } from "./InterruptorModo";
import { MenuCategorias } from "./MenuCategorias";
import { NavCategorias } from "./NavCategorias";

/** Datos reales de la tienda (lib/precios.ts, lib/contacto.ts); nada de cuentas regresivas. */
const ANUNCIOS: Anuncio[] = [
  {
    dato: `Por mayor desde ${formatoCOP(MINIMO_PRIMERA_COMPRA)}`,
    extra: ", mezclando referencias de todo el catálogo",
    href: "/mayoristas",
  },
  {
    dato: `Domicilio en Pasto desde ${formatoCOP(DOMICILIO_PASTO.cercano)}`,
    extra: " y envíos a toda Colombia",
    href: "/envios-y-pagos",
  },
  { dato: `Pide por WhatsApp al ${TELEFONO}`, href: enlaceWhatsApp() },
  { dato: "Recoge sin costo en Barrio Obrero", extra: ", con cita", href: "/tienda-pasto" },
];

/**
 * Cabecera (R9, PLAN-R9 §6): barra de anuncios y una fila con logo, categorías, buscador, modo y
 * bolsa. Desde 1280 px las categorías van en la fila, con su menú desplegable; entre 768 y 1280 px
 * van en una segunda fila que se queda atrás al bajar. La fila se queda pegada arriba y se encoge
 * de 76 a 60 px con el scroll (solo CSS, app/cabecera.css). En el celular (PLAN-R8 §C) es la fila
 * de 56 px con logo, lupa y bolsa, y abajo la barra al pulgar. El teléfono pasó al anuncio, al
 * pie y a la barra del celular.
 */
export function Cabecera() {
  const enlaces = categorias.map((c) => ({ slug: c.slug, nombre: c.nombre }));
  const conCuenta = categorias.map((c) => ({ ...c, productos: productosDe(c.slug).length }));
  return (
    <>
      <a
        href="#contenido"
        className="sr-only z-[60] bg-tinta px-4 py-3 font-semibold text-fondo focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <BarraAnuncios anuncios={ANUNCIOS} />
      <header className="cabecera bg-fondo">
        <div className="cabecera-fila marco">
          <Link href="/" className="cabecera-logo" aria-label="YK Cosmetics, inicio">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG propio, sin optimizar */}
            <img src="/marca/yk-logo.svg" alt="" width={96} height={86} />
          </Link>
          <MenuCategorias />
          <div id="buscador-cabecera" className="buscador-cabecera">
            <Suspense fallback={<BuscadorEstatico />}>
              <Buscador />
            </Suspense>
          </div>
          <div className="cabecera-acciones">
            <BotonBuscar />
            <div className="hidden md:block">
              <InterruptorModo cabecera />
            </div>
            <BotonBolsa />
          </div>
        </div>
      </header>
      <NavCategorias categorias={enlaces} />
      <BarraMovil categorias={conCuenta} />
    </>
  );
}
