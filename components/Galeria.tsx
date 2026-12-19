"use client";

import { useEffect, useRef, useState, ViewTransition, type ComponentType, type PointerEvent } from "react";
import { ESCENA, nombreFoto, type FotoGaleria } from "@/lib/tarjeta";
import { FotoProducto } from "./FotoProducto";
import { Lupa } from "./Iconos";
import type { PropsVisor } from "./VisorFotos";

/*
 * El visor a pantalla completa (components/VisorFotos.tsx) va en su propio pedazo de JavaScript:
 * se pide en reposo, después de hidratar, así el primer «Ampliar» ya lo encuentra (PLAN-R9 §5).
 */
let Visor: ComponentType<PropsVisor> | null = null;
let pedido: Promise<void> | null = null;
function pedirVisor(): Promise<void> {
  pedido ??= import("./VisorFotos").then((m) => {
    Visor = m.VisorFotos;
  });
  pedido.catch(() => {
    pedido = null;
  });
  return pedido;
}

/** La lupa: solo con ratón y desde 1024 px (PLAN-R9 §5: nunca llega al celular). */
const CON_LUPA = "(hover: hover) and (pointer: fine) and (min-width: 64rem)";

/**
 * Galería de la ficha: una tira que se desliza con el dedo (con imán en cada foto). En el
 * celular la acompañan puntos que dicen cuál se ve (PLAN-R8 §C); desde 640 px, miniaturas que
 * la mueven.
 *
 * R9.3 (PLAN-R9 §4): si la primera es la foto de estudio, «Ver foto real» lleva a la del catálogo
 * y vuelve. En escritorio, una lupa 2× sigue al puntero y un clic abre el visor; en el celular, el
 * doble toque o el pellizco lo abren. «Ampliar» lo abre en todos los anchos, también con teclado.
 */
export function Galeria({ fotos, nombre, codigo }: { fotos: FotoGaleria[]; nombre: string; codigo: string }) {
  const tira = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const [visor, setVisor] = useState<number | null>(null);
  const toque = useRef<{ t: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const pedir = () => void pedirVisor();
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(pedir, { timeout: 4000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(pedir, 2000);
    return () => clearTimeout(id);
  }, []);

  const irA = (i: number, instante = false) => {
    const el = tira.current;
    if (!el) return;
    const quieto = instante || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: quieto ? "instant" : "smooth" });
  };

  const abrir = (i: number) => {
    if (Visor) setVisor(i);
    else pedirVisor().then(() => setVisor(i));
  };

  // La lupa sigue al puntero: el origen del aumento es el punto bajo el ratón.
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !window.matchMedia(CON_LUPA).matches) return;
    const foto = (e.target as Element).closest<HTMLElement>("[data-diapositiva]");
    const img = foto?.querySelector("img");
    if (!foto || !img) return;
    const r = foto.getBoundingClientRect();
    img.style.transformOrigin = `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}% ${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`;
    if (!("lupa" in foto.dataset)) foto.dataset.lupa = "";
  };
  const soltarLupa = (e: PointerEvent<HTMLDivElement>) => {
    for (const el of e.currentTarget.querySelectorAll<HTMLElement>("[data-lupa]")) delete el.dataset.lupa;
  };

  // En el celular, dos toques seguidos en el mismo lugar abren el visor.
  const alSoltar = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    const previo = toque.current;
    if (previo && e.timeStamp - previo.t < 320 && Math.hypot(e.clientX - previo.x, e.clientY - previo.y) < 30) {
      toque.current = null;
      abrir(actual);
      return;
    }
    toque.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  };

  // Ir de la foto de estudio a la real (la primera del catálogo) y volver.
  const real = fotos[0]?.estudio ? fotos.findIndex((f) => !f.estudio) : -1;
  const enEstudio = !!fotos[actual]?.estudio;

  return (
    <div>
      <div className="relative">
        <div
          ref={tira}
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== actual) setActual(i);
          }}
          onPointerMove={mover}
          onPointerLeave={soltarLupa}
          onPointerUp={alSoltar}
          onTouchStart={(e) => {
            if (e.touches.length === 2) abrir(actual);
          }}
          onClick={(e) => {
            if (window.matchMedia(CON_LUPA).matches && (e.target as Element).closest("[data-diapositiva]")) abrir(actual);
          }}
          tabIndex={fotos.length > 1 ? 0 : -1}
          role="region"
          data-galeria
          aria-label={fotos.length > 1 ? `Fotos de ${nombre}, ${fotos.length} en total` : `Foto de ${nombre}`}
          className="galeria flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        >
          {fotos.map((f, i) => {
            const foto = (
              <div
                key={f.base}
                data-diapositiva
                data-actual={i === actual ? "" : undefined}
                className={`relative aspect-square w-full shrink-0 snap-center overflow-hidden sm:aspect-[4/5] ${ESCENA}`}
              >
                <FotoProducto
                  foto={f}
                  alt={`${nombre}, ${f.estudio ? "foto de estudio" : "foto real"}${fotos.length > 1 ? `, ${i + 1} de ${fotos.length}` : ""}`}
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
        {real > 0 && (
          <button
            type="button"
            onClick={() => irA(enEstudio ? real : 0)}
            className="absolute top-3 right-3 flex min-h-11 items-center bg-fondo px-4 text-[0.9375rem] font-semibold transition-colors hover:bg-rosa"
          >
            {enEstudio ? "Ver foto real" : "Ver foto de estudio"}
          </button>
        )}
        <button
          type="button"
          data-ampliar
          onClick={() => abrir(actual)}
          onPointerEnter={() => void pedirVisor()}
          className="absolute right-3 bottom-3 flex min-h-11 min-w-11 items-center justify-center gap-2 bg-fondo px-3 text-[0.9375rem] font-semibold transition-colors hover:bg-rosa"
        >
          <Lupa />
          <span className="max-sm:sr-only">Ampliar</span>
          <span className="sr-only"> la foto</span>
        </button>
      </div>
      {fotos.length > 1 && (
        // Puntos del celular: cada uno lleva a su foto con un área de 44 px, aunque se dibuje pequeño.
        <ul className="mt-1 flex justify-center sm:hidden" aria-label="Fotos">
          {fotos.map((f, i) => (
            <li key={f.base}>
              <button
                type="button"
                onClick={() => irA(i)}
                aria-label={`Ver la foto ${i + 1} de ${fotos.length}${f.estudio ? ", de estudio" : ""}`}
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
                aria-label={`Ver la foto ${i + 1}${f.estudio ? ", de estudio" : ""}`}
                aria-current={i === actual ? "true" : undefined}
                className={`relative block aspect-[4/5] w-16 transition-[outline-color] sm:w-20 ${ESCENA} ${i === actual ? "outline-3 outline-offset-2 outline-tinta" : "outline-3 outline-offset-2 outline-transparent hover:outline-etiqueta"}`}
              >
                <FotoProducto foto={f} alt="" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {visor !== null && Visor && (
        <Visor
          fotos={fotos}
          nombre={nombre}
          inicio={visor}
          cerrar={(i) => {
            setVisor(null);
            if (i !== actual) irA(i, true);
          }}
        />
      )}
    </div>
  );
}
