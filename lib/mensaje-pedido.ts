/**
 * El mensaje de WhatsApp que exporta la bolsa (PLAN §2): referencia, nombre, cantidad y
 * subtotal de cada línea, el precio que aplica, la entrega con su ciudad y el total.
 * Sale del mismo resumen que pinta la bolsa, así lo que se envía es lo que se ve.
 *
 * Código puro, cubierto por tests/mensaje-pedido.test.ts.
 */
import { opcionEntrega, type Entrega } from "./envio.ts";
import type { ResumenPedido } from "./pedido.ts";
import { formatoCOP } from "./precios.ts";

export interface DatosEntrega {
  entrega: Entrega;
  /** Ciudad de destino cuando el envío es a otra ciudad. */
  ciudad?: string;
  recompra: boolean;
}

export function lineaMensaje(l: ResumenPedido["lineas"][number], porMayor: boolean): string {
  const subtotal = porMayor ? l.subtotalMayor : l.subtotalDetal;
  const tono = l.variante ? ` (${l.variante})` : "";
  return `• ${l.cantidad} × Ref. ${l.ref} · ${l.nombre}${tono}: ${formatoCOP(subtotal)}`;
}

export function mensajePedido(r: ResumenPedido, d: DatosEntrega): string {
  const porMayor = r.alcanzaMayor;
  const entrega = opcionEntrega(d.entrega);
  const costo =
    entrega.costo === null ? "se cotiza" : entrega.costo === 0 ? "sin costo" : formatoCOP(entrega.costo);
  const ciudad = d.entrega === "nacional" ? d.ciudad?.trim() || "te la digo por aquí" : "Pasto";
  const total =
    entrega.costo === null ? `${formatoCOP(r.total)} más el envío` : formatoCOP(r.total + entrega.costo);

  return [
    "Hola YK, quiero hacer este pedido:",
    "",
    ...r.lineas.map((l) => lineaMensaje(l, porMayor)),
    "",
    `${r.unidades} ${r.unidades === 1 ? "unidad" : "unidades"}, ${porMayor ? "precio por mayor" : "precio al detal"}.`,
    `Subtotal: ${formatoCOP(r.total)}`,
    `Entrega: ${entrega.nombre}, ${costo}`,
    `Ciudad: ${ciudad}`,
    `Total: ${total}`,
    d.recompra ? "Ya les he comprado antes." : "Es mi primera compra.",
    "",
    "¿Me confirman existencias y el pedido con foto?",
  ].join("\n");
}
