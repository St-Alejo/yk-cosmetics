"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useBolsa } from "@/lib/bolsa";
import { elegirSugerencias } from "@/lib/completar";
import { useModo } from "@/lib/modo";
import { formatoCOP } from "@/lib/precios";
import { ESCENA, rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { AgregarTarjeta } from "./bolsa/AgregarTarjeta";
import { FotoProducto } from "./FotoProducto";

/**
 * «Complétalo con» (R9.3, PLAN-R9 §3): tres productos de la misma marca o de la misma sección
 * que se agregan con un toque. Los candidatos salen de lib/completar.ts (en la ficha los elige el
 * servidor; en el cajón al agregar, el navegador con el índice); aquí se quitan los que ya están
 * en la bolsa y, al por mayor, se ordenan por precio cercano.
 *
 * La bolsa se mira una sola vez, al llegar: lo que se agrega desde aquí se queda a la vista con
 * su «− n +», en vez de desaparecer bajo el dedo. Siempre son tres lugares del mismo alto.
 */
export function Completalo({
  candidatos,
  mayor,
  sizes = "(min-width: 1024px) 180px, 30vw",
}: {
  candidatos: Tarjeta[];
  mayor: number;
  /** Ancho de cada foto en pantalla (en el cajón son más chicas). */
  sizes?: string;
}) {
  const id = useId();
  const bolsa = useBolsa();
  const modo = useModo();
  const [yaEstaban, setYaEstaban] = useState<Set<string> | null>(null);

  // La primera vez que se sabe qué hay en la bolsa (después de hidratar) se fija la lista.
  if (bolsa && yaEstaban === null) setYaEstaban(new Set(bolsa.lineas.map((l) => l.ref)));

  const lista = elegirSugerencias(candidatos, yaEstaban ?? new Set(), mayor, modo === "mayor");
  if (lista.length === 0) return null;

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-2xl">
        Complétalo con
      </h2>
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
        {lista.map((t) => (
          <li key={t.ref} data-tarjeta className="relative flex flex-col">
            <Link href={rutaProducto(t.slug)} className="group flex flex-col outline-offset-4">
              <span data-foto className={`relative block aspect-[4/5] overflow-hidden ${ESCENA}`}>
                <FotoProducto foto={t.foto} alt="" sizes={sizes} />
              </span>
              <span className="mt-2 line-clamp-2 text-[0.9375rem] leading-snug font-medium group-hover:underline">{t.nombre}</span>
            </Link>
            <p className="cifras mt-auto pt-1 text-base font-semibold">
              <span className="solo-detal">{formatoCOP(t.detal)}</span>
              <span className="solo-mayor">{formatoCOP(t.mayor)}</span>
            </p>
            <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5]">
              <AgregarTarjeta t={t} className="pointer-events-auto absolute right-1.5 bottom-1.5" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
