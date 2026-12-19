"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { agregarABolsa, fijarCantidad, unidades, useBolsa, useUnidadesDe } from "@/lib/bolsa";
import { volarABolsa } from "@/lib/vuelo";
import type { Tarjeta } from "@/lib/tarjeta";
import { Cerrar, Mas } from "../Iconos";
import { Cantidad } from "./Cantidad";

interface Props {
  t: Pick<Tarjeta, "ref" | "nombre" | "variantes">;
  className?: string;
  /** Fondo del «+» y del «− n +»: claro sobre la foto, hondo en las filas de la lista. */
  fondo?: "bg-fondo" | "bg-fondo-hondo";
  /**
   * En la baldosa (R9.3): con ratón, el «+» es una barra «Agregar a la bolsa» que sube desde el
   * pie de la escena al pasar el puntero o con el foco (globals.css, .agregar-tarjeta[data-barra]).
   * En pantallas táctiles sigue siendo el «+». Ya en la bolsa, queda el «− n +» a la vista.
   */
  barra?: boolean;
}

/** La foto de la tarjeta a la que pertenece el botón, para el vuelo a la bolsa. */
const fotoDe = (el: HTMLElement) => el.closest<HTMLElement>("[data-tarjeta]")?.querySelector<HTMLElement>("[data-foto]") ?? null;

/**
 * Agregar desde la rejilla, sin entrar a la ficha. Un «+» sobre la baldosa suma una unidad y
 * se vuelve «− n +»; bajar a cero la quita de la bolsa. Con tonos, el «+» abre un selector
 * corto: cada tono es su propia línea, como en la ficha.
 *
 * Va fuera del enlace de la tarjeta (hermano, encima de la foto), para no anidar controles.
 * Sin JavaScript no se muestra (globals.css): la ficha sigue siendo el camino.
 */
export function AgregarTarjeta({ t, className = "", fondo = "bg-fondo", barra = false }: Props) {
  // Solo la cifra de esta referencia: agregar otra no vuelve a pintar este botón.
  const enBolsa = useUnidadesDe(t.ref) ?? 0;
  const tonos = t.variantes ?? [];
  const caja = useRef<HTMLDivElement>(null);
  // Al pasar de «+» a «− n +» (o al revés) el botón tocado desaparece: el foco va al que lo reemplaza.
  const enfocar = useRef<"mas" | "agregar" | null>(null);
  const [eligiendo, setEligiendo] = useState(false);

  useEffect(() => {
    const destino = enfocar.current;
    if (!destino) return;
    enfocar.current = null;
    const sel = destino === "mas" ? 'button[aria-label^="Una más"]' : "button[data-agregar]";
    caja.current?.querySelector<HTMLButtonElement>(sel)?.focus();
  }, [enBolsa]);

  if (tonos.length > 0) {
    return (
      <div ref={caja} data-barra={barra && enBolsa === 0 ? "" : undefined} className={`agregar-tarjeta ${className}`}>
        <button
          type="button"
          data-agregar
          onClick={() => setEligiendo(true)}
          className={`grid size-11 place-items-center transition-colors ${enBolsa > 0 ? "cifras bg-tinta text-base font-semibold text-fondo hover:bg-beso" : `${fondo} text-tinta hover:bg-beso hover:text-white`}`}
          aria-label={enBolsa > 0 ? `${enBolsa} en la bolsa. Cambiar tonos de ${t.nombre}` : `Elegir tono de ${t.nombre}`}
          aria-haspopup="dialog"
        >
          {enBolsa > 0 ? (
            enBolsa
          ) : (
            <>
              {barra && <span className="agregar-texto">Elegir tono</span>}
              <Mas />
            </>
          )}
        </button>
        {eligiendo && <ElegirTono t={t} tonos={tonos} cerrar={() => setEligiendo(false)} />}
      </div>
    );
  }

  const agregar = (e: MouseEvent<HTMLButtonElement>) => {
    volarABolsa(fotoDe(e.currentTarget), e.currentTarget);
    enfocar.current = "mas";
    agregarABolsa([{ ref: t.ref, cantidad: 1 }]);
  };

  return (
    <div ref={caja} data-barra={barra && enBolsa === 0 ? "" : undefined} className={`agregar-tarjeta ${className}`}>
      {enBolsa > 0 ? (
        <Cantidad
          compacto
          minimo={0}
          fondo={fondo}
          valor={enBolsa}
          de={t.nombre}
          alCambiar={(n) => {
            if (n === 0) enfocar.current = "agregar";
            fijarCantidad(t.ref, undefined, n);
          }}
        />
      ) : (
        <button
          type="button"
          data-agregar
          onClick={agregar}
          className={`grid size-11 place-items-center ${fondo} text-tinta transition-colors hover:bg-beso hover:text-white`}
          aria-label={`Agregar ${t.nombre} a la bolsa`}
        >
          {barra && <span className="agregar-texto">Agregar a la bolsa</span>}
          <Mas />
        </button>
      )}
    </div>
  );
}

/** Selector de tono: cada tono con su «+» o su «− n +». */
function ElegirTono({ t, tonos, cerrar }: { t: Props["t"]; tonos: string[]; cerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const bolsa = useBolsa();
  const total = bolsa ? unidades(bolsa) : 0;
  const cantidadDe = (v: string) => bolsa?.lineas.find((l) => l.ref === t.ref && l.variante === v)?.cantidad ?? 0;
  const titulo = `tono-${t.ref}`;

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={titulo}
      onClose={cerrar}
      onClick={(e) => e.target === e.currentTarget && dialogo.current?.close()}
      className="m-auto mb-0 w-full max-w-none bg-fondo p-0 text-tinta backdrop:bg-tinta/40 sm:mb-auto sm:max-w-md" // taste-skill-ignore: selector de tono en diálogo
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div>
          <h2 id={titulo} className="text-2xl">
            Elige el tono
          </h2>
          <p className="mt-1 text-base">{t.nombre}</p>
          <p className="cifras text-base text-tinta-suave">Ref. {t.ref}</p>
        </div>
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className="grid size-11 shrink-0 place-items-center hover:bg-fondo-hondo"
          aria-label="Cerrar"
        >
          <Cerrar />
        </button>
      </div>
      <ul className="mt-4 max-h-[60dvh] overflow-y-auto px-5">
        {tonos.map((v) => {
          const n = cantidadDe(v);
          return (
            <li key={v} className="flex min-h-14 items-center justify-between gap-4 py-1.5">
              <span className={`text-base ${n > 0 ? "font-semibold" : ""}`}>{v}</span>
              {n > 0 ? (
                <Cantidad compacto minimo={0} valor={n} de={`${t.nombre}, ${v}`} alCambiar={(c) => fijarCantidad(t.ref, v, c)} />
              ) : (
                <button
                  type="button"
                  onClick={() => agregarABolsa([{ ref: t.ref, cantidad: 1, variante: v }])}
                  className="grid size-11 place-items-center bg-fondo-hondo transition-colors hover:bg-beso hover:text-white"
                  aria-label={`Agregar ${t.nombre}, ${v}`}
                >
                  <Mas />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center gap-3 bg-fondo-hondo px-5 py-4">
        <Link href="/pedido" className="cifras min-h-12 flex-1 content-center font-semibold underline underline-offset-4 hover:text-beso">
          Ver pedido ({total} {total === 1 ? "unidad" : "unidades"})
        </Link>
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className="min-h-12 bg-tinta px-6 font-semibold text-fondo transition-colors hover:bg-beso"
        >
          Listo
        </button>
      </div>
    </dialog>
  );
}
