import { test } from "node:test";
import assert from "node:assert/strict";
import { ENTREGAS, esEntrega, totalConEntrega } from "../lib/envio.ts";
import { mensajePedido } from "../lib/mensaje-pedido.ts";
import { resumirPedido, type ProductoParaPedido } from "../lib/pedido.ts";

const catalogo = new Map<string, ProductoParaPedido>(
  [
    { ref: "P034", nombre: "Pestañina Sky High", precioMayor: 10_000, precioDetal: 14_500 },
    { ref: "L046", nombre: "Tinta Pink Ushas", precioMayor: 3_200, precioDetal: 5_000 },
    {
      ref: "C001",
      nombre: "Mascarillas Surtidas",
      precioMayor: 1_800,
      precioDetal: 3_000,
      promo: { unidades: 10, precio: 17_000, texto: "Lleva 10 surtidas por $17.000" },
    },
  ].map((p) => [p.ref, p]),
);

test("entregas: tarifas fijas en Pasto y envío nacional por cotizar", () => {
  assert.equal(totalConEntrega(100_000, "pasto-cercano"), 106_000);
  assert.equal(totalConEntrega(100_000, "pasto-periferico"), 107_000);
  assert.equal(totalConEntrega(100_000, "recoger"), 100_000);
  assert.equal(totalConEntrega(100_000, "nacional"), null);
  assert.equal(ENTREGAS.length, 4);
  assert.ok(esEntrega("recoger"));
  assert.ok(!esEntrega("gratis"));
});

test("el mensaje lleva cada línea de la bolsa con su subtotal por mayor y el total con domicilio", () => {
  const r = resumirPedido(
    [
      { ref: "P034", cantidad: 12 },
      { ref: "L046", cantidad: 6, variante: "rojo" },
      { ref: "C001", cantidad: 12 },
    ],
    catalogo,
  );
  assert.equal(r.alcanzaMayor, true); // 120.000 + 19.200 + 17.000 + 3.600 = 159.800
  const m = mensajePedido(r, { entrega: "pasto-periferico", recompra: false });
  assert.match(m, /^• 12 × Ref\. P034 · Pestañina Sky High: \$120\.000$/m);
  assert.match(m, /^• 6 × Ref\. L046 · Tinta Pink Ushas \(rojo\): \$19\.200$/m);
  assert.match(m, /^• 12 × Ref\. C001 · Mascarillas Surtidas: \$20\.600$/m);
  assert.match(m, /^30 unidades, precio por mayor\.$/m);
  assert.match(m, /^Subtotal: \$159\.800$/m);
  assert.match(m, /^Entrega: Domicilio en Pasto, zona periférica, \$7\.000$/m);
  assert.match(m, /^Ciudad: Pasto$/m);
  assert.match(m, /^Total: \$166\.800$/m);
  assert.match(m, /^Es mi primera compra\.$/m);
  assert.equal(m.split("\n").filter((l) => l.startsWith("• ")).length, r.lineas.length);
});

test("bajo el mínimo el mensaje dice precio al detal; envío nacional con su ciudad", () => {
  const r = resumirPedido([{ ref: "P034", cantidad: 2 }], catalogo);
  const m = mensajePedido(r, { entrega: "nacional", ciudad: " Ipiales ", recompra: true });
  assert.match(m, /^• 2 × Ref\. P034 · Pestañina Sky High: \$29\.000$/m);
  assert.match(m, /^2 unidades, precio al detal\.$/m);
  assert.match(m, /^Entrega: Envío a otra ciudad, se cotiza$/m);
  assert.match(m, /^Ciudad: Ipiales$/m);
  assert.match(m, /^Total: \$29\.000 más el envío$/m);
  assert.match(m, /^Ya les he comprado antes\.$/m);
});

test("recompra: 120.000 ya es precio por mayor y recoger no cobra", () => {
  const r = resumirPedido([{ ref: "P034", cantidad: 12 }], catalogo, { recompra: true });
  const m = mensajePedido(r, { entrega: "recoger", recompra: true });
  assert.match(m, /precio por mayor/);
  assert.match(m, /^Entrega: Recoger en el local o la bodega, sin costo$/m);
  assert.match(m, /^Total: \$120\.000$/m);
});
