import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buscar, formatoRef, normalizar, prepararIndice } from "../lib/buscar.ts";
import { construirDatosIndice } from "../lib/indice.ts";
import type { Categoria, Producto } from "../lib/catalogo.ts";

const leer = <T>(ruta: string): T => JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8"));
const productos = leer<Producto[]>("data/productos.json");
const categorias = leer<Categoria[]>("data/categorias.json");
const indice = prepararIndice(construirDatosIndice(productos, categorias));

const subcategorias = (q: string) => new Set(buscar(indice, q).productos.map((p) => p.subcategoria));

test("normaliza tildes, eñes y mayúsculas", () => {
  assert.equal(normalizar("Rímel PESTAÑINA"), "rimel pestanina");
  assert.equal(normalizar("  Ácido   hialurónico! "), "acido hialuronico");
});

test("criterio de la fase 2: «rímel» trae las pestañinas y solo eso", () => {
  const r = buscar(indice, "rímel");
  const pestaninas = productos.filter((p) => p.subcategoria === "pestaninas").length;
  assert.equal(r.productos.length, pestaninas);
  assert.deepEqual(subcategorias("rímel"), new Set(["pestaninas"]));
  assert.equal(r.secciones[0]?.ruta, "/ojos/pestaninas");
  // Sin tilde y en mayúsculas da lo mismo.
  assert.equal(buscar(indice, "RIMEL").productos.length, pestaninas);
});

test("criterio de la fase 2: «P034» es una referencia exacta", () => {
  for (const q of ["P034", "p034", "p34", "P-34", "ref p034", " Ref. P034 "]) {
    assert.equal(buscar(indice, q).exacta?.ref, "P034", q);
  }
  assert.equal(buscar(indice, "P999").exacta, null);
  assert.equal(formatoRef("pestañina"), null);
});

test("referencia incompleta lista las que empiezan así", () => {
  // «P03» se completa como P003 (igual que «p34» es P034); «P0» no es una referencia.
  assert.equal(buscar(indice, "P03").exacta?.ref, "P003");
  const refs = buscar(indice, "P0").productos.map((p) => p.ref);
  assert.ok(refs.length >= 10);
  assert.ok(refs.slice(0, 10).every((r) => r.startsWith("P0")));
});

test("sinónimos de otras secciones", () => {
  assert.ok(subcategorias("bloqueador").has("protector-solar"));
  assert.ok(subcategorias("blush").has("rubores"));
  assert.ok(subcategorias("gloss").has("brillos"));
  assert.ok(subcategorias("lipstick").has("labiales"));
  assert.ok(subcategorias("eyeliner").has("delineadores"));
});

test("plural, singular y un error de tipeo", () => {
  assert.ok(buscar(indice, "labiales").productos.some((p) => /labial/i.test(p.nombre)));
  assert.ok(buscar(indice, "brocha").productos.length > 0);
  assert.ok(buscar(indice, "pestanina").productos.some((p) => p.subcategoria === "pestaninas"));
  assert.ok(buscar(indice, "pestaninna").productos.some((p) => p.subcategoria === "pestaninas"));
});

test("varias palabras: todas deben estar; marca + tipo", () => {
  const r = buscar(indice, "brochas kabuki");
  assert.equal(r.productos[0]?.ref, "B031");
  assert.equal(r.parcial, false);
  const bio = buscar(indice, "mascarilla bioaqua").productos;
  assert.ok(bio.length > 0);
  // La marca puede venir en el campo marca o en las variantes («#1 Colágeno Bioaqua»).
  assert.ok(bio.every((p) => p.marca === "Bioaqua" || p.variantes?.some((v) => v.includes("Bioaqua"))));
});

test("si nada tiene todas las palabras, devuelve lo más cercano y lo avisa", () => {
  const r = buscar(indice, "pestañina zzzzzz");
  assert.equal(r.parcial, true);
  assert.ok(r.productos.length > 0);
});

test("consulta vacía o sin resultados", () => {
  assert.deepEqual(buscar(indice, "   ").productos, []);
  assert.deepEqual(buscar(indice, "de la para").productos, []);
  assert.deepEqual(buscar(indice, "qwxzk").productos, []);
});

test("el buscador vacío ofrece las categorías y las marcas con más referencias", () => {
  // Las categorías son las secciones sin subcategoría, en el orden del catálogo.
  assert.deepEqual(
    indice.secciones.filter(({ seccion: s }) => !s.subcategoria).map(({ seccion: s }) => s.categoria),
    categorias.map((c) => c.slug),
  );
  // Las marcas llegan contadas en el índice (lib/indice.ts).
  const { marcas } = indice;
  assert.equal(marcas.length, 6);
  // Cada marca existe en el catálogo con esa cantidad de productos, y van de más a menos.
  for (const m of marcas) {
    assert.equal(productos.filter((p) => p.marca === m.nombre).length, m.productos);
  }
  for (let i = 1; i < marcas.length; i++) assert.ok(marcas[i - 1].productos >= marcas[i].productos);
});
