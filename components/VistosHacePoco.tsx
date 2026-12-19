"use client";

import { useEffect } from "react";
import { useIndice } from "@/lib/indice-cliente";
import { anotarVisto, useVistos } from "@/lib/vistos";
import type { Tarjeta } from "@/lib/tarjeta";
import { FilaProductos } from "./FilaProductos";

/**
 * «Vistos hace poco» (R9.3, PLAN-R9 §3): las otras fichas que se abrieron hace poco en este
 * navegador, de la más reciente a la más vieja. En la ficha anota la abierta al llegar; en la
 * bolsa vacía (R9.4) solo muestra. Los datos
 * salen del índice del catálogo, que solo se pide si hay algo que mostrar.
 *
 * Va al final de la ficha y aparece después de hidratar: no corre nada de lo que ya se ve.
 */
export function VistosHacePoco({ actual }: { actual?: string }) {
  const vistos = useVistos();
  const otros = vistos?.filter((r) => r !== actual) ?? [];
  const { indice } = useIndice(otros.length > 0);

  useEffect(() => {
    if (actual) anotarVisto(actual);
  }, [actual]);

  if (!indice || otros.length === 0) return null;
  const items = otros.flatMap((r): Tarjeta[] => {
    const t = indice.porRef.get(r);
    return t ? [t] : [];
  });
  if (items.length === 0) return null;
  return <FilaProductos morph={false} titulo="Vistos hace poco" items={items} />;
}
