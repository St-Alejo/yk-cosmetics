"use client";

import type { ResumenPedido } from "@/lib/pedido";
import { MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";

interface Props {
  resumen: ResumenPedido;
  recompra: boolean;
  /** Sin esta función no se muestra «ya he comprado antes» (p. ej. con la promo encendida). */
  alCambiarRecompra?: (recompra: boolean) => void;
}

/**
 * La barra hacia el precio por mayor (PLAN §2): cuenta a precio por mayor, dice cuánto falta
 * y, al cruzar el mínimo, lo confirma con lo que se ahorra frente al detal.
 */
export function BarraMinimo({ resumen: r, recompra, alCambiarRecompra }: Props) {
  return (
    <div>
      <p className="flex items-baseline justify-between gap-4 text-base">
        <span>Precio por mayor desde {formatoCOP(r.minimo)}</span>
        <span className="cifras font-semibold">{formatoCOP(r.subtotalMayor)}</span>
      </p>
      <ProgresoMinimo resumen={r} className="mt-2 h-4 bg-fondo" />
      <p aria-live="polite" className="cifras mt-3 text-base">
        {r.alcanzaMayor ? (
          <>
            Ya tienes precio por mayor
            {r.ahorro > 0 && (
              <>
                : ahorras <strong className="font-semibold">{formatoCOP(r.ahorro)}</strong> frente al detal
              </>
            )}
            .
          </>
        ) : (
          <>
            Te faltan <strong className="font-semibold">{formatoCOP(r.falta)}</strong> para el precio por mayor.
            Mientras tanto, la bolsa cobra al detal.
          </>
        )}
      </p>
      {alCambiarRecompra && (
        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={recompra}
            onChange={(e) => alCambiarRecompra(e.target.checked)}
            className="size-5 accent-beso"
          />
          Ya les he comprado antes (mínimo {formatoCOP(MINIMO_RECOMPRA)})
        </label>
      )}
    </div>
  );
}

/**
 * La barra misma, hacia el mínimo por mayor: la usan la bolsa y la barra fija de la rejilla
 * (BarraPedido). El color del avance cambia a beso al llegar.
 */
export function ProgresoMinimo({
  resumen: r,
  className,
  avance = "bg-tinta",
}: {
  resumen: ResumenPedido;
  className: string;
  /** Color del avance antes de llegar al mínimo (sobre fondo oscuro va claro). */
  avance?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label="Camino al precio por mayor"
      aria-valuemin={0}
      aria-valuemax={r.minimo}
      aria-valuenow={Math.min(r.subtotalMayor, r.minimo)}
      aria-valuetext={`${formatoCOP(r.subtotalMayor)} de ${formatoCOP(r.minimo)}`}
      className={className}
    >
      <div
        className={`h-full w-full origin-left transition-[transform,background-color] duration-500 ease-sello ${r.alcanzaMayor ? "bg-beso" : avance}`}
        style={{ transform: `scaleX(${r.progreso})` }}
      />
    </div>
  );
}
