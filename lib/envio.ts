/**
 * Formas de entrega (PLAN §3, /pedido). Pasto tiene domicilio con tarifa fija por zona;
 * al resto del país el envío lo paga quien compra y se cotiza por WhatsApp (decisión 5).
 * No se promete envío gratis.
 *
 * Código puro, cubierto por tests/envio.test.ts.
 */
import { DOMICILIO_PASTO } from "./precios.ts";

export type Entrega = "pasto-cercano" | "pasto-periferico" | "recoger" | "nacional";

export interface OpcionEntrega {
  id: Entrega;
  nombre: string;
  detalle: string;
  /** Costo fijo en pesos; null cuando se cotiza aparte. */
  costo: number | null;
}

export const ENTREGAS: readonly OpcionEntrega[] = [
  {
    id: "pasto-cercano",
    nombre: "Domicilio en Pasto, zona cercana",
    detalle: "Te confirmamos por WhatsApp si tu barrio es zona cercana o periférica.",
    costo: DOMICILIO_PASTO.cercano,
  },
  {
    id: "pasto-periferico",
    nombre: "Domicilio en Pasto, zona periférica",
    detalle: "Te confirmamos por WhatsApp si tu barrio es zona cercana o periférica.",
    costo: DOMICILIO_PASTO.periferico,
  },
  {
    id: "recoger",
    nombre: "Recoger en el local o la bodega",
    detalle: "Con cita, en el Barrio Obrero de Pasto.",
    costo: 0,
  },
  {
    id: "nacional",
    nombre: "Envío a otra ciudad",
    detalle: "Lo paga quien compra. Se cotiza por WhatsApp con Envía o Interrapidísimo.",
    costo: null,
  },
];

export const ENTREGA_INICIAL: Entrega = "pasto-cercano";

export function esEntrega(valor: unknown): valor is Entrega {
  return ENTREGAS.some((e) => e.id === valor);
}

export function opcionEntrega(id: Entrega): OpcionEntrega {
  const o = ENTREGAS.find((e) => e.id === id);
  if (!o) throw new RangeError(`Entrega desconocida: ${id}`);
  return o;
}

/** Total a pagar con la entrega; null si el envío todavía se cotiza. */
export function totalConEntrega(subtotal: number, entrega: Entrega): number | null {
  const { costo } = opcionEntrega(entrega);
  return costo === null ? null : subtotal + costo;
}
