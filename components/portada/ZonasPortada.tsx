"use client";

import Link from "next/link";
import { useState } from "react";
import { formatoCOP } from "@/lib/precios";
import { BALDOSAS, srcFoto, srcSetFoto } from "@/lib/tarjeta";

export interface ZonaVista {
  slug: string;
  nombre: string;
  productos: number;
  secciones: number;
  desde: { detal: number; mayor: number };
  foto: { base: string } | null;
  pieza: string;
}

/**
 * Las 8 zonas del catálogo (dirección: «object on a disc»). El disco es el beso del logo: al
 * elegir una zona cambian su color y la pieza que tiene delante. Cada nombre lleva a su zona.
 * En el celular (PLAN-R8 §C) el disco no tiene cómo cambiar (no hay «pasar por encima»): las
 * zonas van en un carrusel, cada una con su pieza sobre su color.
 */
export function ZonasPortada({ zonas }: { zonas: ZonaVista[] }) {
  const [activa, setActiva] = useState(0);
  const z = zonas[activa];
  return (
    <section id="zonas" aria-labelledby="titulo-zonas" className="marco mt-24 scroll-mt-6 sm:mt-32">
      <div data-entra className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-12">
        <div className="relative hidden md:block lg:order-2 lg:col-span-7">
          <Link
            href={`/${z.slug}`}
            tabIndex={-1}
            aria-hidden
            className="relative mx-auto block aspect-[1.18/1] w-full max-w-[min(100%,82svh)]"
          >
            <div className={`forma-beso absolute inset-0 transition-colors duration-300 ${BALDOSAS[activa % BALDOSAS.length]}`} />
            {zonas.map((zona, i) =>
              zona.foto ? (
                // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
                <img
                  key={zona.slug}
                  src={srcFoto(zona.foto.base, 800)}
                  srcSet={srcSetFoto(zona.foto.base)}
                  sizes="(min-width: 1024px) 34vw, 70vw"
                  width={800}
                  height={1000}
                  alt=""
                  loading="lazy"
                  className={`absolute bottom-[4%] left-1/2 h-[96%] w-auto -translate-x-1/2 object-contain transition-opacity duration-300 ${i === activa ? "opacity-100" : "opacity-0"}`}
                />
              ) : null,
            )}
          </Link>
          <p className="cifras mt-4 text-[1.0625rem] lg:absolute lg:right-0 lg:bottom-6 lg:mt-0 lg:max-w-[10.26em] lg:text-right">
            {z.productos} productos en {z.secciones} secciones, desde{" "}
            <span className="solo-detal">{formatoCOP(z.desde.detal)}</span>
            <span className="solo-mayor">{formatoCOP(z.desde.mayor)}</span>. En la foto: {z.pieza}.
          </p>
        </div>

        <div data-entra className="lg:order-1 lg:col-span-5 lg:pb-6">
          <h2
            data-lineas
            id="titulo-zonas"
            className="font-titular text-[clamp(1.75rem,7vw,2.75rem)] leading-[1.15] font-semibold text-tinta-suave lg:text-[clamp(1.75rem,2.9vw,2.75rem)]"
          >
            Compra por zonas
          </h2>
          <ul className="mt-1 hidden grid-cols-2 gap-x-6 md:grid lg:max-w-md lg:grid-cols-1">
            {zonas.map((zona, i) => (
              <li key={zona.slug}>
                <Link
                  href={`/${zona.slug}`}
                  onMouseEnter={() => setActiva(i)}
                  onFocus={() => setActiva(i)}
                  className={`group flex min-h-11 items-baseline justify-between gap-3 font-titular text-[clamp(1.375rem,5.5vw,2.75rem)] leading-[1.15] font-semibold tracking-[-0.02em] transition-colors duration-200 lg:text-[clamp(1.75rem,2.9vw,2.75rem)] ${
                    i === activa ? "text-tinta" : "text-tinta-suave hover:text-tinta"
                  }`}
                >
                  <span className="group-hover:underline">{zona.nombre}</span>
                  <span
                    className={`cifras font-texto text-sm font-semibold tracking-normal ${i === activa ? "text-beso-hondo" : "text-tinta-suave"}`}
                  >
                    {zona.productos}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="carrusel-movil mt-5 md:hidden">
            {zonas.map((zona, i) => (
              <li key={zona.slug}>
                <Link href={`/${zona.slug}`} className="group block">
                  <span className={`relative block aspect-[4/5] overflow-hidden ${BALDOSAS[i % BALDOSAS.length]}`}>
                    {zona.foto && (
                      // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
                      <img
                        src={srcFoto(zona.foto.base, 400)}
                        srcSet={srcSetFoto(zona.foto.base)}
                        sizes="64vw"
                        width={800}
                        height={1000}
                        alt=""
                        loading="lazy"
                        className="absolute inset-x-0 bottom-[4%] mx-auto h-[92%] w-auto object-contain"
                      />
                    )}
                  </span>
                  <span className="mt-3 flex items-baseline justify-between gap-3">
                    <span className="font-titular text-2xl leading-tight font-semibold group-hover:underline">{zona.nombre}</span>
                    <span className="cifras text-sm font-semibold text-beso-hondo">{zona.productos}</span>
                  </span>
                  <span className="cifras mt-1 block text-base text-tinta-suave">
                    Desde <span className="solo-detal">{formatoCOP(zona.desde.detal)}</span>
                    <span className="solo-mayor">{formatoCOP(zona.desde.mayor)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
