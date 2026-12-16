import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatoCOP,
  gananciaPorUnidad,
  minimoMayorista,
  precioDetalDesdeMayor,
} from "../lib/precios.ts";

test("precio al detal: ejemplos aprobados en el PLAN", () => {
  assert.equal(precioDetalDesdeMayor(3_200), 5_000);
  assert.equal(precioDetalDesdeMayor(6_200), 9_000);
  assert.equal(precioDetalDesdeMayor(12_900), 19_000);
  assert.equal(precioDetalDesdeMayor(45_900), 67_000);
});

test("precio al detal: un resultado exacto no sube un escalón por coma flotante", () => {
  assert.equal(precioDetalDesdeMayor(10_000), 14_500);
  assert.equal(precioDetalDesdeMayor(20_000), 29_000);
  assert.equal(precioDetalDesdeMayor(0), 0);
});

test("precio al detal: rechaza valores que no son pesos enteros", () => {
  assert.throws(() => precioDetalDesdeMayor(-1), RangeError);
  assert.throws(() => precioDetalDesdeMayor(1.5), RangeError);
});

test("formato COP con punto de miles", () => {
  assert.equal(formatoCOP(900), "$900");
  assert.equal(formatoCOP(12_900), "$12.900");
  assert.equal(formatoCOP(150_000), "$150.000");
  assert.equal(formatoCOP(1_234_567), "$1.234.567");
  assert.equal(formatoCOP(-6_000), "-$6.000");
});

test("ganancia por unidad y mínimos", () => {
  assert.equal(gananciaPorUnidad(3_200), 1_800);
  assert.equal(minimoMayorista(false), 150_000);
  assert.equal(minimoMayorista(true), 120_000);
});

test("la regla coincide con los precios ya calculados en data/productos.json", async () => {
  const { readFile } = await import("node:fs/promises");
  const datos = JSON.parse(
    await readFile(new URL("../data/productos.json", import.meta.url), "utf-8"),
  ) as { ref: string; precioMayor: number; precioDetal: number }[];
  assert.equal(datos.length, 653);
  for (const p of datos) {
    assert.equal(p.precioDetal, precioDetalDesdeMayor(p.precioMayor), p.ref);
  }
});
