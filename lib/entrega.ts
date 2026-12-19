/**
 * La forma de entrega que guarda la bolsa, solo su identificador: la bolsa (lib/bolsa.ts) lo valida
 * en cada página sin cargar los nombres y costos de las opciones, que viven en lib/envio.ts.
 */
export type Entrega = "pasto-cercano" | "pasto-periferico" | "recoger" | "nacional";

export const ENTREGA_IDS: readonly Entrega[] = ["pasto-cercano", "pasto-periferico", "recoger", "nacional"];

export const ENTREGA_INICIAL: Entrega = "pasto-cercano";

export function esEntrega(valor: unknown): valor is Entrega {
  return ENTREGA_IDS.includes(valor as Entrega);
}
