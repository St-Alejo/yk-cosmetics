/**
 * Fotos de grupo (R9.5, PLAN-R9 §3 «Kits como foto de grupo» y §6 «Tocador»): varios recortes
 * sobre un mismo suelo, como si estuvieran juntos en el tocador, en vez de piezas sueltas en
 * baldosas vacías.
 *
 * Cada foto recortada es un lienzo de 800 x 1000 con el producto apoyado en el mismo suelo
 * (scripts/vitrina.py). Con la caja del producto dentro de su lienzo (scripts/cajas_fotos.py,
 * data/cajas-fotos.json) cada pieza se acomoda por el producto y no por el lienzo: se apoya en
 * su línea de suelo y su enlace cubre el producto, no el aire de alrededor (las piezas se montan).
 *
 * Las medidas van en fracciones de un escenario cuadrado que se apoya abajo y al centro de la
 * caja que lo contiene (globals.css, .grupo, con unidades de contenedor), así la misma
 * composición sirve en una baldosa apaisada, en una cuadrada y en la columna alta de la portada.
 * Ninguna plantilla sube más de 0,7 del lado: el cuadrado puede ser más alto que la caja.
 *
 * Código puro: el catálogo entra como datos, para poder probarlo sin la página.
 */
import cajasJson from "../data/cajas-fotos.json" with { type: "json" };

/** [x0, y0, x1, y1] del producto en su lienzo, en fracciones del ancho y del alto. */
export type Caja = readonly [number, number, number, number];

const CAJAS = cajasJson as unknown as Record<string, Caja>;

/** Alto del lienzo sobre su ancho (800 x 1000). */
const LIENZO = 1.25;

/** Dónde va una pieza en el escenario cuadrado. */
export interface Lugar {
  /** Centro del producto, de 0 (borde izquierdo) a 1 (derecho). */
  cx: number;
  /** Línea de suelo donde se apoya, desde abajo (0 a 1). Más alta = más al fondo. */
  base: number;
  /** Ancho del lienzo de la foto (no del producto), en fracción del escenario. */
  ancho: number;
  /** Capa: las de adelante tapan a las de atrás. */
  z: number;
}

/** Las variables de CSS de una pieza (globals.css, .grupo-pieza). */
export type EstiloPieza = Record<`--${string}`, string | number>;

const f = (n: number) => Number(n.toFixed(4));
const pct = (n: number) => `${Number((n * 100).toFixed(3))}%`;

export function cajaDe(base: string): Caja | undefined {
  return CAJAS[base];
}

/**
 * La caja del enlace (el producto) en el escenario y la foto dentro de ella. `--x` es el borde
 * izquierdo respecto al centro del escenario; `--b` y `--h`, desde abajo.
 */
export function colocar(base: string, lugar: Lugar): EstiloPieza | null {
  const caja = cajaDe(base);
  if (!caja) return null;
  const [x0, y0, x1, y1] = caja;
  const ancho = lugar.ancho * (x1 - x0);
  const alto = lugar.ancho * LIENZO * (y1 - y0);
  return {
    "--x": f(lugar.cx - ancho / 2 - 0.5),
    "--b": f(lugar.base),
    "--w": f(ancho),
    "--h": f(alto),
    "--z": lugar.z,
    // La foto entera, corrida para que el producto caiga justo en la caja del enlace.
    "--fx": pct(-x0 / (x1 - x0)),
    "--fy": pct(-y0 / (y1 - y0)),
    "--fw": pct(1 / (x1 - x0)),
    "--fh": pct(1 / (y1 - y0)),
  };
}

/*
 * Plantillas para tres, cuatro y cinco piezas: dos filas, la de atrás más alta. `prioridad`
 * ordena quién va en cada lugar: el 0 lo toma la pieza más grande (si la plantilla tiene centro)
 * y los demás van de la más alta a la más baja, así las altas quedan atrás y no tapan.
 */
interface LugarPlantilla extends Lugar {
  prioridad: number;
  centro?: boolean;
}

const PLANTILLAS: Record<number, LugarPlantilla[]> = {
  1: [{ cx: 0.5, base: 0.08, ancho: 0.74, z: 1, prioridad: 0, centro: true }],
  2: [
    { cx: 0.33, base: 0.16, ancho: 0.56, z: 1, prioridad: 0 },
    { cx: 0.7, base: 0.06, ancho: 0.5, z: 2, prioridad: 1 },
  ],
  3: [
    { cx: 0.5, base: 0.19, ancho: 0.58, z: 1, prioridad: 0, centro: true },
    { cx: 0.19, base: 0.06, ancho: 0.44, z: 2, prioridad: 1 },
    { cx: 0.81, base: 0.06, ancho: 0.44, z: 2, prioridad: 2 },
  ],
  4: [
    { cx: 0.33, base: 0.22, ancho: 0.48, z: 1, prioridad: 0 },
    { cx: 0.71, base: 0.2, ancho: 0.46, z: 1, prioridad: 1 },
    { cx: 0.17, base: 0.05, ancho: 0.36, z: 3, prioridad: 2 },
    { cx: 0.54, base: 0.05, ancho: 0.38, z: 3, prioridad: 3 },
  ],
  5: [
    { cx: 0.21, base: 0.27, ancho: 0.4, z: 1, prioridad: 1 },
    { cx: 0.79, base: 0.27, ancho: 0.4, z: 1, prioridad: 2 },
    { cx: 0.5, base: 0.17, ancho: 0.58, z: 3, prioridad: 0, centro: true },
    { cx: 0.2, base: 0.06, ancho: 0.34, z: 4, prioridad: 3 },
    { cx: 0.8, base: 0.06, ancho: 0.34, z: 4, prioridad: 4 },
  ],
};

export interface PiezaGrupo<T> {
  item: T;
  estilo: EstiloPieza;
}

/**
 * Acomoda hasta cinco fotos recortadas en una foto de grupo. Las que no tienen caja (sin foto o
 * con foto real, nivel 2) se quedan fuera: en el suelo común solo caben recortes.
 */
export function agrupar<T>(items: T[], baseDe: (item: T) => string | null | undefined): PiezaGrupo<T>[] {
  const conCaja = items
    .map((item) => ({ item, base: baseDe(item) }))
    .filter((x): x is { item: T; base: string } => !!x.base && !!cajaDe(x.base))
    .slice(0, 5);
  const plantilla = PLANTILLAS[conCaja.length];
  if (!plantilla) return [];

  const medida = (base: string) => {
    const [x0, y0, x1, y1] = cajaDe(base)!;
    return { area: (x1 - x0) * (y1 - y0), alto: y1 - y0 };
  };
  const resto = [...conCaja];
  const orden: typeof conCaja = [];
  if (plantilla.some((l) => l.centro)) {
    const mayor = resto.reduce((a, b) => (medida(b.base).area > medida(a.base).area ? b : a));
    resto.splice(resto.indexOf(mayor), 1);
    orden.push(mayor);
  }
  orden.push(...resto.sort((a, b) => medida(b.base).alto - medida(a.base).alto));

  const lugares = [...plantilla].sort((a, b) => a.prioridad - b.prioridad);
  return orden.map((x, i) => ({ item: x.item, estilo: colocar(x.base, lugares[i])! }));
}
