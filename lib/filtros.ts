/**
 * Filtros y orden de una categoría. Viven en la URL (`?marca=bioaqua&precio=hasta-5000`)
 * para que volver desde una ficha, recargar o compartir el enlace deje todo igual.
 * La sección (subcategoría) no es un filtro: es su propia URL (`/ojos/pestaninas`).
 *
 * Código puro, cubierto por tests/filtros.test.ts.
 */
import type { Modo } from "./modo-script.ts";
import { gananciaPorUnidad } from "./precios.ts";
import type { Tarjeta } from "./tarjeta.ts";

export type Orden = "catalogo" | "menor-precio" | "mayor-precio" | "mas-ganancia";

/** Cómo se ve la sección: baldosas o filas (FilaLista). No es un filtro: no cuenta ni se quita. */
export type Vista = "rejilla" | "lista";

/** «Más ganancia» solo se ofrece a quien compra por mayor (para revender). */
export const ORDENES: { id: Orden; nombre: string; soloMayor?: boolean }[] = [
  { id: "catalogo", nombre: "Orden del catálogo" },
  { id: "menor-precio", nombre: "Menor precio" },
  { id: "mayor-precio", nombre: "Mayor precio" },
  { id: "mas-ganancia", nombre: "Más ganancia", soloMayor: true },
];

/** Rangos sobre el precio que se está mostrando (detal o mayor, según el modo). */
export const RANGOS = [
  { id: "hasta-5000", nombre: "Hasta $5.000", min: 0, max: 5_000 },
  { id: "5000-10000", nombre: "$5.000 a $10.000", min: 5_000, max: 10_000 },
  { id: "10000-20000", nombre: "$10.000 a $20.000", min: 10_000, max: 20_000 },
  { id: "desde-20000", nombre: "Más de $20.000", min: 20_000, max: Number.POSITIVE_INFINITY },
] as const;

export type IdRango = (typeof RANGOS)[number]["id"];

export interface Filtros {
  marcas: string[];
  precio: IdRango | null;
  tonos: boolean;
  kit: boolean;
  oferta: boolean;
  /** Solo lo que ya está en la bolsa (para revisar o cambiar cantidades sin salir de la sección). */
  bolsa: boolean;
  orden: Orden;
  vista: Vista;
}

export const SIN_FILTROS: Filtros = {
  marcas: [],
  precio: null,
  tonos: false,
  kit: false,
  oferta: false,
  bolsa: false,
  orden: "catalogo",
  vista: "rejilla",
};

/** «Karité» → «karite»; «Kevin & Coco» → «kevin-coco». */
export function slugMarca(marca: string): string {
  return marca
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

interface LectorParametros {
  get(nombre: string): string | null;
  getAll(nombre: string): string[];
}

export function leerFiltros(p: LectorParametros): Filtros {
  const precio = p.get("precio");
  const orden = p.get("orden");
  const marcas = [...new Set(p.getAll("marca").flatMap((m) => m.split(",")).filter(Boolean))].sort();
  return {
    marcas,
    precio: RANGOS.some((r) => r.id === precio) ? (precio as IdRango) : null,
    tonos: p.get("tonos") === "1",
    kit: p.get("kit") === "1",
    oferta: p.get("oferta") === "1",
    bolsa: p.get("bolsa") === "1",
    orden: ORDENES.some((o) => o.id === orden) ? (orden as Orden) : "catalogo",
    vista: p.get("vista") === "lista" ? "lista" : "rejilla",
  };
}

/** Query string estable (sin «?»): el mismo filtro da siempre la misma URL. */
export function escribirFiltros(f: Filtros): string {
  const p = new URLSearchParams();
  for (const m of [...f.marcas].sort()) p.append("marca", m);
  if (f.precio) p.set("precio", f.precio);
  if (f.tonos) p.set("tonos", "1");
  if (f.kit) p.set("kit", "1");
  if (f.oferta) p.set("oferta", "1");
  if (f.bolsa) p.set("bolsa", "1");
  if (f.orden !== "catalogo") p.set("orden", f.orden);
  if (f.vista === "lista") p.set("vista", "lista");
  return p.toString();
}

export function cuantosActivos(f: Filtros): number {
  return f.marcas.length + (f.precio ? 1 : 0) + Number(f.tonos) + Number(f.kit) + Number(f.oferta) + Number(f.bolsa);
}

export function precioVisible(t: Tarjeta, modo: Modo): number {
  return modo === "mayor" ? t.mayor : t.detal;
}

function enRango(precio: number, id: IdRango): boolean {
  const r = RANGOS.find((x) => x.id === id);
  return !!r && precio > r.min && precio <= r.max;
}

type Faceta = "marcas" | "precio" | "tonos" | "kit" | "oferta" | "bolsa";

/** Referencias que ya están en la bolsa (lib/bolsa.ts); vacía en el servidor. */
export type EnBolsa = ReadonlySet<string>;
const NADA: EnBolsa = new Set();

/** Aplica todos los filtros salvo `ignorar` (sirve para contar opciones de una faceta). */
function pasa(t: Tarjeta, f: Filtros, modo: Modo, enBolsa: EnBolsa, ignorar?: Faceta): boolean {
  if (ignorar !== "marcas" && f.marcas.length && !(t.marca && f.marcas.includes(slugMarca(t.marca)))) return false;
  if (ignorar !== "precio" && f.precio && !enRango(precioVisible(t, modo), f.precio)) return false;
  if (ignorar !== "tonos" && f.tonos && t.tonos < 2) return false;
  if (ignorar !== "kit" && f.kit && !t.kit) return false;
  if (ignorar !== "oferta" && f.oferta && !t.antes) return false;
  if (ignorar !== "bolsa" && f.bolsa && !enBolsa.has(t.ref)) return false;
  return true;
}

export function aplicarFiltros(items: Tarjeta[], f: Filtros, modo: Modo, enBolsa: EnBolsa = NADA): Tarjeta[] {
  const quedan = items.filter((t) => pasa(t, f, modo, enBolsa));
  if (f.orden === "catalogo") return quedan;
  // sort es estable: a igual precio (o ganancia) se conserva el orden del catálogo.
  if (f.orden === "mas-ganancia") {
    return [...quedan].sort((a, b) => gananciaPorUnidad(b.mayor, b.detal) - gananciaPorUnidad(a.mayor, a.detal));
  }
  const signo = f.orden === "menor-precio" ? 1 : -1;
  return [...quedan].sort((a, b) => signo * (precioVisible(a, modo) - precioVisible(b, modo)));
}

export interface OpcionesFiltro {
  marcas: { slug: string; nombre: string; n: number }[];
  rangos: { id: IdRango; nombre: string; n: number }[];
  tonos: number;
  kit: number;
  oferta: number;
  bolsa: number;
}

/**
 * Opciones con su conteo «si elijo esto, cuántos quedan», teniendo en cuenta los demás
 * filtros activos. Las marcas se listan de la más a la menos frecuente en la sección.
 */
export function opcionesFiltro(items: Tarjeta[], f: Filtros, modo: Modo, enBolsa: EnBolsa = NADA): OpcionesFiltro {
  const nombres = new Map<string, string>();
  const totalMarca = new Map<string, number>();
  for (const t of items) {
    if (!t.marca) continue;
    const s = slugMarca(t.marca);
    nombres.set(s, t.marca);
    totalMarca.set(s, (totalMarca.get(s) ?? 0) + 1);
  }
  const sinMarca = items.filter((t) => pasa(t, f, modo, enBolsa, "marcas"));
  const marcas = [...nombres.entries()]
    .map(([slug, nombre]) => ({
      slug,
      nombre,
      n: sinMarca.filter((t) => t.marca && slugMarca(t.marca) === slug).length,
    }))
    .sort((a, b) => (totalMarca.get(b.slug) ?? 0) - (totalMarca.get(a.slug) ?? 0) || a.nombre.localeCompare(b.nombre, "es"));

  const sinPrecio = items.filter((t) => pasa(t, f, modo, enBolsa, "precio"));
  const rangos = RANGOS.map((r) => ({
    id: r.id,
    nombre: r.nombre,
    n: sinPrecio.filter((t) => enRango(precioVisible(t, modo), r.id)).length,
  }));

  return {
    marcas,
    rangos,
    tonos: items.filter((t) => pasa(t, f, modo, enBolsa, "tonos") && t.tonos >= 2).length,
    kit: items.filter((t) => pasa(t, f, modo, enBolsa, "kit") && t.kit).length,
    oferta: items.filter((t) => pasa(t, f, modo, enBolsa, "oferta") && t.antes).length,
    bolsa: items.filter((t) => pasa(t, f, modo, enBolsa, "bolsa") && enBolsa.has(t.ref)).length,
  };
}
