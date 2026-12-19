"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Rueda } from "@/components/Rueda";
import { cuandoLibre, prefiereQuieto } from "@/lib/movimiento";
import { Secuencia } from "@/lib/secuencia";

/**
 * Escena «El beso» (PLAN-REDISENO §5.1), justo después del primer pantallazo.
 *
 * El labial YK es un objeto de la marca, no un producto del catálogo: no lleva tono ni precio.
 * Se renderizó en Cycles (scripts/blender/labial.py) porque en tiempo real no llegaba a verse como
 * una foto (research/3d/comparacion-labial.jpg).
 *
 * - Sin JS, en el celular, en tabletas en vertical, con «reducir movimiento» o con ahorro de datos:
 *   tres fotos quietas del mismo labial (cerrado, destapado, bala afuera), cada una con su frase.
 *   Bajo 1024 px el campo es hueso y las fotos quedan como baldosas rosas: si fuera rosa, se leería
 *   como el mismo bloque del titular, que casi siempre está en rosa.
 * - En pantallas anchas: el escenario queda fijo mientras se bajan dos pantallas; el lienzo ocupa la
 *   columna derecha (el texto nunca queda encima de la imagen) y el scroll elige el fotograma (72),
 *   la frase activa y, al final, el beso del logo se estampa donde el labial tocó el lente. No se
 *   secuestra el scroll: la barra manda y la escena termina.
 * - Los fotogramas (0,5 MB) se piden cuando la escena está a 1,5 pantallas y la página ya cargó;
 *   al salir de la página se sueltan (Next guarda la página anterior oculta).
 * - En el celular (R10.1) es un solo bloque rosa de menos de una pantalla: el labial a todo el
 *   ancho y debajo una frase a la vez. Con movimiento, los mismos fotogramas de Cycles corren solos
 *   como un video corto (scripts/beso_corto.py, 100 KB): cada vuelta se destapa, se acerca, estampa
 *   el beso y pasa a la frase siguiente. Corre solo a la vista, se puede pausar (rayas y botón como
 *   los del tocador) y con «reducir movimiento», ahorro de datos o sin JS queda la foto con las tres
 *   frases.
 */

/** Dónde queda la cara en bisel de la bala en el último fotograma (fracción del fotograma). */
const PUNTA = { x: 0.62, y: 0.45 };
const CON_ESCENA = "(min-width: 1024px) and (min-aspect-ratio: 5/4)";
/** Fracción del recorrido en que empieza cada frase: 1-36 gira y se destapa, 36-50 sube la bala,
 *  50-72 se acerca al lente (fotogramas de 72). */
const CORTES = [0, 0.49, 0.69];
/** El bloque corto del celular (debajo de la tableta, donde las tres baldosas no caben). */
const CON_CORTO = "(max-width: 767px)";
const VIDEO = "/escenas/beso/corto.mp4";
/** Segundo del video en que termina el acercamiento y se estampa el beso (72 fotogramas a 18 fps). */
const SELLO = 3.9;

const BOTON =
  "inline-flex min-h-13 items-center justify-center bg-beso px-7 text-[1.0625rem] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-beso-hondo active:scale-[0.98]";

type Props = { referencias: number; minimo: string };

export function EscenaBeso({ referencias, minimo }: Props) {
  const pasos = [
    {
      titulo: `${referencias} referencias`,
      texto: "Maquillaje, cuidado facial, brochas y accesorios, todo en la misma tienda.",
      foto: "cerrado",
      alt: "Labial YK cerrado, con el beso del logo estampado en la tapa",
    },
    {
      titulo: "Al detal y por mayor",
      texto: `Lleva una sola pieza o surte tu negocio desde ${minimo}.`,
      foto: "destapado",
      alt: "Labial YK destapado, con la tapa de pie al lado",
    },
    {
      titulo: "Tu pedido por WhatsApp",
      texto: "Arma la bolsa aquí y envíala: te confirmamos disponibilidad y total antes de pagar.",
      foto: "bala",
      alt: "Labial YK con la bala frambuesa afuera",
    },
  ];
  const raiz = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [viva, setViva] = useState(false);
  const [paso, setPaso] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const [corto, setCorto] = useState(false);
  const [vuelta, setVuelta] = useState(0);
  const [pausado, setPausado] = useState(false);
  const pausadoRef = useRef(false);
  const tocarRef = useRef(() => {});

  // ¿Corre la escena aquí? Se decide en el cliente; el servidor siempre manda las fotos quietas.
  useEffect(() => {
    const mq = window.matchMedia(CON_ESCENA);
    const mc = window.matchMedia(CON_CORTO);
    const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const decidir = () => {
      const movimiento = !prefiereQuieto() && !conexion?.saveData;
      setViva(mq.matches && movimiento);
      setCorto(mc.matches && movimiento);
    };
    decidir();
    mq.addEventListener("change", decidir);
    mc.addEventListener("change", decidir);
    return () => {
      mq.removeEventListener("change", decidir);
      mc.removeEventListener("change", decidir);
    };
  }, []);

  // El bloque corto del celular: el video se pide cerca de la vista y con la página ya cargada,
  // corre solo mientras se ve y cada vuelta termina en el beso y pasa a la frase siguiente.
  useEffect(() => {
    if (!corto) return;
    const sec = raiz.current!;
    const v = video.current!;
    v.muted = true;
    let vivo = true;
    let visible = false;
    let cargado = false;
    let cuadro = 0;
    let cancelar = () => {};

    const pintar = () => {
      cuadro = 0;
      const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 5.8;
      sec.style.setProperty("--avance", Math.min(1, v.currentTime / d).toFixed(3));
      sec.toggleAttribute("data-sello", v.currentTime >= SELLO);
      if (vivo && !v.paused) cuadro = requestAnimationFrame(pintar);
    };
    const tocar = () => {
      if (!vivo || !visible || !cargado || pausadoRef.current) return;
      v.play().catch((e: DOMException) => {
        // El navegador no deja reproducir solo (ahorro de batería): queda la foto con las frases.
        if (e.name === "NotAllowedError" && vivo) setCorto(false);
      });
    };
    tocarRef.current = () => {
      tocar();
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    };
    const alCorrer = () => {
      sec.dataset.corriendo = "";
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    };
    const alTerminar = () => {
      setVuelta((n) => (n + 1) % 3);
      v.currentTime = 0;
      tocar();
    };
    const alFallar = () => vivo && setCorto(false);
    v.addEventListener("playing", alCorrer);
    v.addEventListener("ended", alTerminar);
    v.addEventListener("error", alFallar);

    const cerca = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        cerca.disconnect();
        cancelar = cuandoLibre(() => {
          if (!vivo) return;
          cargado = true;
          v.preload = "auto";
          v.src = VIDEO;
          tocar();
        });
      },
      { rootMargin: "100% 0px" },
    );
    const vista = new IntersectionObserver(
      (entradas) => {
        visible = entradas.some((e) => e.isIntersecting);
        if (visible) tocar();
        else v.pause();
      },
      { threshold: 0.4 },
    );
    cerca.observe(v);
    vista.observe(v);

    return () => {
      vivo = false;
      cerca.disconnect();
      vista.disconnect();
      cancelar();
      cancelAnimationFrame(cuadro);
      v.removeEventListener("playing", alCorrer);
      v.removeEventListener("ended", alTerminar);
      v.removeEventListener("error", alFallar);
      v.removeAttribute("src");
      v.load();
      tocarRef.current = () => {};
      delete sec.dataset.corriendo;
      sec.removeAttribute("data-sello");
      sec.style.removeProperty("--avance");
    };
  }, [corto]);

  // Ocultar la página con display: none no detiene un video (Next guarda la portada oculta al
  // navegar): se pausa al ocultarse y el efecto de arriba lo retoma al volver.
  useLayoutEffect(() => {
    const v = video.current;
    return () => v?.pause();
  }, [corto]);

  const alternar = () => {
    const p = !pausadoRef.current;
    pausadoRef.current = p;
    setPausado(p);
    if (p) video.current?.pause();
    else tocarRef.current();
  };
  const elegir = (i: number) => {
    setVuelta(i);
    pausadoRef.current = false;
    setPausado(false);
    if (video.current) video.current.currentTime = 0;
    tocarRef.current();
  };

  useEffect(() => {
    if (!viva) return;
    const sec = raiz.current!;
    const pis = pista.current!;
    const cnv = lienzo.current!;
    const s = new Secuencia(cnv, "/seq/beso");
    // El labial está en el 62 % del fotograma: queda centrado en su columna (la derecha del escenario).
    s.focoX = 0.62;
    let preparada = false;
    let vivo = true;
    let cuadro = 0;

    const ubicarSello = () => {
      const e = s.encaje();
      if (!e || !cnv.clientWidth) return;
      const dpr = cnv.width / cnv.clientWidth;
      const cuadro = cnv.parentElement!;
      sec.style.setProperty("--sello-x", `${cuadro.offsetLeft + (e.dx + PUNTA.x * e.dw) / dpr}px`);
      sec.style.setProperty("--sello-y", `${cuadro.offsetTop + (e.dy + PUNTA.y * e.dh) / dpr}px`);
      // El póster de fondo (mientras llegan los fotogramas) con el mismo recorte que el lienzo.
      sec.style.setProperty("--fondo-x", `${e.dx / dpr}px`);
    };
    const leer = () => {
      cuadro = 0;
      const r = pis.getBoundingClientRect();
      const recorrido = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / recorrido));
      sec.style.setProperty("--p", p.toFixed(4));
      setPaso(p >= CORTES[2] ? 2 : p >= CORTES[1] ? 1 : 0);
      if (preparada) s.pintar(p * (s.total - 1));
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(leer);
    };
    const medir = () => {
      if (preparada) {
        s.medir();
        ubicarSello();
      }
      pedir();
    };

    s.onProgreso = (listos) => {
      if (listos === 1) sec.dataset.lienzo = "";
    };
    // Sin fotogramas (red caída, 404): vuelven las fotos quietas.
    s.onFallo = () => vivo && setViva(false);

    let cancelar = () => {};
    const io = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        io.disconnect();
        cancelar = cuandoLibre(async () => {
          if (!(await s.preparar()) || !vivo) return;
          preparada = true;
          ubicarSello();
          leer();
          void s.cargar();
        });
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(sec);
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", medir);
    leer();

    return () => {
      vivo = false;
      io.disconnect();
      cancelar();
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", medir);
      s.destruir();
      delete sec.dataset.lienzo;
      for (const v of ["--p", "--sello-x", "--sello-y", "--fondo-x"]) sec.style.removeProperty(v);
    };
  }, [viva]);

  return (
    <section
      ref={raiz}
      aria-labelledby="titulo-beso"
      data-viva={viva ? "" : undefined}
      data-corto={corto ? "" : undefined}
      className="beso mt-16 bg-rosa sm:mt-32 md:bg-hueso lg:bg-rosa"
    >
      <div ref={pista} className="beso-pista">
        <div className="beso-escenario">
          {viva && (
            <div className="beso-cuadro" aria-hidden>
              <canvas ref={lienzo} className="beso-lienzo" />
            </div>
          )}
          {viva && (
            // eslint-disable-next-line @next/next/no-img-element -- SVG de la marca
            <img src="/marca/yk-logo.svg" alt="" aria-hidden className="beso-sello" />
          )}
          <div className="marco beso-texto">
            <h2 id="titulo-beso" data-lineas className="text-[clamp(1.875rem,4vw,3.25rem)]">
              Todo empieza con un beso
            </h2>
            {/* Solo en el celular (el CSS la oculta desde 768 px, y la foto perezosa no se pide). */}
            <div className="beso-corto">
              {/* eslint-disable-next-line @next/next/no-img-element -- fotograma de Cycles, 780 × 720 */}
              <img
                className="beso-corto-foto"
                src="/escenas/beso/corto-poster.webp"
                width={780}
                height={720}
                alt="Labial YK destapado, con la bala frambuesa afuera"
                loading="lazy"
                decoding="async"
              />
              {corto && (
                <>
                  <video
                    ref={video}
                    className="beso-corto-video"
                    aria-hidden
                    muted
                    playsInline
                    preload="none"
                    disablePictureInPicture
                    disableRemotePlayback
                    width={780}
                    height={720}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG de la marca */}
                  <img src="/marca/yk-logo.svg" alt="" aria-hidden className="beso-corto-sello" />
                  <div className="beso-corto-controles">
                    {pasos.map((p, i) => (
                      <button
                        key={p.foto}
                        type="button"
                        aria-label={p.titulo}
                        aria-current={i === vuelta}
                        data-pasado={i < vuelta ? "" : undefined}
                        onClick={() => elegir(i)}
                        className="beso-corto-raya"
                      />
                    ))}
                    <button
                      type="button"
                      aria-label={pausado ? "Seguir la animación del labial" : "Detener la animación del labial"}
                      onClick={alternar}
                      className="tocador-pausa"
                    >
                      {pausado ? (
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
                </>
              )}
            </div>
            <ol className="beso-pasos">
              {pasos.map((p, i) => (
                <li
                  key={p.foto}
                  data-activo={(corto ? i === vuelta : !viva || i === paso) ? "" : undefined}
                  aria-current={viva && i === paso ? "step" : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- render de Cycles en 480 y 800 px */}
                  <img
                    className="beso-poster"
                    src={`/escenas/beso/${p.foto}-480.webp`}
                    srcSet={`/escenas/beso/${p.foto}-480.webp 480w, /escenas/beso/${p.foto}-800.webp 800w`}
                    sizes="(min-width: 768px) 30vw, 40vw"
                    width={800}
                    height={1000}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <div>
                    <h3 className="text-[1.625rem] leading-tight lg:text-[2rem]">{p.titulo}</h3>
                    <p className="beso-frase mt-2 max-w-[21.79em] text-[1.0625rem]">{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="beso-cierre">
              {!viva && (
                // eslint-disable-next-line @next/next/no-img-element -- SVG de la marca
                <img src="/marca/yk-logo.svg" alt="" aria-hidden width={2062} height={1856} className="h-24 w-auto sm:h-28" />
              )}
              <Link href="/labios" className={BOTON}>
                <Rueda>Ver labios</Rueda>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
