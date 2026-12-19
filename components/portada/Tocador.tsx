"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { brillar } from "@/lib/brillo";
import type { EstiloPieza } from "@/lib/grupo";
import { formatoCOP } from "@/lib/precios";
import { Imagen } from "@/components/Imagen";

export interface PiezaVista {
  ref: string;
  slug: string;
  nombre: string;
  detal: number;
  mayor: number;
  foto: string;
  sizes: string;
  estilo: EstiloPieza;
}

export interface ComposicionVista {
  tema: string;
  piezas: PiezaVista[];
}

/** Cada cuánto cambia (PLAN-R9 §4): 7 s, con fundido de 800 ms. */
const CAMBIO = 7000;
/** Cuánto antes del cambio pide sus fotos la composición que sigue. */
const ANTES = 2000;

/**
 * El «Tocador» de la portada (R9.5, PLAN-R9 §6): cinco recortes de estudio sobre un mismo suelo,
 * con rótulo de espécimen. Cuatro composiciones (cuidado facial, labios, ojos y niñas) cambian
 * cada 7 s: la nueva entra con un fundido, sus productos suben escalonados y el brillo cruza la
 * principal (globals.css, .tocador). Se detiene con el puntero encima, con el foco adentro, con
 * la pestaña oculta, fuera de la vista y con el botón de pausa; con «reducir movimiento» queda
 * quieta en la primera.
 *
 * Solo la primera composición pide sus fotos al cargar. La siguiente las pide 2 s antes de entrar,
 * y solo si el tocador sigue girando a la vista; al pasar por un punto o elegirlo se piden las de
 * esa. Quien baja sin mirarlo no carga composiciones que no va a ver (PLAN-R9 §5: imágenes de la
 * portada ≤ 1,4 MB).
 */
export function Tocador({ composiciones }: { composiciones: ComposicionVista[] }) {
  const [activa, setActiva] = useState(0);
  // Bit i encendido: la composición i ya pidió sus fotos. Al principio, solo la primera.
  const [pedidas, setPedidas] = useState(1);
  const pedir = useCallback((i: number) => setPedidas((b) => b | (1 << i)), []);
  const [pausada, setPausada] = useState(false);
  const [quieta, setQuieta] = useState(true);
  const motivos = useRef(new Set<string>());
  const brillos = useRef<(HTMLSpanElement | null)[]>([]);
  const fotos = useRef<(HTMLImageElement | null)[]>([]);
  const primera = useRef(true);
  const n = composiciones.length;

  // Lo que la detiene sin que nadie toque el botón: puntero, foco, pestaña oculta, fuera de vista.
  const marcar = useCallback((motivo: string, si: boolean) => {
    if (si) motivos.current.add(motivo);
    else motivos.current.delete(motivo);
    setQuieta(motivos.current.size > 0);
  }, []);

  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const movimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
    const alMovimiento = () => marcar("movimiento", movimiento.matches);
    const alOcultar = () => marcar("oculta", document.hidden);
    alMovimiento();
    alOcultar();
    movimiento.addEventListener("change", alMovimiento);
    document.addEventListener("visibilitychange", alOcultar);
    const vista = new IntersectionObserver(([e]) => marcar("fuera", !e.isIntersecting));
    if (raiz.current) vista.observe(raiz.current);
    return () => {
      movimiento.removeEventListener("change", alMovimiento);
      document.removeEventListener("visibilitychange", alOcultar);
      vista.disconnect();
    };
  }, [marcar]);

  useEffect(() => {
    if (pausada || quieta) return;
    const siguiente = (activa + 1) % n;
    const antes = window.setTimeout(() => pedir(siguiente), CAMBIO - ANTES);
    const t = window.setTimeout(() => setActiva(siguiente), CAMBIO);
    return () => {
      window.clearTimeout(antes);
      window.clearTimeout(t);
    };
  }, [activa, pausada, quieta, n, pedir]);

  // El brillo cruza la pieza principal de la que entra, cuando ya va apareciendo.
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    const t = window.setTimeout(() => brillar(brillos.current[activa], fotos.current[activa]), 360);
    return () => window.clearTimeout(t);
  }, [activa]);

  const elegir = (i: number) => {
    pedir(i);
    setActiva(i);
  };

  const principal = (i: number) => composiciones[i].piezas[0];

  return (
    <div
      ref={raiz}
      role="group"
      aria-roledescription="carrusel"
      aria-label="El tocador: productos del catálogo"
      className="tocador"
      onPointerEnter={(e) => e.pointerType === "mouse" && marcar("puntero", true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && marcar("puntero", false)}
      onFocus={() => marcar("foco", true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && marcar("foco", false)}
    >
      <div className="tocador-escenario">
        {composiciones.map((c, i) => (
          <div
            key={c.tema}
            role="group"
            aria-roledescription="composición"
            aria-label={`${c.tema}, ${i + 1} de ${n}`}
            className="tocador-composicion grupo"
            data-activa={i === activa ? "" : undefined}
            inert={i !== activa}
          >
            {c.piezas.map((p, j) => (
              <Link
                key={p.ref}
                href={`/producto/${p.slug}`}
                className="grupo-pieza"
                style={{ ...p.estilo, "--i": j } as CSSProperties}
              >
                <Imagen
                  ref={j === 0 ? (el) => void (fotos.current[i] = el) : undefined}
                  base={p.foto}
                  sizes={p.sizes}
                  width={800}
                  height={1000}
                  alt={p.nombre}
                  diferida={!(pedidas & (1 << i))}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 && j === 0 ? "high" : undefined}
                  draggable={false}
                />
                {j === 0 && <span ref={(el) => void (brillos.current[i] = el)} aria-hidden className="brillo" />}
              </Link>
            ))}
          </div>
        ))}
      </div>

      <div className="tocador-pie">
        <div className="grid">
          {composiciones.map((c, i) => {
            const p = principal(i);
            return (
              <p
                key={c.tema}
                className="tocador-rotulo [grid-area:1/1]"
                data-activa={i === activa ? "" : undefined}
                // Los rótulos de las otras composiciones son alternativas ocultas, como las
                // diapositivas de un carrusel: fuera del árbol accesible y del orden del teclado.
                inert={i !== activa}
                aria-hidden={i !== activa || undefined}
              >
                <span className="block font-titular text-titular-3">{p.nombre}</span>
                <span className="cifras mt-1 block text-base">
                  <span className="solo-detal">{formatoCOP(p.detal)} al detal</span>
                  <span className="solo-mayor">{formatoCOP(p.mayor)} por mayor</span>
                  <span className="text-tinta-suave"> · Ref. {p.ref} · </span>
                  <Link
                    href={`/producto/${p.slug}`}
                    tabIndex={i === activa ? undefined : -1}
                    aria-label={`Ver ${p.nombre}`}
                    className="font-semibold underline underline-offset-4 hover:text-beso-hondo"
                  >
                    Ver
                  </Link>
                </span>
              </p>
            );
          })}
        </div>
        <div className="tocador-controles flex items-center">
          {composiciones.map((c, i) => (
            <button
              key={c.tema}
              type="button"
              aria-label={c.tema}
              aria-current={i === activa}
              onPointerEnter={() => pedir(i)}
              onFocus={() => pedir(i)}
              onClick={() => elegir(i)}
              className="tocador-punto"
            />
          ))}
          <button
            type="button"
            aria-label={pausada ? "Seguir cambiando las composiciones" : "Detener las composiciones"}
            onClick={() => setPausada((p) => !p)}
            className="tocador-pausa"
          >
            {pausada ? (
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14">
                <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14">
                <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
