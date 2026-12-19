import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { precioDetalDesdeMayor } from "../lib/precios.ts";

// Criterio de aceptación de la fase 1: los 653 productos tienen precio,
// subcategoría y al menos una foto tratada que existe en public/.
const raiz = new URL("..", import.meta.url);
const leer = (ruta: string) => JSON.parse(readFileSync(new URL(ruta, raiz), "utf-8"));

interface FotoJson { origen: string; base?: string; nivel?: number }
interface ProductoJson {
  ref: string;
  slug: string;
  nombre: string;
  categoria: string;
  subcategoria: string;
  precioMayor: number;
  precioDetal: number;
  fotos: FotoJson[];
}
interface CategoriaJson {
  slug: string;
  productos: number;
  subcategorias: { slug: string; productos: number; sinonimos: string[] }[];
}

const productos: ProductoJson[] = leer("data/productos.json");
const categorias: CategoriaJson[] = leer("data/categorias.json");

test("el catálogo trae las 653 referencias, sin repetir ref ni slug", () => {
  assert.equal(productos.length, 653);
  assert.equal(new Set(productos.map((p) => p.ref)).size, 653);
  assert.equal(new Set(productos.map((p) => p.slug)).size, 653);
});

test("cada producto tiene nombre, precio por mayor y precio al detal coherente", () => {
  for (const p of productos) {
    assert.ok(p.nombre.trim(), `${p.ref} sin nombre`);
    assert.ok(Number.isInteger(p.precioMayor) && p.precioMayor > 0, `${p.ref} sin precio`);
    assert.equal(p.precioDetal, precioDetalDesdeMayor(p.precioMayor), `${p.ref} detal`);
  }
});

test("cada producto cae en una categoría y subcategoría que existen", () => {
  const subs = new Map(categorias.map((c) => [c.slug, new Set(c.subcategorias.map((s) => s.slug))]));
  for (const p of productos) {
    assert.ok(subs.get(p.categoria)?.has(p.subcategoria), `${p.ref}: ${p.categoria}/${p.subcategoria}`);
  }
  const total = categorias.reduce((n, c) => n + c.productos, 0);
  assert.equal(total, 653);
  for (const c of categorias) {
    assert.equal(c.subcategorias.reduce((n, s) => n + s.productos, 0), c.productos, c.slug);
    for (const s of c.subcategorias) assert.ok(s.sinonimos.length > 0, `${s.slug} sin sinónimos`);
  }
});

test("cada producto tiene al menos una foto tratada y sus archivos existen", () => {
  for (const p of productos) {
    const tratadas = p.fotos.filter((f) => f.base);
    assert.ok(tratadas.length > 0, `${p.ref} sin foto tratada`);
    for (const f of tratadas) {
      assert.ok(f.nivel === 1 || f.nivel === 2, `${f.origen} sin nivel`);
      // WebP y su gemelo AVIF (R9.1, scripts/vitrina.py), que el sitio sirve primero.
      for (const tam of ["800", "400"]) {
        for (const formato of ["webp", "avif"]) {
          const archivo = new URL(`public${f.base}-${tam}.${formato}`, raiz);
          assert.ok(existsSync(archivo), `falta ${archivo.pathname}`);
        }
      }
    }
  }
});
