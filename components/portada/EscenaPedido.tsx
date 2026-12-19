"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Rueda } from "@/components/Rueda";
import { prefiereQuieto } from "@/lib/movimiento";
import { formatoCOP } from "@/lib/precios";
import { Imagen } from "@/components/Imagen";

/**
 * Escena «El pedido se llena» (PLAN-REDISENO §6), al abrir la franja mayorista de la portada.
 *
 * Los cuatro pasos de la compra por mayor y, al lado, una bolsa YK dibujada a la que caen los
 * cuatro productos de un surtido real del catálogo (lib/kits.ts, calculado con la misma función de
 * la bolsa): cada uno suma su subtotal por mayor y la barra del mínimo se llena hasta pasarlo.
 *
 * - Sin JS, en el celular y en tabletas en vertical, o con «reducir movimiento»: la composición
 *   terminada (los cuatro pasos, la bolsa llena, el total y «Armar mi pedido»).
 * - En pantallas anchas: el escenario queda fijo dos pantallas y el scroll lleva los pasos; en el
 *   segundo («Surte tu pedido») caen los productos uno a uno y en el último aparece el botón.
 *   Es todo HTML: nada que descargar.
 */

export type LineaEscena = {
  ref: string;
  nombre: string;
  cantidad: number;
  subtotal: number;
  foto: string | null;
};

type Props = { pasos: string[]; lineas: LineaEscena[]; minimo: number; surtido: { nombre: string; href: string } };

const CON_ESCENA = "(min-width: 1024px) and (min-aspect-ratio: 5/4)";
/** Dónde empieza cada paso en el recorrido (0 a 1). */
const CORTES = [0, 0.16, 0.64, 0.82];
/** Los productos caen durante el segundo paso, uno tras otro. */
const CAE_DESDE = 0.17;
const CAE_DURA = 0.115;
/** Dónde queda cada producto en la bolsa (% del ancho) y cuánto se ladea. */
/** Dónde cae cada producto: a lo ancho (x), girado y a qué altura asoma por la boca (y), todo en %. */
const LUGARES = [
  { x: 1, giro: -8, y: 6 },
  { x: 22, giro: 5, y: 12 },
  { x: 43, giro: -4, y: 8 },
  { x: 63, giro: 7, y: 4 },
];

const BOTON =
  "inline-flex min-h-13 items-center justify-center bg-beso px-7 text-[1.0625rem] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-beso-hondo active:scale-[0.98]";

export function EscenaPedido({ pasos, lineas, minimo, surtido }: Props) {
  const pista = useRef<HTMLDivElement>(null);
  const productos = useRef<(HTMLImageElement | null)[]>([]);
  const barra = useRef<HTMLDivElement>(null);
  const [viva, setViva] = useState(false);
  const [pasoVivo, setPaso] = useState(0);
  const [llegadosVivos, setLlegados] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(CON_ESCENA);
    const decidir = () => setViva(mq.matches && !prefiereQuieto());
    decidir();
    mq.addEventListener("change", decidir);
    return () => mq.removeEventListener("change", decidir);
  }, []);

  useEffect(() => {
    if (!viva) return;
    const pis = pista.current!;
    let cuadro = 0;
    const leer = () => {
      cuadro = 0;
      const r = pis.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      let lleno = 0;
      let n = 0;
      lineas.forEach((l, i) => {
        const t = Math.min(1, Math.max(0, (p - CAE_DESDE - i * CAE_DURA) / CAE_DURA));
        const caida = 1 - (1 - t) ** 3;
        productos.current[i]?.style.setProperty("--caida", caida.toFixed(3));
        // La barra avanza cuando el producto ya entra en la bolsa, no mientras cae.
        lleno += l.subtotal * Math.min(1, Math.max(0, (t - 0.7) / 0.3));
        if (t >= 1) n++;
      });
      barra.current?.style.setProperty("transform", `scaleX(${Math.min(1, lleno / minimo).toFixed(4)})`);
      setLlegados(n);
      setPaso(CORTES.reduce((ultimo, c, i) => (p >= c ? i : ultimo), 0));
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(leer);
    };
    leer();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    const imgs = productos.current;
    const bar = barra.current;
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      for (const img of imgs) img?.style.removeProperty("--caida");
      bar?.style.removeProperty("transform");
    };
  }, [viva, lineas, minimo]);

  // Sin escena se ve todo terminado.
  const paso = viva ? pasoVivo : pasos.length - 1;
  const llegados = viva ? llegadosVivos : lineas.length;
  const total = lineas.slice(0, llegados).reduce((t, l) => t + l.subtotal, 0);
  const alcanza = total >= minimo;
  const final = !viva || paso === pasos.length - 1;

  return (
    <div
      className="pedido"
      data-viva={viva ? "" : undefined}
      data-final={final ? "" : undefined}
    >
      <div ref={pista} className="pedido-pista">
        <div className="pedido-escenario">
          <div className="marco pedido-rejilla">
            <div className="pedido-texto">
              <h2 id="titulo-mayor" className="text-[clamp(1.875rem,4vw,3.25rem)]">
                Compra por mayor
              </h2>
              <ol className="pedido-pasos">
                {pasos.map((texto, i) => (
                  <li
                    key={texto}
                    data-activo={!viva || i === paso ? "" : undefined}
                    aria-current={viva && i === paso ? "step" : undefined}
                  >
                    {texto}
                  </li>
                ))}
              </ol>
              <Link href="/mayoristas/pedido-rapido" className={`pedido-accion ${BOTON}`}>
                <Rueda>Armar mi pedido</Rueda>
              </Link>
            </div>

            <figure className="pedido-figura">
              <div className="pedido-bolsa" aria-hidden>
                <svg className="pedido-asa" viewBox="0 0 100 40" preserveAspectRatio="none">
                  <path d="M28 40 V22 a22 18 0 0 1 44 0 V40" />
                </svg>
                {lineas.map((l, i) =>
                  l.foto ? (
                    <Imagen
                      key={l.ref}
                      ref={(el) => {
                        productos.current[i] = el;
                      }}
                      base={l.foto}
                      sizes="(min-width: 1024px) 12vw, 30vw"
                      width={400}
                      height={500}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="pedido-producto"
                      style={{ "--x": `${LUGARES[i % LUGARES.length].x}%`, "--y": `${LUGARES[i % LUGARES.length].y}%`, "--giro": `${LUGARES[i % LUGARES.length].giro}deg` } as CSSProperties}
                    />
                  ) : null,
                )}
                <div className="pedido-frente">
                  <div className="forma-beso bg-beso" />
                </div>
              </div>

              <figcaption className="pedido-cuenta">
                <p className="font-semibold">
                  <Link href={surtido.href} className="underline-offset-4 hover:text-beso-claro hover:underline">
                    {surtido.nombre}
                  </Link>
                </p>
                <ul className="cifras mt-2 text-base">
                  {lineas.map((l, i) => (
                    <li key={l.ref} className="pedido-linea" data-llego={i < llegados ? "" : undefined}>
                      <span>
                        {l.nombre} × {l.cantidad}
                      </span>
                      <span>{formatoCOP(l.subtotal)}</span>
                    </li>
                  ))}
                </ul>
                <div
                  role="progressbar"
                  aria-label="Camino al precio por mayor"
                  aria-valuemin={0}
                  aria-valuemax={minimo}
                  aria-valuenow={Math.min(total, minimo)}
                  aria-valuetext={`${formatoCOP(total)} de ${formatoCOP(minimo)}`}
                  className="mt-3 h-4 bg-fondo/15"
                >
                  <div ref={barra} className={`pedido-lleno h-full w-full origin-left ${alcanza ? "bg-beso" : "bg-fondo"}`} />
                </div>
                <p className="cifras mt-3 flex flex-wrap items-baseline justify-between gap-x-4 text-base">
                  <span>
                    Total por mayor{" "}
                    <strong key={viva ? llegados : "fin"} className={`font-semibold ${viva ? "cifra-nueva" : ""}`}>
                      {formatoCOP(total)}
                    </strong>
                  </span>
                  <span>{alcanza ? "Ya tienes precio por mayor" : `Te faltan ${formatoCOP(minimo - total)}`}</span>
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}
