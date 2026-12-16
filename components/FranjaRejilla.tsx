import Link from "next/link";
import { productoPorRef } from "@/lib/catalogo";
import { MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";
import { baldosa, porcentajeOferta, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { FotoProducto } from "./FotoProducto";
import { DetalleOferta } from "./portada/OfertasPortada";
import type { Franja } from "./TarjetaProducto";

/*
 * Franjas editoriales de la rejilla (Rejilla, cada 12 productos): cortan la lista larga con
 * algo que decir sobre la sección misma. Todo sale del catálogo: el mínimo por mayor, un kit
 * de la sección y su oferta o promoción, si tiene. Solo en servidor (lee el catálogo entero).
 */

const TITULAR = "font-titular text-[clamp(1.875rem,3.4vw,2.75rem)] leading-[1.05] font-semibold text-balance";
const SIZES = "(min-width: 640px) 30vw, 90vw";

/** Hasta cuatro franjas para una sección, en el orden en que aparecen al bajar. */
export function franjasSeccion(items: Tarjeta[]): Franja[] {
  if (items.length <= 12) return [];
  const conFoto = items.filter((t) => t.foto);
  // Primero los que se llaman «Kit …» y tienen foto recortada: se leen mejor a lo ancho.
  const puntaje = (t: Tarjeta) => (t.foto?.nivel === 1 ? 2 : 0) + (/^kit\b/i.test(t.nombre) ? 1 : 0);
  const kits = conFoto.filter((t) => t.kit).sort((a, b) => puntaje(b) - puntaje(a));
  const oferta = conFoto.find((t) => t.antes) ?? conFoto.find((t) => productoPorRef(t.ref)?.promo);
  const usados = new Set([kits[0]?.ref, kits[1]?.ref, oferta?.ref]);
  const recortadas = conFoto.filter((t) => t.foto?.nivel === 1 && !usados.has(t.ref));
  const muestra = [0.45, 0.65, 0.85].map((p) => recortadas[Math.floor(p * recortadas.length)]).filter(Boolean);

  const franjas: Franja[] = [{ clave: "surte", nodo: <FranjaSurte muestra={muestra} /> }];
  if (kits[0]) franjas.push({ clave: `kit-${kits[0].ref}`, nodo: <FranjaKit t={kits[0]} /> });
  if (oferta) franjas.push({ clave: `oferta-${oferta.ref}`, nodo: <FranjaOferta t={oferta} /> });
  if (kits[1]) franjas.push({ clave: `kit-${kits[1].ref}`, nodo: <FranjaKit t={kits[1]} /> });
  return franjas;
}

/** El mínimo por mayor, con tres productos de la sección recortados al lado. */
function FranjaSurte({ muestra }: { muestra: Tarjeta[] }) {
  return (
    <div className="grid gap-8 bg-tinta p-6 text-fondo sm:p-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center">
      <div>
        <p className={TITULAR}>Surte tu tienda desde {formatoCOP(MINIMO_PRIMERA_COMPRA)}</p>
        <p className="mt-4 max-w-[34em] text-lg text-fondo/85">
          Con ese pedido, surtido como quieras, todo el catálogo va a precio por mayor. Si ya nos compraste, desde{" "}
          {formatoCOP(MINIMO_RECOMPRA)}.
        </p>
        <Link
          href="/mayoristas"
          className="mt-6 inline-flex min-h-12 items-center bg-fondo px-5 font-semibold text-tinta transition-colors hover:bg-beso hover:text-white"
        >
          Cómo comprar por mayor
        </Link>
      </div>
      {muestra.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {muestra.map((t) => (
            <div key={t.ref} className={`relative aspect-[4/5] ${baldosa(t.ref)}`}>
              <FotoProducto foto={t.foto} alt="" sizes="(min-width: 1024px) 12vw, 30vw" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** «Trae delineador, lápiz y sombra.» o la descripción del catálogo. */
function contenidoKit(ref: string): string | null {
  const p = productoPorRef(ref);
  if (!p) return null;
  const piezas = p.incluye?.map((x) => x.charAt(0).toLowerCase() + x.slice(1)) ?? [];
  if (piezas.length > 1) return `Trae ${piezas.slice(0, -1).join(", ")} y ${piezas.at(-1)}.`;
  return p.descripcion.trim() || null;
}

function FranjaKit({ t }: { t: Tarjeta }) {
  const contenido = contenidoKit(t.ref);
  return (
    <FranjaProducto t={t} fondo="bg-fondo-hondo" accion="Ver el kit">
      <p className={TITULAR}>{t.nombre}</p>
      {contenido && <p className="mt-4 max-w-[34em] text-lg">{contenido}</p>}
      <p className="cifras mt-4 text-lg">
        <span className="solo-detal">
          <strong className="font-semibold">{formatoCOP(t.detal)}</strong> el kit · por mayor {formatoCOP(t.mayor)}
        </span>
        <span className="solo-mayor">
          <strong className="font-semibold">{formatoCOP(t.mayor)}</strong> por mayor · se vende a {formatoCOP(t.detal)}
        </span>
      </p>
    </FranjaProducto>
  );
}

function FranjaOferta({ t }: { t: Tarjeta }) {
  const promo = productoPorRef(t.ref)?.promo;
  const menos = porcentajeOferta(t);
  return (
    <FranjaProducto t={t} fondo="bg-rosa" accion={promo ? "Ver la promoción" : "Ver la oferta"}>
      <p className={TITULAR}>{menos !== null ? `${t.nombre}, con ${menos} % menos` : t.nombre}</p>
      {!promo && (
        <p className="cifras mt-4 text-2xl font-semibold text-beso-hondo">
          <span className="solo-detal">{formatoCOP(t.detal)}</span>
          <span className="solo-mayor">{formatoCOP(t.mayor)} por mayor</span>
        </p>
      )}
      <p className={`cifras text-lg ${promo ? "mt-4" : "mt-1"}`}>
        <DetalleOferta t={t} promo={promo} />
      </p>
    </FranjaProducto>
  );
}

/** Foto del producto a un lado y lo que hay que saber al otro, con el enlace a su ficha. */
function FranjaProducto({
  t,
  fondo,
  accion,
  children,
}: {
  t: Tarjeta;
  fondo: string;
  accion: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`grid gap-6 p-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-10 sm:p-10 ${fondo}`}>
      <div className={`relative h-56 sm:h-80 ${baldosa(t.ref)}`}>
        <FotoProducto foto={t.foto} alt="" sizes={SIZES} />
      </div>
      <div>
        {children}
        <Link
          href={rutaProducto(t.slug)}
          className="mt-6 inline-flex min-h-12 items-center bg-tinta px-5 font-semibold text-fondo transition-colors hover:bg-beso"
        >
          {accion}
          <span className="sr-only">: {t.nombre}</span>
        </Link>
      </div>
    </div>
  );
}
