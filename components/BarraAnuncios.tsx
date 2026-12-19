"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flecha } from "./Iconos";

export interface Anuncio {
  /** Lo que se lee siempre. */
  dato: string;
  /** El complemento, que en el celular no cabe. */
  extra?: string;
  href: string;
}

/** Cada cuánto cambia el dato (PLAN-R9 §4). */
const CADA = 6000;

/**
 * Barra de anuncios (R9, PLAN-R9 §3): datos reales de la tienda que rotan cada 6 s. El dato sube
 * y entra el siguiente (400 ms). Se pausa con el puntero, con el foco y con la pestaña oculta; al
 * usar las flechas deja de rotar sola y lo que cambia se anuncia. Con «reducir movimiento» no
 * rota. Sin JavaScript se ve el primero, sin flechas.
 */
export function BarraAnuncios({ anuncios }: { anuncios: Anuncio[] }) {
  const [actual, setActual] = useState(0);
  const [quieta, setQuieta] = useState(false);
  const raiz = useRef<HTMLElement>(null);
  const n = anuncios.length;

  useEffect(() => {
    const el = raiz.current;
    if (!el || quieta || n < 2) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (quieto.matches) return;
    let pausa = false;
    let reloj = 0;
    const seguir = () => {
      window.clearTimeout(reloj);
      if (!pausa && !document.hidden) reloj = window.setTimeout(() => setActual((i) => (i + 1) % n), CADA);
    };
    const parar = () => {
      pausa = true;
      window.clearTimeout(reloj);
    };
    const soltar = () => {
      pausa = false;
      seguir();
    };
    const fuera = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) soltar();
    };
    el.addEventListener("pointerenter", parar);
    el.addEventListener("pointerleave", soltar);
    el.addEventListener("focusin", parar);
    el.addEventListener("focusout", fuera);
    document.addEventListener("visibilitychange", seguir);
    seguir();
    return () => {
      window.clearTimeout(reloj);
      el.removeEventListener("pointerenter", parar);
      el.removeEventListener("pointerleave", soltar);
      el.removeEventListener("focusin", parar);
      el.removeEventListener("focusout", fuera);
      document.removeEventListener("visibilitychange", seguir);
    };
  }, [actual, quieta, n]);

  const ir = (paso: number) => {
    setQuieta(true);
    setActual((i) => (i + paso + n) % n);
  };

  return (
    <aside ref={raiz} aria-label="Avisos de la tienda" className="anuncio bg-tinta text-fondo">
      <div className="marco flex items-stretch justify-center">
        <button type="button" onClick={() => ir(-1)} aria-label="Aviso anterior" className="anuncio-flecha">
          <Flecha width={16} height={16} className="rotate-180" />
        </button>
        <div className="anuncio-pista" aria-live={quieta ? "polite" : "off"}>
          {anuncios.map((a, i) => (
            <Link
              key={a.href}
              href={a.href}
              data-activo={i === actual ? "" : undefined}
              data-antes={i === (actual - 1 + n) % n && n > 2 ? "" : undefined}
              aria-hidden={i === actual ? undefined : true}
              tabIndex={i === actual ? undefined : -1}
              className="anuncio-dato"
            >
              <strong className="font-semibold">{a.dato}</strong>
              {a.extra && <span className="hidden sm:inline">{a.extra}</span>}
            </Link>
          ))}
        </div>
        <button type="button" onClick={() => ir(1)} aria-label="Aviso siguiente" className="anuncio-flecha">
          <Flecha width={16} height={16} />
        </button>
      </div>
    </aside>
  );
}
