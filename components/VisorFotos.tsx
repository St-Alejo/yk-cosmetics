"use client";

import { useEffect, useRef, useState, type PointerEvent as EventoPuntero } from "react";
import type { FotoGaleria } from "@/lib/tarjeta";
import { Imagen } from "./Imagen";
import { Cerrar, Flecha } from "./Iconos";

export interface PropsVisor {
  fotos: FotoGaleria[];
  nombre: string;
  /** La foto con que abre. */
  inicio: number;
  /** Al cerrar, con la foto que quedó a la vista, para que la galería quede en ella. */
  cerrar: (actual: number) => void;
}

const MAXIMO = 4;
const DOBLE = 2.5;

interface Vista {
  s: number;
  x: number;
  y: number;
}
interface Punto {
  x: number;
  y: number;
}

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Visor a pantalla completa de la ficha (R9.3, PLAN-R9 §4): las fotos sobre la escena, de a una,
 * deslizando de lado. Se acerca con el pellizco (hasta 4×) o con doble toque / doble clic (2,5×,
 * en el punto tocado), y acercado se arrastra. Flechas del teclado o de la pantalla para cambiar
 * de foto; Esc o «Cerrar» para salir, con el foco de vuelta donde estaba (lo hace el `<dialog>`).
 *
 * Todo el gesto mueve una sola capa con `transform`, sin tocar el layout. Lo pide Galeria en
 * reposo: no pesa en la primera carga.
 */
export function VisorFotos({ fotos, nombre, inicio, cerrar }: PropsVisor) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const tira = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(inicio);
  const [acercado, setAcercado] = useState(false);
  const actualRef = useRef(inicio);
  const vista = useRef<Vista>({ s: 1, x: 0, y: 0 });
  const punteros = useRef(new Map<number, Punto & { x0: number; y0: number }>());
  const gesto = useRef<(Vista & { d: number; m: Punto }) | null>(null);
  const toque = useRef<{ t: number } & Punto>(null);
  // Con el dedo el doble toque lo cuenta `arriba`; el navegador además puede mandar dblclick.
  const tipo = useRef("");

  useEffect(() => {
    const d = dialogo.current;
    const el = tira.current;
    if (!d || !el) return;
    if (!d.open) d.showModal();
    el.scrollLeft = inicio * el.clientWidth;
    // Solo al abrir: después manda la persona.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capaDe = (i: number) => tira.current?.children[i]?.querySelector<HTMLElement>("[data-zoom]") ?? null;

  /** Centro de la foto en pantalla (la diapositiva no se transforma: su caja es la de reposo). */
  const centro = (capa: HTMLElement): Punto => {
    const r = (capa.parentElement ?? capa).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const pintar = (capa: HTMLElement, animar: boolean) => {
    const v = vista.current;
    const ancho = capa.clientWidth;
    const alto = capa.clientHeight;
    v.x = limitar(v.x, -((v.s - 1) * ancho) / 2, ((v.s - 1) * ancho) / 2);
    v.y = limitar(v.y, -((v.s - 1) * alto) / 2, ((v.s - 1) * alto) / 2);
    capa.style.transition = animar && !quieto() ? "transform 240ms cubic-bezier(0.16, 1, 0.3, 1)" : "none";
    capa.style.transform = v.s === 1 ? "" : `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    const mas = v.s > 1;
    setAcercado((a) => (a === mas ? a : mas));
  };

  const reiniciar = (capa: HTMLElement | null, animar = false) => {
    vista.current = { s: 1, x: 0, y: 0 };
    gesto.current = null;
    if (capa) pintar(capa, animar);
  };

  /** Doble toque o doble clic: acerca 2,5× en ese punto, o vuelve a la foto entera. */
  const alternar = (capa: HTMLElement, p: Punto) => {
    if (vista.current.s > 1) {
      reiniciar(capa, true);
      return;
    }
    const c = centro(capa);
    // El punto tocado queda bajo el dedo: t = m − s·m (con s₀ = 1 y t₀ = 0).
    vista.current = { s: DOBLE, x: -(DOBLE - 1) * (p.x - c.x), y: -(DOBLE - 1) * (p.y - c.y) };
    pintar(capa, true);
  };

  const empezar = (capa: HTMLElement) => {
    const ps = [...punteros.current.values()];
    if (ps.length === 0) {
      gesto.current = null;
      return;
    }
    const c = centro(capa);
    const [a, b] = ps;
    const m = b ? { x: (a.x + b.x) / 2 - c.x, y: (a.y + b.y) / 2 - c.y } : { x: a.x - c.x, y: a.y - c.y };
    gesto.current = { ...vista.current, d: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, m };
  };

  const abajo = (e: EventoPuntero<HTMLElement>) => {
    const capa = e.currentTarget;
    tipo.current = e.pointerType;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    // Con dos dedos, o ya acercada, el gesto es del visor y no de la tira.
    if (punteros.current.size > 1 || vista.current.s > 1) capa.setPointerCapture(e.pointerId);
    empezar(capa);
  };

  const mover = (e: EventoPuntero<HTMLElement>) => {
    const p = punteros.current.get(e.pointerId);
    const g = gesto.current;
    if (!p || !g) return;
    p.x = e.clientX;
    p.y = e.clientY;
    const capa = e.currentTarget;
    const c = centro(capa);
    const ps = [...punteros.current.values()];
    if (ps.length >= 2 && g.d > 0) {
      const [a, b] = ps;
      const s = limitar((g.s * Math.hypot(a.x - b.x, a.y - b.y)) / g.d, 1, MAXIMO);
      const m = { x: (a.x + b.x) / 2 - c.x, y: (a.y + b.y) / 2 - c.y };
      // El punto de la foto que estaba entre los dedos sigue entre los dedos.
      vista.current = { s, x: m.x - (s * (g.m.x - g.x)) / g.s, y: m.y - (s * (g.m.y - g.y)) / g.s };
    } else if (ps.length === 1 && g.s > 1) {
      vista.current = { s: g.s, x: g.x + (p.x - c.x - g.m.x), y: g.y + (p.y - c.y - g.m.y) };
    } else {
      return;
    }
    pintar(capa, false);
  };

  const arriba = (e: EventoPuntero<HTMLElement>) => {
    const capa = e.currentTarget;
    const p = punteros.current.get(e.pointerId);
    punteros.current.delete(e.pointerId);
    if (vista.current.s < 1.05 && vista.current.s !== 1) reiniciar(capa, true);
    empezar(capa);
    if (e.type !== "pointerup" || e.pointerType !== "touch" || !p) return;
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 12 || punteros.current.size > 0) return;
    const previo = toque.current;
    if (previo && e.timeStamp - previo.t < 320 && Math.hypot(e.clientX - previo.x, e.clientY - previo.y) < 40) {
      toque.current = null;
      alternar(capa, { x: e.clientX, y: e.clientY });
    } else {
      toque.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    }
  };

  const irA = (i: number) => {
    const el = tira.current;
    if (!el || i < 0 || i >= fotos.length) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: quieto() ? "instant" : "smooth" });
  };

  return (
    <dialog
      ref={dialogo}
      aria-label={`Fotos de ${nombre}`}
      onClose={() => cerrar(actualRef.current)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") irA(actualRef.current + 1);
        else if (e.key === "ArrowLeft") irA(actualRef.current - 1);
      }}
      className="visor m-0 h-dvh max-h-none w-screen max-w-none bg-escena p-0 text-tinta backdrop:bg-tinta/40" // taste-skill-ignore: visor a pantalla completa
    >
      <div className="flex h-full flex-col">
        <div className="marco flex min-h-16 items-center justify-between gap-4 py-2">
          <p className="cifras text-base" aria-live="polite">
            <span className="font-semibold">{fotos[actual]?.estudio ? "Foto de estudio" : "Foto real"}</span>
            {fotos.length > 1 && (
              <span className="text-tinta-suave">
                {" "}
                · {actual + 1} de {fotos.length}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className="flex min-h-11 items-center gap-2 bg-fondo px-4 font-semibold transition-colors hover:bg-rosa"
          >
            <Cerrar />
            Cerrar
          </button>
        </div>

        <div
          ref={tira}
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i === actualRef.current) return;
            // La foto que se deja vuelve a verse entera.
            reiniciar(capaDe(actualRef.current));
            actualRef.current = i;
            setActual(i);
          }}
          className={`flex min-h-0 flex-1 snap-x snap-mandatory overscroll-contain [scrollbar-width:none] ${acercado ? "overflow-hidden" : "overflow-x-auto"}`}
        >
          {fotos.map((f, i) => (
            <div key={f.base} className="relative h-full w-full shrink-0 snap-center overflow-hidden">
              <div
                data-zoom
                onPointerDown={abajo}
                onPointerMove={mover}
                onPointerUp={arriba}
                onPointerCancel={arriba}
                onDoubleClick={(e) => tipo.current !== "touch" && alternar(e.currentTarget, { x: e.clientX, y: e.clientY })}
                className={`absolute inset-0 select-none ${acercado ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-zoom-in touch-pan-x"}`}
              >
                <Imagen
                  base={f.base}
                  ancho={800}
                  sizes="100vw"
                  width={800}
                  height={1000}
                  alt={`${nombre}, ${f.estudio ? "foto de estudio" : "foto real"}${fotos.length > 1 ? `, ${i + 1} de ${fotos.length}` : ""}`}
                  draggable={false}
                  decoding="async"
                  loading={Math.abs(i - inicio) <= 1 ? "eager" : "lazy"}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="marco flex min-h-16 items-center justify-between gap-4 py-2">
          <p className="text-sm text-tinta-suave">
            <span className="visor-tactil">Pellizca o toca dos veces para acercar.</span>
            <span className="visor-raton">Doble clic para acercar; con las flechas cambias de foto.</span>
          </p>
          {fotos.length > 1 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => irA(actual - 1)}
                disabled={actual === 0}
                aria-label="Foto anterior"
                className="grid size-11 place-items-center bg-fondo transition-colors hover:bg-rosa disabled:opacity-40"
              >
                <Flecha className="rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => irA(actual + 1)}
                disabled={actual === fotos.length - 1}
                aria-label="Foto siguiente"
                className="grid size-11 place-items-center bg-fondo transition-colors hover:bg-rosa disabled:opacity-40"
              >
                <Flecha />
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
