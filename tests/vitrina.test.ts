import { test } from "node:test";
import assert from "node:assert/strict";
import { ahorroMayor } from "../lib/tarjeta.ts";
import { anotar, interpretarVistos, MAXIMO_VISTOS } from "../lib/vistos.ts";

test("ahorro al por mayor: porcentaje redondeado sobre el precio al detal", () => {
  assert.equal(ahorroMayor({ detal: 6_000, mayor: 3_800 }), 37);
  assert.equal(ahorroMayor({ detal: 3_500, mayor: 2_300 }), 34);
  assert.equal(ahorroMayor({ detal: 10_500, mayor: 6_900 }), 34);
});

test("ahorro al por mayor: sin precio o sin rebaja no hay porcentaje", () => {
  assert.equal(ahorroMayor({ detal: 0, mayor: 0 }), 0);
  assert.equal(ahorroMayor({ detal: 5_000, mayor: 5_000 }), 0);
  assert.equal(ahorroMayor({ detal: 5_000, mayor: 6_000 }), 0);
});

test("vistos: lo guardado se lee sin confiar en su forma", () => {
  assert.deepEqual(interpretarVistos(null), []);
  assert.deepEqual(interpretarVistos("no es json"), []);
  assert.deepEqual(interpretarVistos('{"ref":"L002"}'), []);
  assert.deepEqual(interpretarVistos('["L002", 7, "x", "<b>", "L002", "S001"]'), ["L002", "S001"]);
  const muchos = JSON.stringify(Array.from({ length: 12 }, (_, i) => `P${String(i).padStart(3, "0")}`));
  assert.equal(interpretarVistos(muchos).length, MAXIMO_VISTOS);
});

test("vistos: la ficha abierta pasa adelante, sin repetir y con tope de 8", () => {
  assert.deepEqual(anotar([], "L002"), ["L002"]);
  assert.deepEqual(anotar(["S001", "L002", "O010"], "L002"), ["L002", "S001", "O010"]);
  const llena = Array.from({ length: MAXIMO_VISTOS }, (_, i) => `R${String(i).padStart(3, "0")}`);
  const nueva = anotar(llena, "K001");
  assert.equal(nueva.length, MAXIMO_VISTOS);
  assert.equal(nueva[0], "K001");
  assert.ok(!nueva.includes(llena.at(-1)!));
});
