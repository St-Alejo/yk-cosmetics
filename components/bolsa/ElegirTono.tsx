"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { agregarABolsa, fijarCantidad, unidades, useBolsa } from "@/lib/bolsa";
import { avisarAgregado, type ProductoCajon } from "@/lib/cajon";
import { Cerrar, Mas } from "../Iconos";
import { Cantidad } from "./Cantidad";

export interface PropsTono {
  t: ProductoCajon;
  tonos: string[];
  cerrar: () => void;
}

/**
 * Selector de tono de la rejilla (components/bolsa/AgregarTarjeta.tsx): cada tono con su «+» o su
 * «− n +». Va en su propio pedazo de JavaScript, que se pide en reposo.
 *
 * Al cerrarlo, si se agregó algún tono, avisa al cajón al agregar (lib/cajon.ts): con la primera
 * de la visita, el cajón abre con ese producto; con un solo tono nuevo lo nombra.
 */
export function ElegirTono({ t, tonos, cerrar }: PropsTono) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const bolsa = useBolsa();
  const total = bolsa ? unidades(bolsa) : 0;
  const cantidadDe = (v: string) => bolsa?.lineas.find((l) => l.ref === t.ref && l.variante === v)?.cantidad ?? 0;
  const titulo = `tono-${t.ref}`;
  // Los tonos que se agregaron con este selector abierto, para el cajón al cerrar.
  const nuevos = useRef(new Map<string, number>());

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={titulo}
      onClose={() => {
        cerrar();
        const n = [...nuevos.current.values()].reduce((a, b) => a + b, 0);
        if (n === 0) return;
        const [solo] = nuevos.current.size === 1 ? nuevos.current.keys() : [];
        avisarAgregado({ producto: t, cantidad: n, ...(solo ? { variante: solo } : {}) });
      }}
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
                  onClick={() => {
                    agregarABolsa([{ ref: t.ref, cantidad: 1, variante: v }]);
                    nuevos.current.set(v, (nuevos.current.get(v) ?? 0) + 1);
                  }}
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
