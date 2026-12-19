import Link from "next/link";
import { menuCategorias, type EntradaMenu } from "@/lib/menu";
import { formatoCOP } from "@/lib/precios";
import { ESCENA, rutaProducto } from "@/lib/tarjeta";
import { FotoProducto } from "./FotoProducto";
import { MenuEscritorio } from "./MenuEscritorio";

/**
 * Menú de categorías de la cabecera de escritorio (R9, PLAN-R9 §3): cada categoría abre un panel
 * con sus secciones y su conteo, dos elegidos con foto y «Ver los N». Los paneles se pintan aquí,
 * en el servidor (el catálogo no viaja al navegador); abrirlos con el puntero es solo CSS
 * (app/cabecera.css) y el teclado lo maneja MenuEscritorio.
 */
export function MenuCategorias() {
  const items = menuCategorias().map((e) => ({ slug: e.slug, nombre: e.nombre, panel: <Panel e={e} /> }));
  return <MenuEscritorio items={[...items, { slug: "kits", nombre: "Kits", panel: null }]} />;
}

function Panel({ e }: { e: EntradaMenu }) {
  const nombre = e.nombre.toLowerCase();
  return (
    <div className="marco grid grid-cols-12 gap-x-10 pt-8 pb-10">
      <div className="col-span-8">
        <p className="font-titular text-titular-3">{e.nombre}</p>
        {e.secciones.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-x-10" aria-label={`Secciones de ${nombre}`}>
            {e.secciones.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${e.slug}/${s.slug}`}
                  className="flex min-h-11 items-center justify-between gap-4 text-base transition-colors hover:text-beso"
                >
                  {s.nombre}
                  <span className="cifras text-sm text-tinta-suave">{s.productos}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link
          href={`/${e.slug}`}
          className="mt-5 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 transition-colors hover:text-beso"
        >
          Ver {e.productos === 1 ? "el único" : `los ${e.productos}`} de {nombre}
        </Link>
      </div>
      {e.elegidos.length > 0 && (
        <div className="col-span-4">
          <p className="text-sm text-tinta-suave">Elegidos en {nombre}</p>
          <ul className="mt-3 grid grid-cols-2 gap-4">
            {e.elegidos.map((t) => (
              <li key={t.ref}>
                <Link href={rutaProducto(t.slug)} className="group block">
                  <span className={`relative block aspect-[4/5] ${ESCENA}`}>
                    <FotoProducto foto={t.foto} alt="" sizes="(min-width: 1440px) 220px, 15vw" />
                  </span>
                  <span className="mt-2 line-clamp-2 block text-sm leading-snug group-hover:underline">{t.nombre}</span>
                  <span className="cifras mt-0.5 block text-sm font-semibold">
                    <span className="solo-detal">{formatoCOP(t.detal)}</span>
                    <span className="solo-mayor">{formatoCOP(t.mayor)} por mayor</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
