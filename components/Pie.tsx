import Link from "next/link";
import { categorias } from "@/lib/catalogo";
import { BODEGA, INSTAGRAM, LOCAL, TELEFONO, enlaceWhatsApp } from "@/lib/contacto";

/* Pie provisional de la fase 2; el cierre con la marca en grande llega con la portada (fase 3). */
export function Pie() {
  return (
    <footer className="mt-32 bg-rosa">
      <div className="marco grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG propio */}
          <img src="/marca/yk-logo.svg" alt="YK Cosmetics" width={96} height={86} className="h-20 w-auto" />
          <p className="mt-5 max-w-xs text-lg">Maquillaje y cuidado facial por mayor y al detal, desde Pasto para toda Colombia.</p>
        </div>
        <nav aria-label="Catálogo completo">
          <h2 className="font-texto text-base font-semibold tracking-normal">Catálogo</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 md:grid-cols-1">
            {categorias.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="inline-flex min-h-10 items-center hover:text-beso hover:underline">
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-texto text-base font-semibold tracking-normal">Visítanos</h2>
          <p className="mt-3">
            Local: {LOCAL}
            <br />
            Bodega: {BODEGA}
          </p>
          <p className="mt-4">
            <a href={enlaceWhatsApp()} className="font-semibold underline hover:text-beso">
              WhatsApp {TELEFONO}
            </a>
          </p>
          <p className="mt-2">
            <a href={INSTAGRAM} className="underline hover:text-beso">
              Instagram @ykcosmetics01
            </a>
          </p>
        </div>
      </div>
      <p className="marco pb-10 text-sm">
        Propuesta navegable: los pedidos se confirman por WhatsApp y los precios al detal son estimados.
      </p>
    </footer>
  );
}
