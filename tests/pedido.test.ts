import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizarBolsa, resumirPedido, type ProductoParaPedido } from "../lib/pedido.ts";

const catalogo = new Map<string, ProductoParaPedido>(
  [
    { ref: "P034", nombre: "Pestañina Sky High", precioMayor: 10_000, precioDetal: 14_500 },
    { ref: "L044", nombre: "Tinta Llavero", precioMayor: 3_000, precioDetal: 4_500 },
    {
      ref: "C001",
      nombre: "Mascarillas Surtidas",
      precioMayor: 1_800,
      precioDetal: 3_000,
      promo: { unidades: 10, precio: 17_000, texto: "Lleva 10 surtidas por $17.000" },
    },
  ].map((p) => [p.ref, p]),
);

test("bajo el mínimo se cobra al detal y dice cuánto falta", () => {
  const r = resumirPedido([{ ref: "P034", cantidad: 14 }], catalogo);
  assert.equal(r.subtotalMayor, 140_000);
  assert.equal(r.alcanzaMayor, false);
  assert.equal(r.precioAplicado, "detal");
  assert.equal(r.total, 14 * 14_500);
  assert.equal(r.falta, 10_000);
  assert.equal(r.ahorro, 0);
});

test("justo en el mínimo de primera compra ya es precio por mayor", () => {
  const r = resumirPedido([{ ref: "P034", cantidad: 15 }], catalogo);
  assert.equal(r.subtotalMayor, 150_000);
  assert.equal(r.alcanzaMayor, true);
  assert.equal(r.total, 150_000);
  assert.equal(r.falta, 0);
  assert.equal(r.progreso, 1);
  assert.equal(r.ahorro, 15 * 14_500 - 150_000);
});

test("la recompra baja el mínimo a 120.000", () => {
  const bolsa = [{ ref: "P034", cantidad: 12 }];
  assert.equal(resumirPedido(bolsa, catalogo).alcanzaMayor, false);
  const r = resumirPedido(bolsa, catalogo, { recompra: true });
  assert.equal(r.minimo, 120_000);
  assert.equal(r.alcanzaMayor, true);
  assert.equal(r.total, 120_000);
});

test("por encima del mínimo, con varias referencias", () => {
  const r = resumirPedido(
    [
      { ref: "P034", cantidad: 12 },
      { ref: "L044", cantidad: 20 },
    ],
    catalogo,
  );
  assert.equal(r.subtotalMayor, 180_000);
  assert.equal(r.unidades, 32);
  assert.equal(r.total, 180_000);
});

test("promoción por cantidad: bloques completos y resto a precio normal", () => {
  const r = resumirPedido([{ ref: "C001", cantidad: 23 }], catalogo);
  const linea = r.lineas[0];
  assert.equal(linea.bloquesPromo, 2);
  assert.equal(linea.subtotalMayor, 2 * 17_000 + 3 * 1_800);
  assert.equal(linea.subtotalDetal, 2 * 25_000 + 3 * 3_000);
});

test("referencias que no existen se separan sin borrar el resto", () => {
  const r = resumirPedido(
    [
      { ref: "p034", cantidad: 2 },
      { ref: "Z999", cantidad: 1 },
    ],
    catalogo,
  );
  assert.deepEqual(r.desconocidas, ["Z999"]);
  assert.equal(r.lineas.length, 1);
  assert.equal(r.lineas[0].ref, "P034");
});

test("normalizar junta repetidos y descarta cantidades no válidas", () => {
  const b = normalizarBolsa([
    { ref: "P034", cantidad: 2 },
    { ref: " p034 ", cantidad: 3 },
    { ref: "L044", cantidad: 0 },
    { ref: "L044", cantidad: Number.NaN },
    { ref: "C001", cantidad: 1, variante: "#4 Arándanos" },
    { ref: "C001", cantidad: 1, variante: "#6 Arroz" },
  ]);
  assert.deepEqual(b, [
    { ref: "P034", cantidad: 5 },
    { ref: "C001", cantidad: 1, variante: "#4 Arándanos" },
    { ref: "C001", cantidad: 1, variante: "#6 Arroz" },
  ]);
});

test("bolsa vacía", () => {
  const r = resumirPedido([], catalogo);
  assert.equal(r.total, 0);
  assert.equal(r.progreso, 0);
  assert.equal(r.falta, 150_000);
});

test("una promoción puede bajar el mínimo por mayor", () => {
  const r = resumirPedido([{ ref: "P034", cantidad: 3 }], catalogo, { minimo: 30_000 });
  assert.equal(r.minimo, 30_000);
  assert.equal(r.alcanzaMayor, true);
  assert.equal(r.total, 30_000);
});

test("la promo de Instagram viene apagada y solo manda cuando se enciende", async () => {
  const { PROMO_INSTAGRAM, minimoVigente } = await import("../lib/promo.ts");
  assert.equal(PROMO_INSTAGRAM.activa, false);
  assert.equal(minimoVigente(false), 150_000);
  assert.equal(minimoVigente(true), 120_000);
  assert.equal(minimoVigente(false, { ...PROMO_INSTAGRAM, activa: true }), 30_000);
});
