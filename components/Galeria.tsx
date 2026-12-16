"use client";

import { useRef, useState, ViewTransition } from "react";
import { fondoBaldosa, nombreFoto, type Tarjeta } from "@/lib/tarjeta";
import { FotoProducto } from "./FotoProducto";

type Foto = NonNullable<Tarjeta["foto"]>;

/**
 * Galería de la ficha: una tira que se desliza con el dedo (con imán en cada foto). En el
 * celular la acompañan puntos que dicen cuál se ve (PLAN-R8 §C); desde 640 px, miniaturas que
 * la mueven.
 */
export function Galeria({ fotos, nombre, codigo }: { fotos: Foto[]; nombre: string; codigo: string }) {
  const tira = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const color = (f: Foto) => fondoBaldosa(codigo, f);

  const irA = (i: number) => {
    const el = tira.current;
    if (!el) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: quieto ? "auto" : "smooth" });
  };

  return (
    <div>
      <div
        ref={tira}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== actual) setActual(i);
        }}
        tabIndex={fotos.length > 1 ? 0 : -1}
        role="region"
        data-galeria
        aria-label={fotos.length > 1 ? `Fotos de ${nombre}, ${fotos.length} en total` : `Foto de ${nombre}`}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
      >
        {fotos.map((f, i) => {
          const foto = (
            <div
              key={f.base}
              data-actual={i === actual ? "" : undefined}
              className={`relative aspect-[4/5] w-full shrink-0 snap-center ${color(f)}`}
            >
              <FotoProducto
                foto={f}
                alt={fotos.length > 1 ? `${nombre}, foto ${i + 1} de ${fotos.length}` : nombre}
                sizes="(min-width: 1024px) 50vw, 100vw"
                prioridad={i === 0}
              />
            </div>
          );
          // La primera foto es la misma de la baldosa: al abrir la ficha, una se vuelve la otra.
          return i === 0 ? (
            <ViewTransition key={f.base} name={nombreFoto(codigo)} share="morph" default="none">
              {foto}
            </ViewTransition>
          ) : (
            foto
          );
        })}
      </div>
      {fotos.length > 1 && (
        // Puntos del celular: cada uno lleva a su foto con un área de 44 px, aunque se dibuje pequeño.
        <ul className="mt-1 flex justify-center sm:hidden" aria-label="Fotos">
          {fotos.map((f, i) => (
            <li key={f.base}>
              <button
                type="button"
                onClick={() => irA(i)}
                aria-label={`Ver la foto ${i + 1} de ${fotos.length}`}
                aria-current={i === actual ? "true" : undefined}
                className="grid size-11 place-items-center"
              >
                <span
                  className={`block h-2 transition-[width,background-color] duration-200 ${i === actual ? "w-6 bg-beso" : "w-2 bg-tinta-suave"}`}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      {fotos.length > 1 && (
        <ul className="mt-3 hidden flex-wrap gap-2 sm:flex">
          {fotos.map((f, i) => (
            <li key={f.base}>
              <button
                type="button"
                onClick={() => irA(i)}
                aria-label={`Ver la foto ${i + 1}`}
                aria-current={i === actual ? "true" : undefined}
                className={`relative block aspect-[4/5] w-16 transition-[outline-color] sm:w-20 ${color(f)} ${i === actual ? "outline-3 outline-offset-2 outline-tinta" : "outline-3 outline-offset-2 outline-transparent hover:outline-etiqueta"}`}
              >
                <FotoProducto foto={f} alt="" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
