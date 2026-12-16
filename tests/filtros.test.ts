import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SIN_FILTROS,
  aplicarFiltros,
  cuantosActivos,
  escribirFiltros,
  leerFiltros,
  opcionesFiltro,
  slugMarca,
  type Filtros,
} from "../lib/filtros.ts";
import { baldosa, type Tarjeta } from "../lib/tarjeta.ts";

const t = (ref: string, detal: number, extra: Partial<Tarjeta> = {}): Tarjeta => ({
  ref,
  slug: ref.toLowerCase(),
  nombre: ref,
  marca: null,
  categoria: "ojos",
  subcategoria: "pestaninas",
  mayor: Math.round(detal / 1.45),
  detal,
  kit: false,
  tonos: 0,
  foto: null,
  ...extra,
});

const items = [
  t("P001", 4_500, { marca: "Bioaqua" }),
  t("P002", 9_000, { marca: "Karité", tonos: 3 }),
  t("P003", 15_000, { marca: "Bioaqua", kit: true }),
  t("P004", 30_000),
  t("P005", 9_000, { antes: { mayor: 8_000, detal: 12_000 } }),
];
const filtrar = (f: Partial<Filtros>, modo: "detal" | "mayor" = "detal") =>
  aplicarFiltros(items, { ...SIN_FILTROS, ...f }, modo).map((x) => x.ref);

test("slug de marca sin tildes ni símbolos", () => {
  assert.equal(slugMarca("Karité"), "karite");
  assert.equal(slugMarca("Kevin & Coco"), "kevin-coco");
});

test("leer y escribir la URL es estable y descarta valores inventados", () => {
  const f = leerFiltros(new URLSearchParams("orden=menor-precio&marca=karite&marca=bioaqua&precio=hasta-5000&tonos=1"));
  assert.deepEqual(f.marcas, ["bioaqua", "karite"]);
  assert.equal(escribirFiltros(f), "marca=bioaqua&marca=karite&precio=hasta-5000&tonos=1&orden=menor-precio");
  const raro = leerFiltros(new URLSearchParams("precio=gratis&orden=al-azar&kit=si"));
  assert.deepEqual(raro, SIN_FILTROS);
  assert.equal(escribirFiltros(SIN_FILTROS), "");
  assert.equal(cuantosActivos(f), 4);
});

test("la vista «Lista» va en la URL pero no cuenta como filtro", () => {
  const f = leerFiltros(new URLSearchParams("marca=karite&vista=lista"));
  assert.equal(f.vista, "lista");
  assert.equal(escribirFiltros(f), "marca=karite&vista=lista");
  assert.equal(cuantosActivos(f), 1);
  assert.equal(leerFiltros(new URLSearchParams("vista=mosaico")).vista, "rejilla");
});

test("filtra por marca, precio, tonos, kit y oferta", () => {
  assert.deepEqual(filtrar({ marcas: ["bioaqua"] }), ["P001", "P003"]);
  assert.deepEqual(filtrar({ marcas: ["bioaqua", "karite"] }), ["P001", "P002", "P003"]);
  assert.deepEqual(filtrar({ precio: "5000-10000" }), ["P002", "P005"]);
  assert.deepEqual(filtrar({ precio: "hasta-5000" }), ["P001"]);
  assert.deepEqual(filtrar({ precio: "desde-20000" }), ["P004"]);
  assert.deepEqual(filtrar({ tonos: true }), ["P002"]);
  assert.deepEqual(filtrar({ kit: true }), ["P003"]);
  assert.deepEqual(filtrar({ oferta: true }), ["P005"]);
});

test("el rango de precio se mide sobre el precio del modo", () => {
  // P002 cuesta 9.000 al detal y 6.207 por mayor.
  assert.ok(filtrar({ precio: "5000-10000" }, "mayor").includes("P002"));
  assert.ok(filtrar({ precio: "hasta-5000" }, "mayor").includes("P001"));
  assert.ok(!filtrar({ precio: "hasta-5000" }, "detal").includes("P002"));
});

test("orden por precio, estable a igual precio", () => {
  assert.deepEqual(filtrar({ orden: "menor-precio" }), ["P001", "P002", "P005", "P003", "P004"]);
  assert.deepEqual(filtrar({ orden: "mayor-precio" }), ["P004", "P003", "P002", "P005", "P001"]);
});

test("«Más ganancia» ordena por lo que se gana por unidad, estable a igual ganancia", () => {
  // Ganancia = detal − mayor (el mayor de prueba es detal / 1,45): P002 y P005 empatan.
  assert.deepEqual(
    items.map((x) => [x.ref, x.detal - x.mayor]),
    [
      ["P001", 1_397],
      ["P002", 2_793],
      ["P003", 4_655],
      ["P004", 9_310],
      ["P005", 2_793],
    ],
  );
  assert.deepEqual(filtrar({ orden: "mas-ganancia" }), ["P004", "P003", "P002", "P005", "P001"]);
  assert.deepEqual(filtrar({ orden: "mas-ganancia" }, "mayor"), ["P004", "P003", "P002", "P005", "P001"]);
  assert.equal(escribirFiltros({ ...SIN_FILTROS, orden: "mas-ganancia" }), "orden=mas-ganancia");
});

test("«Ya en mi bolsa» deja solo lo que está en la bolsa y se guarda en la URL", () => {
  const enBolsa = new Set(["P002", "P004", "X999"]);
  const f = { ...SIN_FILTROS, bolsa: true };
  assert.deepEqual(
    aplicarFiltros(items, f, "detal", enBolsa).map((x) => x.ref),
    ["P002", "P004"],
  );
  // Sin bolsa (en el servidor) no queda nada, pero no falla.
  assert.deepEqual(aplicarFiltros(items, f, "detal"), []);
  assert.equal(escribirFiltros(f), "bolsa=1");
  assert.deepEqual(leerFiltros(new URLSearchParams("bolsa=1")), f);
  assert.equal(cuantosActivos(f), 1);
  // Su conteo respeta los demás filtros: con Karité solo queda P002.
  assert.equal(opcionesFiltro(items, { ...SIN_FILTROS, marcas: ["karite"] }, "detal", enBolsa).bolsa, 1);
});

test("cada opción cuenta cuántos quedarían con los demás filtros", () => {
  const o = opcionesFiltro(items, { ...SIN_FILTROS, marcas: ["bioaqua"] }, "detal");
  // Marcas: se cuentan sin aplicar el filtro de marca.
  assert.deepEqual(o.marcas, [
    { slug: "bioaqua", nombre: "Bioaqua", n: 2 },
    { slug: "karite", nombre: "Karité", n: 1 },
  ]);
  // Precio: con Bioaqua puesto, solo P001 (4.500) y P003 (15.000).
  assert.deepEqual(
    o.rangos.map((r) => r.n),
    [1, 0, 1, 0],
  );
  assert.equal(o.kit, 1);
  assert.equal(o.tonos, 0);
});

test("la baldosa sale de la referencia y es uno de los tres tonos de la familia rosa", () => {
  assert.equal(baldosa("P034"), baldosa("P034"));
  assert.notEqual(baldosa("P034"), baldosa("P035"));
  assert.match(baldosa("S001"), /^bg-(rosa-claro|rosa|hueso)$/);
});
