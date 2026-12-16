"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { formatoCOP } from "@/lib/precios";
import { baldosa, rutaProducto, srcFoto, srcSetFoto, type Tarjeta } from "@/lib/tarjeta";
import { AccionPortada } from "./AccionPortada";
import { InterruptorModo } from "@/components/InterruptorModo";
import { TitularLineas } from "@/components/TitularLineas";

interface Props {
  items: Tarjeta[];
  /** El que arranca al centro. */
  inicial: number;
}

/**
 * Primer pantallazo (PLAN §3.1, dirección «line-up on an arc»): qué es, dónde y qué hacer,
 * y los productos en fila sobre el color del que está al centro. Se arrastra, se desliza con
 * el dedo, se mueve con las flechas o tocando uno de los de los lados.
 */
export function ArcoPortada({ items, inicial }: Props) {
  const lista = useRef<HTMLUListElement>(null);
  const [actual, setActual] = useState(inicial);
  const arrastre = useRef<{ x: number; izquierda: number; movido: boolean } | null>(null);
  const t = items[actual];

  function paso(): number {
    // Ancho de maqueta, sin la escala del arco (getBoundingClientRect la incluiría).
    return (lista.current?.firstElementChild as HTMLElement | null)?.offsetWidth || 1;
  }

  function irA(i: number, suave = true) {
    const ul = lista.current;
    if (!ul) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ul.scrollTo({ left: i * paso(), behavior: suave && !quieto ? "smooth" : "instant" });
  }

  // Arranca con el del medio al centro (antes de pintar, para que no salte).
  useLayoutEffect(() => {
    const ul = lista.current;
    if (ul && Math.abs(ul.scrollLeft - inicial * paso()) > 2) ul.scrollLeft = inicial * paso();
  }, [inicial]);

  useEffect(() => {
    const ul = lista.current;
    if (!ul) return;
    const conLinea = CSS.supports("animation-timeline: view()");
    let marco = 0;
    const medir = () => {
      marco = 0;
      const w = paso();
      setActual(Math.max(0, Math.min(items.length - 1, Math.round(ul.scrollLeft / w))));
      if (conLinea) return;
      // Respaldo: el mismo arco calculado a mano.
      const centro = ul.scrollLeft + ul.clientWidth / 2;
      const factor = w / ul.clientWidth > 0.4 ? 0.6 : w / ul.clientWidth > 0.25 ? 0.65 : 0.7;
      for (const li of Array.from(ul.children) as HTMLElement[]) {
        const d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - centro) / w;
        const escala = Math.max(0.3, factor ** d);
        li.style.transform = `translateY(${-Math.min(9, d * 3)}%) scale(${escala})`;
        li.style.filter = d < 0.05 ? "" : `brightness(${Math.max(0.66, 1 - d * 0.12)})`;
      }
    };
    const alMover = () => {
      if (!marco) marco = requestAnimationFrame(medir);
    };
    medir();
    ul.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      cancelAnimationFrame(marco);
      ul.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
    };
  }, [items.length]);

  // Con el ratón, la fila también se arrastra (en táctil ya lo hace el navegador).
  function alBajar(e: PointerEvent<HTMLUListElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    arrastre.current = { x: e.clientX, izquierda: e.currentTarget.scrollLeft, movido: false };
  }
  function alArrastrar(e: PointerEvent<HTMLUListElement>) {
    const a = arrastre.current;
    if (!a) return;
    const dx = e.clientX - a.x;
    if (!a.movido && Math.abs(dx) < 6) return;
    if (!a.movido) {
      a.movido = true;
      e.currentTarget.dataset.arrastrando = "";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    e.currentTarget.scrollLeft = a.izquierda - dx;
  }
  function alSoltar(e: PointerEvent<HTMLUListElement>) {
    const a = arrastre.current;
    if (!a) return;
    const ul = e.currentTarget;
    if (a.movido) {
      delete ul.dataset.arrastrando;
      irA(Math.max(0, Math.min(items.length - 1, Math.round(ul.scrollLeft / paso()))));
      // El clic que llega al soltar no debe abrir la ficha.
      window.setTimeout(() => (arrastre.current = null), 0);
    } else {
      arrastre.current = null;
    }
  }

  function alTocar(i: number, e: MouseEvent<HTMLAnchorElement>) {
    if (arrastre.current?.movido) {
      e.preventDefault();
      return;
    }
    // El de un lado viene al centro; el del centro abre su ficha.
    if (i !== actual) {
      e.preventDefault();
      irA(i);
    }
  }

  function alTeclear(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const destino = Math.max(0, Math.min(items.length - 1, actual + (e.key === "ArrowRight" ? 1 : -1)));
    lista.current?.querySelectorAll("a")[destino]?.focus({ preventScroll: true });
    irA(destino);
  }

  return (
    <section
      aria-labelledby="titulo-portada"
      className={`relative overflow-clip transition-colors duration-300 ease-[var(--ease-sello)] ${baldosa(t.ref)}`}
    >
      <div className="marco flex flex-col gap-6 pt-6 sm:pt-10 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-[36rem] lg:max-w-[52rem]">
          <h1
            id="titulo-portada"
            className="titular-lineas text-[clamp(2rem,9.2vw,2.75rem)] font-semibold lg:text-[clamp(3rem,4.8vw,5rem)] lg:leading-[1.02]"
          >
            <TitularLineas partes={["Maquillaje en Pasto,", "al detal y por mayor"]} />
          </h1>
          {/* Medida en rem, no en ch: el ch cambia con la fuente y el párrafo perdía una línea al llegar Figtree (CLS). */}
          <p className="mt-4 max-w-[26rem] text-[1.0625rem] sm:mt-5">
            653 referencias de maquillaje, cuidado facial, brochas y accesorios. Lleva una sola pieza o surte tu
            negocio desde {formatoCOP(150_000)}, y haz tu pedido por WhatsApp.
          </p>
          {/* En el celular y la tableta el botón va aquí, a la vista sin bajar (PLAN-R8 §C). */}
          <div className="mt-5 lg:hidden">
            <AccionPortada ancho />
          </div>
          {/* En el celular el interruptor de precios no está en la cabecera: va bajo el botón, que cambia con él. */}
          <div className="mt-3 flex items-center gap-3 md:hidden">
            <span aria-hidden className="text-base">
              Precios
            </span>
            <InterruptorModo grupo="modo-compra-contenido" />
          </div>
        </div>
        <div className="hidden lg:block">
          <AccionPortada />
        </div>
      </div>

      <ul
        ref={lista}
        aria-label="Productos destacados: desliza o usa las flechas"
        className="arco mt-4 select-none lg:-mt-6"
        onPointerDown={alBajar}
        onPointerMove={alArrastrar}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onKeyDown={alTeclear}
      >
        {items.map((p, i) => (
          <li key={p.ref} data-inicial={i === inicial ? "" : undefined}>
            <Link
              href={rutaProducto(p.slug)}
              onClick={(e) => alTocar(i, e)}
              onFocus={(e) => i !== actual && e.currentTarget.matches(":focus-visible") && irA(i)}
              draggable={false}
              className="outline-offset-[-6px]"
            >
              {p.foto && (
                // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
                <img
                  src={srcFoto(p.foto.base, 800)}
                  srcSet={srcSetFoto(p.foto.base)}
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 31vw, 72vw"
                  width={800}
                  height={1000}
                  alt={p.nombre}
                  draggable={false}
                  loading={Math.abs(i - inicial) <= 1 ? "eager" : "lazy"}
                  fetchPriority={i === inicial ? "high" : undefined}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="marco pt-2 pb-8 text-center sm:pb-10 lg:pt-0 lg:pb-8" aria-hidden>
        <div className="flex min-h-[2em] flex-col justify-end text-[clamp(1.5rem,6vw,2.5rem)] lg:text-[clamp(1.75rem,2.6vw,2.5rem)]">
          <p className="mx-auto max-w-[13.25em] font-titular leading-none font-semibold tracking-[-0.02em] text-balance">
            {t.nombre}
          </p>
        </div>
        <p className="cifras mt-2 text-[1.0625rem]">
          <span className="solo-detal">{formatoCOP(t.detal)} al detal</span>
          <span className="solo-mayor">{formatoCOP(t.mayor)} por mayor</span>
          <span className="text-tinta-suave"> · Ref. {t.ref}</span>
        </p>
      </div>

    </section>
  );
}
