import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoriaPorSlug, productoPorSlug, productos, productosDe, type Producto } from "@/lib/catalogo";
import { rutaSeccion } from "@/lib/indice";
import { esquemaProducto } from "@/lib/esquema";
import { DOMICILIO_PASTO, formatoCOP } from "@/lib/precios";
import { aTarjeta, srcFoto, type FotoGaleria } from "@/lib/tarjeta";
import { paraCompletar } from "@/lib/completar";
import { Completalo } from "@/components/Completalo";
import { CopiarRef } from "@/components/CopiarRef";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { FilaProductos } from "@/components/FilaProductos";
import { Galeria } from "@/components/Galeria";
import { Migas } from "@/components/Migas";
import { ComprarFicha } from "@/components/bolsa/ComprarFicha";
import { InterruptorModo } from "@/components/InterruptorModo";
import { PrecioFicha } from "@/components/Precio";
import { Pagina } from "@/components/Pagina";
import { VistosHacePoco } from "@/components/VistosHacePoco";

export function generateStaticParams() {
  return productos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = productoPorSlug(slug);
  if (!p) return {};
  const foto = p.fotos.find((f) => f.base)?.base;
  return {
    title: `${p.nombre} · Ref. ${p.ref}`,
    description: `${p.nombre}${p.marca ? ` ${p.marca}` : ""} a ${formatoCOP(p.precioDetal)} al detal y ${formatoCOP(p.precioMayor)} por mayor en YK Cosmetics, Pasto. Ref. ${p.ref}. Pide por WhatsApp con envío a toda Colombia.`,
    alternates: { canonical: `/producto/${p.slug}` },
    openGraph: foto ? { images: [{ url: srcFoto(foto, 800), width: 800, height: 1000, alt: p.nombre }] } : undefined,
  };
}

/** Las tarjetas de todo el catálogo, una sola vez por build. */
const tarjetas = productos.map(aTarjeta);

/** Hasta `n` productos de otras secciones de la misma categoría, repartidos entre ellas. */
function deLaZona(p: Producto, n: number): Producto[] {
  const porSeccion = new Map<string, Producto[]>();
  for (const x of productosDe(p.categoria)) {
    if (x.subcategoria === p.subcategoria) continue;
    porSeccion.set(x.subcategoria, [...(porSeccion.get(x.subcategoria) ?? []), x]);
  }
  const listas = [...porSeccion.values()];
  const salida: Producto[] = [];
  for (let i = 0; salida.length < n && listas.some((l) => l[i]); i++) {
    for (const l of listas) if (l[i] && salida.length < n) salida.push(l[i]);
  }
  return salida;
}

export default async function Ficha({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const p = productoPorSlug(slug);
  if (!p) notFound();
  const categoria = categoriaPorSlug(p.categoria);
  const seccion = categoria?.subcategorias.find((s) => s.slug === p.subcategoria);
  const t = aTarjeta(p);
  const fotos = p.fotos.flatMap((f): FotoGaleria[] =>
    f.base ? [{ base: f.base, nivel: f.nivel ?? 2, ...(f.estudio ? { estudio: true } : {}) }] : [],
  );
  const hermanos = productosDe(p.categoria, p.subcategoria).filter((x) => x.ref !== p.ref);
  const zona = deLaZona(p, 12);
  // «Complétalo con» (lib/completar.ts): la misma regla que el cajón al agregar.
  const completar = paraCompletar(t, tarjetas, 9);
  const largo = p.nombre.length;
  const tamTitulo =
    largo > 40
      ? "text-[clamp(1.75rem,2.6vw,2.25rem)]"
      : largo > 24
        ? "text-[1.875rem] sm:text-[clamp(2rem,3.4vw,2.875rem)]"
        : "text-[2.125rem] sm:text-[clamp(2.5rem,4.4vw,3.75rem)]";

  const pasos = [
    { nombre: "Inicio", href: "/" },
    ...(categoria ? [{ nombre: categoria.nombre, href: rutaSeccion(categoria.slug) }] : []),
    ...(categoria && seccion && seccion.slug !== categoria.slug
      ? [{ nombre: seccion.nombre, href: rutaSeccion(categoria.slug, seccion.slug) }]
      : []),
    { nombre: p.nombre, href: `/producto/${p.slug}` },
  ];

  const esquema = esquemaProducto(
    p,
    [categoria?.nombre, seccion && seccion.slug !== categoria?.slug ? seccion.nombre : null].filter(Boolean).join(" > "),
    fotos.map((f) => srcFoto(f.base, 800)),
  );

  return (
    <Pagina>
      <DatosEstructurados datos={esquema} />
      <div className="marco pt-3 sm:pt-8">
        <Migas pasos={pasos} actualEnCelular={false} />
        {/*
         * Tres zonas (app/globals.css, .ficha): la galería, la compra y el detalle. Desde 1024 px el
         * detalle baja bajo la galería y la caja de compra queda fija al bajar (PLAN-R9 §6).
         */}
        <div className="ficha mt-3 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 sm:mt-6 sm:gap-y-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-[min(56%,78svh)_minmax(0,1fr)] lg:gap-x-16 xl:gap-x-20">
          <div className="ficha-galeria">
            <Galeria fotos={fotos} nombre={p.nombre} codigo={p.ref} />
          </div>

          <div className="ficha-compra md:pt-2">
            <h1 className={tamTitulo}>{p.nombre}</h1>
            {p.marca && <p className="mt-3 text-lg text-tinta-suave">{p.marca}</p>}

            <div className="caja-compra">
              {/* El precio va primero: es lo que se busca; la referencia, justo debajo para copiarla. */}
              <div className="mt-5 sm:mt-6">
                <PrecioFicha t={t} />
              </div>
              <div className="mt-5 flex items-center justify-between gap-4 bg-rosa-claro py-2 pr-2 pl-4">
                <p className="cifras text-lg">
                  Ref. <strong className="text-2xl font-semibold">{p.ref}</strong>
                </p>
                <CopiarRef codigo={p.ref} />
              </div>
              {/* En el celular el interruptor de precios no está en la cabecera: va junto al precio. */}
              <div className="mt-4 md:hidden">
                <InterruptorModo grupo="modo-compra-contenido" />
              </div>
              {p.promo && <p className="mt-5 bg-rosa px-4 py-3 text-base font-semibold">{p.promo.texto}</p>}

              <ComprarFicha
                codigo={p.ref}
                nombre={p.nombre}
                variantes={p.variantes}
                precio={{ detal: t.detal, mayor: t.mayor }}
                producto={{
                  ref: t.ref,
                  slug: t.slug,
                  nombre: t.nombre,
                  marca: t.marca,
                  categoria: t.categoria,
                  subcategoria: t.subcategoria,
                  mayor: t.mayor,
                  detal: t.detal,
                  foto: t.foto,
                }}
              />
            </div>
          </div>

          <div className="ficha-detalle">
            {completar.length > 0 && (
              <div className="mb-12">
                <Completalo candidatos={completar} mayor={t.mayor} />
              </div>
            )}

            {p.incluye && p.incluye.length > 0 && (
              <section className="mb-12" aria-labelledby="incluye">
                <h2 id="incluye" className="text-2xl">
                  Qué trae
                </h2>
                <ul className="mt-4 list-disc space-y-1 pl-5 text-base marker:text-beso">
                  {p.incluye.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </section>
            )}

            {p.descripcion && (
              <section className="mb-12" aria-labelledby="detalle">
                <h2 id="detalle" className="text-2xl">
                  Detalles
                </h2>
                <p className="mt-3 max-w-[41.66em] text-base">{p.descripcion}</p>
              </section>
            )}

            <section className="bg-fondo-hondo px-5 py-6" aria-labelledby="entrega">
              <h2 id="entrega" className="font-texto text-lg font-semibold tracking-normal">
                Entrega y pago
              </h2>
              <ul className="mt-3 space-y-2 text-base">
                <li>
                  Domicilio en Pasto desde {formatoCOP(DOMICILIO_PASTO.cercano)}; al resto del país se cotiza por
                  WhatsApp.
                </li>
                <li>Recoge sin costo en el local de Barrio Obrero, con cita.</li>
                <li>Pagas por transferencia, Nequi o contra entrega en Pasto.</li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      {hermanos.length > 0 && seccion && categoria && (
        <FilaProductos
          morph={false}
          titulo={`Más en ${seccion.nombre.toLowerCase()}`}
          items={hermanos.slice(0, 12).map(aTarjeta)}
          enlace={
            hermanos.length > 12
              ? { href: rutaSeccion(categoria.slug, seccion.slug), texto: `Ver las ${hermanos.length + 1}` }
              : undefined
          }
        />
      )}
      {zona.length > 0 && categoria && (
        <FilaProductos
          morph={false}
          titulo={`También en ${categoria.nombre.toLowerCase()}`}
          items={zona.map(aTarjeta)}
          enlace={{ href: rutaSeccion(categoria.slug), texto: `Ver ${categoria.nombre.toLowerCase()}` }}
        />
      )}
      <VistosHacePoco actual={p.ref} />
    </Pagina>
  );
}
