/**
 * El índice del catálogo en el navegador (/indice-busqueda.json, ≈30 KB comprimido). Lo
 * comparten el buscador, la bolsa y el pedido rápido: se pide una sola vez por visita. El código
 * que lo prepara (lib/buscar.ts) llega junto con los datos, con import(): no pesa en la primera
 * carga de cada página (R9.6, PLAN-R9 §5).
 */
import { useEffect, useState } from "react";
import type { DatosIndice, Indice } from "./buscar";
import type { ProductoParaPedido } from "./pedido";

let promesa: Promise<Indice> | null = null;

/**
 * Preparar el índice (normalizar los 653 nombres) cuesta unos 25 ms con un celular lento. Se
 * hace en reposo, después del siguiente pintado: si lo pidió un toque (la barra del pedido
 * aparece con el primer «Agregar»), el toque se ve primero (INP, PLAN-R9 §5).
 */
function enReposo(datos: DatosIndice, prepararIndice: (d: DatosIndice) => Indice): Promise<Indice> {
  return new Promise((listo) => {
    const preparar = () => listo(prepararIndice(datos));
    if ("requestIdleCallback" in window) requestIdleCallback(preparar, { timeout: 600 });
    else setTimeout(preparar, 50);
  });
}

function cargarIndice(): Promise<Indice> {
  promesa ??= Promise.all([
    fetch("/indice-busqueda.json").then((r) => {
      if (!r.ok) throw new Error(`Índice: ${r.status}`);
      return r.json() as Promise<DatosIndice>;
    }),
    import("./buscar"),
  ]).then(([datos, { prepararIndice }]) => enReposo(datos, prepararIndice));
  promesa.catch(() => {
    promesa = null;
  });
  return promesa;
}

export function useIndice(pedir: boolean) {
  const [indice, setIndice] = useState<Indice | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(() => {
    if (!pedir || indice) return;
    let vivo = true;
    cargarIndice().then(
      (ix) => vivo && setIndice(ix),
      () => vivo && setFallo(true),
    );
    return () => {
      vivo = false;
    };
  }, [pedir, indice]);
  return { indice, fallo };
}

/** Los productos del índice con la forma que pide el cálculo de la bolsa (lib/pedido.ts). */
const paraPedido = new WeakMap<Indice, Map<string, ProductoParaPedido>>();

export function productosParaPedido(indice: Indice): Map<string, ProductoParaPedido> {
  let mapa = paraPedido.get(indice);
  if (!mapa) {
    mapa = new Map(
      [...indice.porRef].map(([ref, p]) => [
        ref,
        { ref, nombre: p.nombre, precioMayor: p.mayor, precioDetal: p.detal, ...(p.promo ? { promo: p.promo } : {}) },
      ]),
    );
    paraPedido.set(indice, mapa);
  }
  return mapa;
}
