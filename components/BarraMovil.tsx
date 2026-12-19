"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { unidades, useBolsa } from "@/lib/bolsa";
import { abrirBuscador } from "@/lib/buscador-movil";
import { enlaceWhatsApp } from "@/lib/contacto";
import { Bolsa, Casa, Cerrar, Cuadricula, Globo, Lupa } from "./Iconos";
import { InterruptorModo } from "./InterruptorModo";

interface Props {
  categorias: { slug: string; nombre: string; productos: number }[];
}

const COMPRAR = [
  { href: "/ofertas", nombre: "Ofertas" },
  { href: "/kits", nombre: "Kits y surtidos" },
  { href: "/mayoristas", nombre: "Compra por mayor" },
  { href: "/mayoristas/pedido-rapido", nombre: "Pedido rápido" },
  { href: "/tienda-pasto", nombre: "La tienda en Pasto" },
  { href: "/envios-y-pagos", nombre: "Envíos y pagos" },
];

const ITEM =
  "flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[0.8125rem] leading-none font-medium transition-colors";

/**
 * Barra al pulgar del celular (PLAN-R8 §C): Inicio · Categorías · Buscar · Bolsa · WhatsApp. Va
 * fija abajo, debajo de la barra del pedido de la rejilla, que se apila encima. «Categorías» abre
 * una hoja con las zonas, el interruptor de precios y las páginas de compra. Sin JavaScript,
 * «Categorías» lleva a las zonas de la portada y «Buscar» a /buscar.
 */
export function BarraMovil({ categorias }: Props) {
  const ruta = usePathname();
  const bolsa = useBolsa();
  const n = bolsa ? unidades(bolsa) : 0;
  const hoja = useRef<HTMLDialogElement>(null);
  const zona = ruta.split("/")[1] ?? "";

  // Al navegar desde la hoja, se cierra.
  useEffect(() => {
    hoja.current?.close();
  }, [ruta]);

  function abrirHoja(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    hoja.current?.showModal();
  }

  function buscar(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    abrirBuscador();
  }

  const activo = (si: boolean) => (si ? "text-beso-claro" : "text-fondo hover:text-beso-claro");

  return (
    <>
      <nav aria-label="Atajos" className="barra-movil fixed inset-x-0 bottom-0 z-50 bg-tinta md:hidden">
        <ul className="grid grid-cols-5 px-3 pb-[env(safe-area-inset-bottom)]">
          <li>
            <Link href="/" aria-current={ruta === "/" ? "page" : undefined} className={`${ITEM} ${activo(ruta === "/")}`}>
              <Casa width={22} height={22} />
              Inicio
            </Link>
          </li>
          <li>
            <Link href="/#zonas" onClick={abrirHoja} aria-haspopup="dialog" className={`${ITEM} ${activo(false)}`}>
              <Cuadricula width={22} height={22} />
              Categorías
            </Link>
          </li>
          <li>
            <Link href="/buscar" onClick={buscar} className={`${ITEM} ${activo(ruta === "/buscar")}`}>
              <Lupa width={22} height={22} />
              Buscar
            </Link>
          </li>
          <li>
            <Link
              href="/pedido"
              aria-current={ruta === "/pedido" ? "page" : undefined}
              className={`${ITEM} ${activo(ruta === "/pedido")}`}
            >
              <span className="relative">
                <Bolsa width={22} height={22} />
                {/* La cifra se ve; el lector dice «Bolsa, 3 unidades» con el texto de abajo. */}
                {n > 0 && (
                  <span aria-hidden className="cifras absolute -top-1.5 left-3.5 min-w-5 bg-beso px-1 text-center text-xs leading-5 text-white">
                    {n > 99 ? "99+" : n}
                  </span>
                )}
              </span>
              Bolsa
              {n > 0 && <span className="sr-only">, {n === 1 ? "1 unidad" : `${n} unidades`}</span>}
            </Link>
          </li>
          <li>
            <a href={enlaceWhatsApp()} className={`${ITEM} ${activo(false)}`}>
              <Globo width={22} height={22} />
              WhatsApp
            </a>
          </li>
        </ul>
      </nav>

      <dialog
        ref={hoja}
        aria-labelledby="hoja-titulo"
        className="hoja-movil"
        // Tocar fuera de la hoja (el fondo) la cierra.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="flex items-center justify-between gap-4 px-[var(--margen)] pt-5">
          <h2 id="hoja-titulo" className="text-3xl font-semibold">
            Categorías
          </h2>
          <button
            type="button"
            onClick={() => hoja.current?.close()}
            aria-label="Cerrar"
            className="grid size-12 place-items-center bg-fondo-hondo transition-colors hover:bg-rosa"
          >
            <Cerrar />
          </button>
        </div>
        <ul className="mt-4 px-[var(--margen)]">
          {categorias.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/${c.slug}`}
                aria-current={zona === c.slug ? "page" : undefined}
                className={`flex min-h-13 items-baseline justify-between gap-4 text-xl font-semibold transition-colors hover:text-beso-hondo ${zona === c.slug ? "text-beso-hondo" : ""}`}
              >
                {c.nombre}
                <span className="cifras text-base font-normal text-tinta-suave">{c.productos}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 bg-fondo-hondo px-[var(--margen)] py-5">
          <p className="mb-3 text-base font-semibold">Ver precios para</p>
          <InterruptorModo ancho />
        </div>
        <ul className="grid grid-cols-2 gap-x-4 px-[var(--margen)] pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {COMPRAR.map((e) => (
            <li key={e.href}>
              <Link href={e.href} className="flex min-h-11 items-center text-base underline-offset-4 hover:text-beso-hondo hover:underline">
                {e.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
