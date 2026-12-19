"use client";

import { Children, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import { TANDA, VerMas, animarTanda, baldosasEntre } from "@/components/VerMas";

/**
 * «Kits del catálogo» de a 24, como el catálogo (R10.2): eran los 93 de una vez, 24 pantallas en
 * el celular. Cada hijo es una baldosa; las de más allá de la tanda llevan `data-tanda` y siguen
 * en el HTML con su enlace (sin JavaScript se ven todas).
 */
export function KitsEnTandas({ children }: { children: ReactNode }) {
  const baldosas = Children.toArray(children);
  const [n, setN] = useState(TANDA);
  const lista = useRef<HTMLUListElement>(null);
  const desde = useRef<number | null>(null);
  useEffect(() => {
    const i = desde.current;
    if (i === null || !lista.current) return;
    desde.current = null;
    lista.current.querySelector<HTMLElement>(`li[data-i="${i}"] a`)?.focus({ preventScroll: true });
    animarTanda(baldosasEntre(lista.current, i, n));
  }, [n]);
  return (
    <>
      <ul ref={lista} data-entra="baldosas" className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-3 2xl:grid-cols-4">
        {baldosas.map((b, i) => (
          <li key={isValidElement(b) && b.key != null ? b.key : i} className="flex flex-col" data-i={i} data-tanda={i >= n ? "" : undefined}>
            {b}
          </li>
        ))}
      </ul>
      <VerMas vistos={Math.min(n, baldosas.length)} total={baldosas.length} verMas={() => {
          desde.current = n;
          setN(n + TANDA);
        }} nombre="kits y sets" />
    </>
  );
}
