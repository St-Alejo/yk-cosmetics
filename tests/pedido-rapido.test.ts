import { test } from "node:test";
import assert from "node:assert/strict";
import { interpretarLista, leerCantidad } from "../lib/pedido-rapido.ts";

const simple = (texto: string) =>
  interpretarLista(texto).lineas.map((l) => [l.ref, l.cantidad, l.variante ?? null] as const);

test("una lista pegada de WhatsApp con 12 referencias arma 12 líneas", () => {
  const lista = [
    "Hola YK, buenas tardes 😊 quiero pedir:",
    "1. P034 x 6",
    "2. L046 x3 tono rojo",
    "• 12 C001",
    "- S1 - 2",
    "R009 (4)",
    "a006 1 docena",
    "B002: 2 unidades",
    "P004 * 5, L002 x 10",
    "T002",
    "S999 x 2",
    "C029 cant 3 y L045 x 6",
    "Gracias!",
  ].join("\n");
  assert.deepEqual(simple(lista), [
    ["P034", 6, null],
    ["L046", 3, "rojo"],
    ["C001", 12, null],
    ["S001", 2, null],
    ["R009", 4, null],
    ["A006", 12, null],
    ["B002", 2, null],
    ["P004", 5, null],
    ["L002", 10, null],
    ["T002", 1, null],
    ["S999", 2, null],
    ["C029", 3, null],
    ["L045", 6, null],
  ]);
  assert.deepEqual(interpretarLista(lista).sinReferencia, []);
});

test("cantidad antes de cada referencia en la misma línea", () => {
  assert.deepEqual(simple("6 P034 3 L002"), [
    ["P034", 6, null],
    ["L002", 3, null],
  ]);
  assert.deepEqual(simple("quiero 2 P034"), [["P034", 2, null]]);
});

test("formatos de referencia: minúscula, guion, con espacio en mayúscula y relleno de ceros", () => {
  assert.deepEqual(simple("p34 x2\nP-034 x 1\nP 34 x 3\nc1"), [
    ["P034", 2, null],
    ["P034", 1, null],
    ["P034", 3, null],
    ["C001", 1, null],
  ]);
});

test("precios, tamaños y tonos numerados no se leen como cantidad", () => {
  assert.deepEqual(simple("C001 a $17.000"), [["C001", 1, null]]);
  assert.deepEqual(simple("C029 30ml x 2"), [["C029", 2, null]]);
  assert.deepEqual(simple("S041 #2 x 4"), [["S041", 4, "#2"]]);
  assert.deepEqual(simple("L046 tono rojo x 3"), [["L046", 3, "rojo"]]);
});

test("frases sin referencia: las que traen números se avisan, los saludos se ignoran", () => {
  const r = interpretarLista("Hola buenas\nlabial rojo x 3\nX999 x 2\nP034 x 2");
  assert.deepEqual(
    r.lineas.map((l) => l.ref),
    ["P034"],
  );
  assert.deepEqual(r.sinReferencia, ["labial rojo x 3", "X999 x 2"]);
});

test("cero no se pide y el máximo es 999", () => {
  assert.deepEqual(simple("P034 x 0\nL002 x 5000"), [["L002", 999, null]]);
});

test("leerCantidad entiende docenas, unidades y paréntesis", () => {
  assert.equal(leerCantidad("media docena"), 6);
  assert.equal(leerCantidad("2 docenas"), 24);
  assert.equal(leerCantidad("4 und"), 4);
  assert.equal(leerCantidad("(7)"), 7);
  assert.equal(leerCantidad("sin número"), null);
});
