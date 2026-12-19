/**
 * Qué productos protagonizan la portada (PLAN §3.1). Son los que tienen foto de estudio
 * (data/fotos-estudio.json): el «Tocador» del primer pantallazo, una pieza por zona y una fila
 * de elegidos. Solo servidor.
 */
import { categorias, productoPorRef, productosDe, productosEnOferta, type Producto } from "./catalogo";
import { colocar, type EstiloPieza, type Lugar } from "./grupo";
import { KITS_PRESUPUESTO, SURTIDOS, SURTIDO_ESCENA, resolverKit, resolverSurtido } from "./kits";
import { aTarjeta, type Tarjeta } from "./tarjeta";

/** Destacados de varias zonas: el menú los prefiere al elegir qué mostrar de cada una (lib/menu.ts). */
export const REFS_DESTACADOS = ["A006", "S003", "P004", "C029", "L046", "A020", "B002"];

/*
 * El «Tocador» (R9.5, PLAN-R9 §6 y §4): cuatro composiciones de cinco recortes sobre un mismo
 * suelo, una por tema. La primera pieza es la principal: la del rótulo y la que cruza el brillo.
 * Atrás van dos más altas, adelante dos más bajas (lib/grupo.ts).
 */
const LUGARES_TOCADOR: Lugar[] = [
  { cx: 0.5, base: 0.17, ancho: 0.58, z: 3 },
  { cx: 0.21, base: 0.27, ancho: 0.4, z: 1 },
  { cx: 0.79, base: 0.27, ancho: 0.4, z: 1 },
  { cx: 0.2, base: 0.07, ancho: 0.34, z: 4 },
  { cx: 0.8, base: 0.07, ancho: 0.34, z: 4 },
];

const COMPOSICIONES_TOCADOR: { tema: string; refs: string[]; anchos?: number[] }[] = [
  { tema: "Cuidado facial", refs: ["C029", "C034", "C028", "C077", "C048"] },
  { tema: "Labios", refs: ["L046", "L010", "L039", "L016", "L036"], anchos: [0.58, 0.42, 0.42, 0.36, 0.32] },
  { tema: "Ojos", refs: ["P045", "P071", "P006", "P016", "P044"], anchos: [0.58, 0.42, 0.4, 0.36, 0.4] },
  { tema: "Niñas", refs: ["N009", "N004", "N012", "N002", "N005"], anchos: [0.58, 0.4, 0.4, 0.32, 0.36] },
];

export interface PiezaTocador {
  t: Tarjeta;
  estilo: EstiloPieza;
}

export interface ComposicionTocador {
  tema: string;
  piezas: PiezaTocador[];
}

export function composicionesTocador(): ComposicionTocador[] {
  return COMPOSICIONES_TOCADOR.map(({ tema, refs, anchos }) => ({
    tema,
    piezas: tarjetas(refs).map((t, i) => {
      const lugar = { ...LUGARES_TOCADOR[i], ancho: anchos?.[i] ?? LUGARES_TOCADOR[i].ancho };
      const estilo = t.foto?.nivel === 1 ? colocar(t.foto.base, lugar) : null;
      if (!estilo) throw new Error(`El tocador necesita un recorte con caja: ${t.ref}`);
      return { t, estilo };
    }),
  }));
}

export const REF_ZONA: Record<string, string> = {
  sombras: "S042",
  ojos: "P035",
  labios: "L010",
  rostro: "R044",
  "cuidado-facial": "C044",
  brochas: "B006",
  accesorios: "A017",
  ninas: "N004",
};

export const REFS_ELEGIDOS = ["S001", "P006", "L002", "R009", "C053", "A032", "S007", "L045", "R022", "A029"];

function porRef(ref: string): Producto {
  const p = productoPorRef(ref);
  if (!p) throw new Error(`La portada usa una referencia que no existe: ${ref}`);
  return p;
}

export const tarjetas = (refs: string[]): Tarjeta[] => refs.map((r) => aTarjeta(porRef(r)));

export interface Zona {
  slug: string;
  nombre: string;
  productos: number;
  secciones: number;
  /** El precio más bajo de la zona, en cada modo. */
  desde: { detal: number; mayor: number };
  t: Tarjeta;
}

export function zonas(): Zona[] {
  return categorias.map((c) => {
    const ps = productosDe(c.slug);
    return {
      slug: c.slug,
      nombre: c.nombre,
      productos: c.productos,
      secciones: c.subcategorias.filter((s) => s.slug !== c.slug).length,
      desde: {
        detal: Math.min(...ps.map((p) => p.precioDetal)),
        mayor: Math.min(...ps.map((p) => p.precioMayor)),
      },
      t: aTarjeta(porRef(REF_ZONA[c.slug])),
    };
  });
}

/** Marcas con más referencias, para el tablero de la portada. */
export function marcasPrincipales(n: number): { nombre: string; productos: number }[] {
  const cuenta = new Map<string, number>();
  for (const c of categorias)
    for (const p of productosDe(c.slug)) if (p.marca) cuenta.set(p.marca, (cuenta.get(p.marca) ?? 0) + 1);
  return [...cuenta]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
    .slice(0, n)
    .map(([nombre, productos]) => ({ nombre, productos }));
}

/* Kits, surtidos y ofertas con sus fotos, para la portada, /kits y /ofertas. */

const porRefPedido = new Map(categorias.flatMap((c) => productosDe(c.slug)).map((p) => [p.ref, p]));

export function kitsPresupuesto() {
  return KITS_PRESUPUESTO.map((k) => ({ ...resolverKit(k, porRefPedido), tarjetas: tarjetas(k.refs) }));
}

export function surtidos() {
  return SURTIDOS.map((s) => ({ ...resolverSurtido(s, porRefPedido), tarjetas: tarjetas(s.lineas.map((l) => l.ref)) }));
}

/** El surtido que llena la bolsa en la escena de la franja mayorista: cuatro productos que pasan el mínimo. */
export function surtidoEscena() {
  const s = surtidos().find((x) => x.slug === SURTIDO_ESCENA);
  if (!s) throw new Error(`No existe el surtido ${SURTIDO_ESCENA}`);
  return {
    nombre: s.nombre,
    slug: s.slug,
    lineas: s.resumen.lineas.map((l, i) => ({
      ref: l.ref,
      nombre: l.nombre,
      cantidad: l.cantidad,
      subtotal: l.subtotalMayor,
      foto: s.tarjetas[i]?.foto?.base ?? null,
    })),
  };
}

/** Las 4 referencias con precio rebajado (T001–T004) y la promo por cantidad de C001. */
export const REF_PROMO = "C001";

export function ofertas() {
  const lista = [...productosEnOferta(), porRef(REF_PROMO)];
  return lista.map((p) => ({ t: aTarjeta(p), promo: p.promo, descripcion: p.descripcion }));
}

/** Fotos de la tira de «Visítanos» y de la franja mayorista. */
export const REFS_TIRA = ["S024", "C147", "P078", "B007", "C149", "S025", "N005", "C150", "L010", "C153", "S042", "C161"];
export const REF_FRANJA = "C001";
