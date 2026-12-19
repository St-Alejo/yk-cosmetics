import Link from "next/link";
import { categorias } from "@/lib/catalogo";
import { BODEGA, INSTAGRAM, LOCAL, TELEFONO, enlaceWhatsApp } from "@/lib/contacto";

const COMPRAR = [
  { href: "/mayoristas", nombre: "Compra por mayor" },
  { href: "/mayoristas/pedido-rapido", nombre: "Pedido rápido" },
  { href: "/kits", nombre: "Kits y surtidos" },
  { href: "/ofertas", nombre: "Ofertas del catálogo" },
  { href: "/envios-y-pagos", nombre: "Envíos y pagos" },
  { href: "/contacto", nombre: "Contacto" },
];

const ENLACE = "inline-flex min-h-10 min-w-11 items-center hover:text-beso-hondo hover:underline md:min-h-11";

/**
 * Cierre de la tienda: el beso del logo en grande (PLAN §3.1) y los enlaces de siempre. En el celular
 * (R10.2) el logo va al lado de la frase y las zonas en una fila corrida: el pie bajaba de 1.300 px.
 */
export function Pie() {
  const mitad = Math.ceil(categorias.length / 2);
  return (
    <footer className="mt-16 bg-rosa sm:mt-40">
      <div className="marco grid items-end gap-8 pt-14 max-md:grid-cols-[7.5rem_minmax(0,1fr)] max-md:items-center max-md:gap-5 max-md:pt-10 sm:pt-20 lg:grid-cols-12">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG propio */}
        <img
          src="/marca/yk-logo.svg"
          alt="YK Cosmetics"
          width={2062}
          height={1856}
          loading="lazy"
          className="pie-beso h-auto w-[min(100%,34rem)] max-md:w-full lg:col-span-6 lg:w-full lg:max-w-[38rem]"
        />
        <p className="font-titular text-[clamp(1.375rem,3.6vw,2rem)] leading-tight text-balance max-md:text-[1.125rem] max-md:leading-snug lg:col-span-6 lg:pb-8 lg:text-[clamp(1.75rem,2.4vw,2.25rem)]">
          Maquillaje y cuidado facial por mayor y al detal, desde el Barrio Obrero de Pasto para toda Colombia.
        </p>
      </div>

      <div className="marco mt-14 grid grid-cols-2 gap-x-6 gap-y-10 text-[0.9375rem] max-md:mt-8 max-md:gap-y-7 lg:grid-cols-12">
        <nav aria-label="Zonas del catálogo" className="col-span-2 lg:col-span-5">
          <h2 className="font-texto text-base font-semibold tracking-normal">Catálogo</h2>
          {/* En el celular, una fila corrida; desde la tableta, dos columnas de arriba abajo. */}
          <ul
            className="mt-2 flex flex-wrap gap-x-5 md:grid md:grid-flow-col md:grid-cols-2 md:gap-x-6"
            style={{ gridTemplateRows: `repeat(${mitad}, auto)` }}
          >
            {categorias.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className={ENLACE}>
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Comprar" className="lg:col-span-3">
          <h2 className="font-texto text-base font-semibold tracking-normal">Comprar</h2>
          <ul className="mt-2">
            {COMPRAR.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className={ENLACE}>
                  {e.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="lg:col-span-4">
          <h2 className="font-texto text-base font-semibold tracking-normal">Visítanos</h2>
          <p className="mt-3">
            Local: {LOCAL}
            <br />
            Bodega: {BODEGA}
          </p>
          <p>
            <Link href="/tienda-pasto" className={ENLACE}>
              Cómo llegar y pedir cita
            </Link>
          </p>
          <p className="mt-3">
            <a href={enlaceWhatsApp()} className={`${ENLACE} font-semibold`}>
              WhatsApp {TELEFONO}
            </a>
            <br />
            <a href={INSTAGRAM} className={ENLACE}>
              Instagram @ykcosmetics01
            </a>
          </p>
        </div>
      </div>

      <div className="marco mt-14 flex flex-wrap items-center justify-between gap-4 pb-10 text-sm max-md:mt-9 max-md:pb-8">
        <p className="max-w-[38.46em]">
          © 2026 YK Cosmetics. Propuesta navegable: los pedidos se confirman por WhatsApp y los
          precios al detal son estimados.
        </p>
        <a
          href={enlaceWhatsApp("Hola, quiero hacer un pedido.")}
          className="inline-flex min-h-11 items-center bg-beso px-5 text-base font-semibold text-white transition-colors hover:bg-beso-hondo"
        >
          Pedir por WhatsApp
        </a>
      </div>
    </footer>
  );
}
