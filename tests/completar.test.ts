import { test } from "node:test";
import assert from "node:assert/strict";
import { elegirSugerencias, paraCompletar } from "../lib/completar.ts";
import { ENTREGA_IDS } from "../lib/entrega.ts";
import { ENTREGAS } from "../lib/envio.ts";

const foto = { base: "x", nivel: 1 as const };
const p = (ref: string, marca: string | null, subcategoria: string, detal: number, conFoto = true) => ({
  ref,
  marca,
  categoria: "labios",
  subcategoria,
  detal,
  mayor: Math.round(detal * 0.66),
  foto: conFoto ? foto : null,
});

const base = p("L001", "KB", "labiales", 5_000);
const catalogo = [
  base,
  p("L002", "KB", "brillos", 4_000), // misma marca, otra sección
  p("L003", "KB", "balsamos", 9_000), // misma marca, otra sección, más lejos de precio
  p("L004", "KB", "delineadores", 5_200), // misma marca, otra sección, la más cercana
  p("L005", "Otra", "labiales", 5_500), // misma sección, otra marca
  p("L006", "Otra", "labiales", 12_000),
  p("L007", "KB", "labiales", 5_100), // misma marca y sección
  p("L008", "Otra", "labiales", 5_000, false), // sin foto: nunca
];

test("completar: dos de la marca en otras secciones, luego la sección, luego la misma marca y sección", () => {
  const refs = paraCompletar(base, catalogo, 9).map((x) => x.ref);
  assert.deepEqual(refs.slice(0, 2), ["L004", "L002"]);
  assert.deepEqual(refs.slice(2, 4), ["L005", "L006"]);
  assert.equal(refs[4], "L007");
  assert.equal(refs[5], "L003");
  assert.ok(!refs.includes("L001"), "no se sugiere a sí mismo");
  assert.ok(!refs.includes("L008"), "sin foto no se sugiere");
});

test("completar: respeta el tope", () => {
  assert.equal(paraCompletar(base, catalogo, 3).length, 3);
});

test("sugerencias: sin lo que ya está en la bolsa y tres como máximo", () => {
  const candidatos = paraCompletar(base, catalogo, 9);
  const lista = elegirSugerencias(candidatos, new Set(["L004", "L005"]), base.mayor, false);
  assert.deepEqual(
    lista.map((x) => x.ref),
    ["L002", "L006", "L007"],
  );
});

test("sugerencias: al por mayor van por precio por mayor cercano", () => {
  const candidatos = paraCompletar(base, catalogo, 9);
  const lista = elegirSugerencias(candidatos, new Set(), base.mayor, true);
  assert.deepEqual(
    lista.map((x) => x.ref),
    ["L007", "L004", "L005"],
  );
});

test("entrega: los identificadores que valida la bolsa son los de las opciones", () => {
  assert.deepEqual([...ENTREGA_IDS], ENTREGAS.map((e) => e.id));
});
