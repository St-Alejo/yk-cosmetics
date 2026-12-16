import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KITS_PRESUPUESTO, SURTIDOS, SURTIDO_ESCENA, resolverKit, resolverSurtido } from "../lib/kits.ts";
import { MINIMO_PRIMERA_COMPRA, precioDetalDesdeMayor } from "../lib/precios.ts";
import type { ProductoParaPedido } from "../lib/pedido.ts";

const catalogo = JSON.parse(readFileSync(new URL("../data/productos.json", import.meta.url), "utf8")) as ProductoParaPedido[];
const porRef = new Map(catalogo.map((p) => [p.ref, p]));

test("cada kit por presupuesto suma bien y no pasa del tope", () => {
  for (const k of KITS_PRESUPUESTO) {
    const r = resolverKit(k, porRef);
    const detal = k.refs.reduce((t, ref) => t + porRef.get(ref)!.precioDetal, 0);
    const mayor = k.refs.reduce((t, ref) => t + porRef.get(ref)!.precioMayor, 0);
    assert.equal(r.totalDetal, detal, k.slug);
    assert.equal(r.totalMayor, mayor, k.slug);
    assert.ok(r.totalDetal <= k.tope, `${k.slug}: ${r.totalDetal} > ${k.tope}`);
    assert.equal(r.sobra, k.tope - r.totalDetal);
    assert.equal(r.ahorroMayor, r.totalDetal - r.totalMayor);
    assert.ok(r.ahorroMayor > 0);
    assert.equal(new Set(k.refs).size, k.refs.length, `${k.slug} repite una referencia`);
  }
});

test("los topes de presupuesto son los del PLAN", () => {
  assert.deepEqual(KITS_PRESUPUESTO.map((k) => k.tope), [10_000, 20_000, 40_000]);
});

test("cada surtido pasa el mínimo por mayor y su ganancia cuadra línea por línea", () => {
  for (const s of SURTIDOS) {
    const r = resolverSurtido(s, porRef);
    assert.ok(r.resumen.alcanzaMayor, `${s.slug}: ${r.resumen.subtotalMayor}`);
    assert.ok(r.resumen.subtotalMayor >= MINIMO_PRIMERA_COMPRA);
    assert.equal(r.resumen.total, r.resumen.subtotalMayor);
    const sumaMayor = r.resumen.lineas.reduce((t, l) => t + l.subtotalMayor, 0);
    const sumaDetal = r.resumen.lineas.reduce((t, l) => t + l.subtotalDetal, 0);
    assert.equal(r.resumen.subtotalMayor, sumaMayor);
    assert.equal(r.resumen.subtotalDetal, sumaDetal);
    assert.equal(r.ganancia, sumaDetal - sumaMayor);
    assert.equal(r.resumen.unidades, s.lineas.reduce((t, l) => t + l.cantidad, 0));
  }
});

test("el surtido de cuidado facial aplica la promo de mascarillas por bloques", () => {
  const r = resolverSurtido(SURTIDOS.find((s) => s.slug === "surtido-cuidado-facial")!, porRef);
  const c001 = r.resumen.lineas.find((l) => l.ref === "C001")!;
  assert.equal(c001.bloquesPromo, 2);
  assert.equal(c001.subtotalMayor, 2 * 17_000);
  assert.equal(c001.subtotalDetal, 2 * precioDetalDesdeMayor(17_000));
});

test("una referencia que no existe hace fallar el kit en vez de sumar mal", () => {
  assert.throws(() => resolverKit({ slug: "x", nombre: "x", tope: 1, idea: "", refs: ["ZZ99"] }, porRef));
});

test("el surtido de la escena de la portada llena la bolsa: cuatro productos con foto que pasan el mínimo", () => {
  const s = SURTIDOS.find((x) => x.slug === SURTIDO_ESCENA);
  assert.ok(s, `no existe ${SURTIDO_ESCENA}`);
  // La escena tiene cuatro lugares en la bolsa (components/portada/EscenaPedido.tsx).
  assert.equal(s.lineas.length, 4);
  const conFoto = new Set(
    (catalogo as unknown as { ref: string; fotos: { base?: string }[] }[]).filter((p) => p.fotos.some((f) => f.base)).map((p) => p.ref),
  );
  for (const l of s.lineas) assert.ok(conFoto.has(l.ref), `${l.ref} sin foto`);
  const r = resolverSurtido(s, porRef);
  assert.ok(r.resumen.subtotalMayor >= MINIMO_PRIMERA_COMPRA, `${r.resumen.subtotalMayor} < ${MINIMO_PRIMERA_COMPRA}`);
  // Sin el último producto todavía falta: la barra se llena con el cuarto.
  const sinUltimo = r.resumen.lineas.slice(0, -1).reduce((t, l) => t + l.subtotalMayor, 0);
  assert.ok(sinUltimo < MINIMO_PRIMERA_COMPRA);
});
