"use client";

import { useEffect, useRef, useState, type ComponentType, type MouseEvent } from "react";
import { agregarABolsa, fijarCantidad, useUnidadesDe } from "@/lib/bolsa";
import { avisarAgregado, type ProductoCajon } from "@/lib/cajon";
import { origenVuelo, volarABolsa } from "@/lib/vuelo";
import type { Tarjeta } from "@/lib/tarjeta";
import { Mas } from "../Iconos";
import { Cantidad } from "./Cantidad";
import type { PropsTono } from "./ElegirTono";

/*
 * El selector de tono (ElegirTono.tsx) va en su propio pedazo de JavaScript: se pide en reposo la
 * primera vez que hay una baldosa con tonos, o antes si el puntero o el foco llegan al botón.
 */
let ElegirTono: ComponentType<PropsTono> | null = null;
let pedidoTono: Promise<void> | null = null;
let tonoProgramado = false;
function pedirTono(): Promise<void> {
  pedidoTono ??= import("./ElegirTono").then((m) => {
    ElegirTono = m.ElegirTono;
  });
  pedidoTono.catch(() => {
    pedidoTono = null;
  });
  return pedidoTono;
}

interface Props {
  /** Lo que el cajón al agregar muestra de inmediato (lib/cajon.ts), y los tonos si hay. */
  t: ProductoCajon & Pick<Tarjeta, "variantes">;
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

  // Con tonos, el selector se pide en reposo una sola vez por página.
  const conTonos = tonos.length > 0;
  useEffect(() => {
    if (!conTonos || tonoProgramado) return;
    tonoProgramado = true;
    const pedir = () => void pedirTono().catch(() => {});
    if ("requestIdleCallback" in window) requestIdleCallback(pedir, { timeout: 4000 });
    else setTimeout(pedir, 2000);
  }, [conTonos]);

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
          onPointerEnter={() => void pedirTono().catch(() => {})}
          onFocus={() => void pedirTono().catch(() => {})}
          onClick={() => {
            if (ElegirTono) setEligiendo(true);
            else pedirTono().then(() => setEligiendo(true), () => {});
          }}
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
        {eligiendo && ElegirTono && <ElegirTono t={t} tonos={tonos} cerrar={() => setEligiendo(false)} />}
      </div>
    );
  }

  // El cajón al agregar se abre con la primera de la visita (lib/cajon.ts) y la foto vuela hasta
  // él; las demás veces vuela a la bolsa de la cabecera, como antes.
  const agregar = (e: MouseEvent<HTMLButtonElement>) => {
    const boton = e.currentTarget;
    const foto = fotoDe(boton);
    const desde = foto ? { foto, inicio: origenVuelo(foto, boton) } : undefined;
    enfocar.current = "mas";
    agregarABolsa([{ ref: t.ref, cantidad: 1 }]);
    const unaMas = () => caja.current?.querySelector<HTMLElement>('button[aria-label^="Una más"]') ?? null;
    if (avisarAgregado({ producto: t, cantidad: 1, ...(desde ? { desde } : {}), volver: unaMas })) {
      // El foco entra en el cajón y vuelve a «Una más» al cerrarlo (CajonPanel).
      enfocar.current = null;
    } else volarABolsa(foto, boton);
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
