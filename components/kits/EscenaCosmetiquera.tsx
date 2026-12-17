"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BOCA, LUGARES } from "@/lib/cosmetiquera";
import { cuandoLibre } from "@/lib/movimiento";
import { Secuencia } from "@/lib/secuencia";

/**
 * Cabecera de /kits: «La cosmetiquera» (PLAN-REDISENO §5.2). Una cosmetiquera YK renderizada en
 * Cycles se abre con el scroll (48 fotogramas en un lienzo 2D) y de su boca suben, en HTML, los
 * recortes de los productos del primer kit. El texto de la cabecera va a la izquierda.
 *
 * Quién ve qué lo decide el CSS antes de pintar (app/globals.css, «cosmetiquera»), con las marcas
 * `data-js` y `data-ahorro` que pone el script del <head>: pantalla ancha y apaisada, con
 * movimiento, con JS y sin ahorro de datos → la escena; todo lo demás → la foto de la cosmetiquera
 * abierta con los productos arriba. Así no hay salto al hidratar.
 */

export type ProductoEscena = { ref: string; nombre: string; foto: string | null };

type Props = {
  children: ReactNode;
  kit: { nombre: string; tope: string; href: string; productos: ProductoEscena[] };
};

const ESCENA = "(min-width: 1024px) and (min-aspect-ratio: 5/4) and (prefers-reduced-motion: no-preference)";
/** El estuche se abre en la primera parte del recorrido; luego suben los productos, uno tras otro. */
const FIN_FOTOGRAMAS = 0.6;
const SUBEN_DESDE = 0.5;
const SUBE_DURA = 0.26;
const SUBE_ESCALON = 0.1;
const FOCO_X = 0.5;

/** Recorta lo que queda por debajo del borde de adelante de la boca: los productos salen de adentro. */
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const RECORTE = `polygon(0 0, 100% 0, 100% ${pct(BOCA.frente_der[1])}, ${pct(BOCA.frente_der[0])} ${pct(BOCA.frente_der[1])}, ${pct(BOCA.frente_izq[0])} ${pct(BOCA.frente_izq[1])}, 0 ${pct(BOCA.frente_izq[1])})`;

function Capa({ productos, refs }: { productos: ProductoEscena[]; refs?: React.RefObject<(HTMLImageElement | null)[]> }) {
  return (
    <div className="cosme-capa" style={{ clipPath: RECORTE }}>
      {productos.map((p, i) => {
        const l = LUGARES[i % LUGARES.length];
        return p.foto ? (
          // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
          <img
            key={p.ref}
            ref={(el) => {
              if (refs) refs.current[i] = el;
            }}
            src={`${p.foto}-400.webp`}
            width={400}
            height={500}
            alt=""
            decoding="async"
            className="cosme-producto"
            style={{ "--x": l.x, "--y": l.y, "--w": l.w, "--giro": `${l.giro}deg` } as CSSProperties}
          />
        ) : null;
      })}
    </div>
  );
}

export function EscenaCosmetiquera({ children, kit }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const capa = useRef<HTMLDivElement>(null);
  const productos = useRef<(HTMLImageElement | null)[]>([]);
  const [viva, setViva] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(ESCENA);
    const decidir = () =>
      setViva(mq.matches && document.documentElement.hasAttribute("data-js") && !document.documentElement.hasAttribute("data-ahorro"));
    decidir();
    mq.addEventListener("change", decidir);
    return () => mq.removeEventListener("change", decidir);
  }, []);

  useEffect(() => {
    if (!viva) return;
    const caja = raiz.current!;
    const pis = pista.current!;
    const cnv = lienzo.current!;
    const sec = new Secuencia(cnv, "/seq/cosmetiquera");
    sec.focoX = FOCO_X;
    let preparada = false;
    let vivo = true;
    let cuadro = 0;

    // La capa de productos tapa justo el fotograma pintado (en píxeles CSS del lienzo).
    const ubicarCapa = () => {
      const e = sec.encaje();
      const c = capa.current;
      if (!e || !c || !cnv.clientWidth) return;
      const dpr = cnv.width / cnv.clientWidth;
      Object.assign(c.style, { left: `${e.dx / dpr}px`, top: `${e.dy / dpr}px`, width: `${e.dw / dpr}px`, height: `${e.dh / dpr}px` });
    };
    const leer = () => {
      cuadro = 0;
      const r = pis.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      caja.style.setProperty("--p", p.toFixed(4));
      productos.current.forEach((img, i) => {
        const t = Math.min(1, Math.max(0, (p - SUBEN_DESDE - i * SUBE_ESCALON) / SUBE_DURA));
        img?.style.setProperty("--sube", (1 - (1 - t) ** 3).toFixed(3));
      });
      if (preparada) sec.pintar(Math.min(1, p / FIN_FOTOGRAMAS) * (sec.total - 1));
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(leer);
    };
    const medir = () => {
      if (preparada) {
        sec.medir();
        ubicarCapa();
      }
      pedir();
    };

    sec.onProgreso = (listos) => {
      if (listos === 1) caja.dataset.lienzo = "";
    };
    // Sin fotogramas (red caída, 404): queda la foto de la cosmetiquera abierta.
    sec.onFallo = () => {
      if (!vivo) return;
      const primero = caja.querySelector<HTMLImageElement>(".cosme-primero");
      if (primero) primero.src = "/escenas/cosmetiquera/abierta-800.webp";
    };

    // Los fotogramas, después de la carga y en reposo: no compiten con lo que se ve primero.
    let cancelar = () => {};
    const empezar = () => {
      cancelar = cuandoLibre(async () => {
        if (!(await sec.preparar()) || !vivo) return;
        preparada = true;
        medir();
        void sec.cargar();
      });
    };
    if (document.readyState === "complete") empezar();
    else window.addEventListener("load", empezar, { once: true });
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", medir);
    leer();

    const imgs = productos.current;
    return () => {
      vivo = false;
      cancelar();
      cancelAnimationFrame(cuadro);
      window.removeEventListener("load", empezar);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", medir);
      sec.destruir();
      delete caja.dataset.lienzo;
      caja.style.removeProperty("--p");
      for (const img of imgs) img?.style.removeProperty("--sube");
    };
  }, [viva]);

  const pie = (
    <>
      Del kit hasta {kit.tope}, «{kit.nombre}»:{" "}
      {kit.productos.map((p, i) => (
        <span key={p.ref}>
          {p.nombre} ({p.ref}){i < kit.productos.length - 2 ? ", " : i === kit.productos.length - 2 ? " y " : "."}
        </span>
      ))}{" "}
      <a href={kit.href} className="font-semibold underline underline-offset-4 hover:text-beso-hondo">
        Ver el kit
      </a>
    </>
  );

  return (
    // Bajo 1024 px, hueso: la foto de la cosmetiquera trae su propio rosa claro y queda como baldosa,
    // aparte del título (en rosa claro se leían como un solo bloque).
    <div ref={raiz} className="cosme bg-hueso lg:bg-rosa-claro" data-viva={viva ? "" : undefined}>
      <div ref={pista} className="cosme-pista">
        <div className="cosme-escenario">
          <div className="marco cosme-rejilla">
            <div className="cosme-texto">
              {children}
              <p className="cosme-pie mt-8 max-w-[33.33em] text-base">{pie}</p>
            </div>
            <figure className="cosme-quieta">
              {/* eslint-disable-next-line @next/next/no-img-element -- render de Cycles pregenerado */}
              <img
                src="/escenas/cosmetiquera/abierta-800.webp"
                srcSet="/escenas/cosmetiquera/abierta-480.webp 480w, /escenas/cosmetiquera/abierta-800.webp 800w"
                sizes="(min-width: 768px) 46vw, 100vw"
                width={800}
                height={880}
                alt="Cosmetiquera YK abierta, con los productos del kit asomando"
                fetchPriority="high"
                className="block h-auto w-full"
              />
              <Capa productos={kit.productos} />
            </figure>
          </div>
          <div className="cosme-cuadro" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element -- primer fotograma mientras llegan los demás */}
            <img src="/seq/cosmetiquera/poster.webp" alt="" loading="lazy" decoding="async" className="cosme-primero" />
            <canvas ref={lienzo} className="cosme-lienzo" />
            <div ref={capa} className="cosme-capa-viva">
              <Capa productos={kit.productos} refs={productos} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
