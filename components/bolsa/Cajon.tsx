"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { cajonPendiente, escucharCajon, fijarCajonAbierto, type Agregado, type ProductoCajon } from "@/lib/cajon";
import type { PropsCajon } from "./CajonPanel";

/*
 * El cajón al agregar (R9.4, PLAN-R9 §3): este anfitrión pesa poco y va en todas las páginas; el
 * panel (CajonPanel.tsx) es su propio pedazo de JavaScript y se pide en reposo, después de hidratar,
 * así la primera «Agregar» ya lo encuentra (PLAN-R9 §5). Si ya se mostró en esta visita no se pide.
 */
let Panel: ComponentType<PropsCajon> | null = null;
let pedido: Promise<void> | null = null;
function pedirPanel(): Promise<void> {
  pedido ??= import("./CajonPanel").then((m) => {
    Panel = m.CajonPanel;
  });
  pedido.catch(() => {
    pedido = null;
  });
  return pedido;
}

interface Estado {
  /** El producto con el que abrió: de él salen las sugerencias, que no cambian mientras está abierto. */
  ancla: ProductoCajon;
  /** Lo último que se agregó (desde fuera al abrir, o desde las sugerencias del cajón abierto). */
  agregado: Agregado;
  /** Cuántas veces se agregó con el cajón ya abierto. */
  despues: number;
  abierto: boolean;
}

export function Cajon() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [, setListo] = useState(false);
  const cerrar = useCallback(() => {
    fijarCajonAbierto(false);
    setEstado((e) => e && { ...e, abierto: false });
  }, []);

  useEffect(() => {
    let cancelar = () => {};
    const pedir = () => void pedirPanel().then(() => setListo(true), () => {});
    if (cajonPendiente()) {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(pedir, { timeout: 4000 });
        cancelar = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(pedir, 2000);
        cancelar = () => clearTimeout(id);
      }
    }
    const baja = escucharCajon((a) => {
      fijarCajonAbierto(true);
      setEstado((e) =>
        e?.abierto ? { ...e, agregado: a, despues: e.despues + 1 } : { ancla: a.producto, agregado: a, despues: 0, abierto: true },
      );
      // Si todavía no llegó (red lenta), se pide ya y abre al llegar.
      if (!Panel) pedir();
    });
    return () => {
      baja();
      cancelar();
    };
  }, []);

  if (!estado || !Panel) return null;
  return (
    <Panel
      ancla={estado.ancla}
      agregado={estado.agregado}
      despues={estado.despues}
      abierto={estado.abierto}
      cerrar={cerrar}
    />
  );
}
