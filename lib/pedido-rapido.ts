/**
 * Pedido rápido por referencia (PLAN §2): convierte texto libre en líneas de bolsa.
 *
 * Acepta lo que la gente ya escribe por WhatsApp: «P034 x 6», «6 P034», «L046 x3 tono rojo»,
 * «C001 (12)», «A006 1 docena», listas con viñetas o numeradas, y varias referencias en una
 * línea separadas por coma o «y». Aquí solo se lee el texto; cuáles referencias existen lo
 * decide la interfaz contra el catálogo, y las que no existen se marcan sin borrar el resto.
 *
 * Código puro, cubierto por tests/pedido-rapido.test.ts.
 */

export interface LineaInterpretada {
  ref: string;
  cantidad: number;
  /** Tono o variante tal como lo escribieron («rojo», «#2»). */
  variante?: string;
  /** El trozo de texto de donde salió, para mostrarlo junto al resultado. */
  texto: string;
}

export interface Interpretacion {
  lineas: LineaInterpretada[];
  /** Trozos con números pero sin una referencia reconocible: se avisan, no se adivinan. */
  sinReferencia: string[];
}

// El tope vive con la bolsa (lib/pedido.ts): así la bolsa no arrastra este lector a cada página.
import { CANTIDAD_MAXIMA } from "./pedido.ts";
export { CANTIDAD_MAXIMA };

const SERIES = "SPLRCBANT";

/*
 * «P034», «p34», «P-034» pegados; con espacio («P 34») solo si la letra va en mayúscula,
 * para no leer como referencia una «a 2» o «c 6» de una frase.
 */
const REF = new RegExp(
  `(?<![\\p{L}\\d])(?:([${SERIES}])[ -]+(\\d{1,3})|([${SERIES}${SERIES.toLowerCase()}])-?(\\d{1,3}))(?!\\d)`,
  "gu",
);

/** Viñetas y numeración al inicio de la línea («•», «-», «1.», «2)»). */
const VINETA = /^\s*(?:[-–—•·*▪◦>]+|\d{1,2}[.)](?!\d))\s*/u;

/** Separadores entre productos de una misma línea; la coma de «$17,000» no separa. */
const SEPARADOR = new RegExp(`;|\\||,(?!\\d{3})|\\s+y\\s+(?=[${SERIES}]\\s?-?\\d)`, "iu");

/** «tono rojo», «color: nude claro», «tono #2»: hasta tres palabras, sin tragarse la «x 3». */
const TONO = /\b(?:tonos?|color(?:es)?)\b\s*:?\s*(#\s?\d{1,2}|\p{L}{2,}(?:\s+(?!x\b)\p{L}{2,}){0,2})/iu;
const NUMERO_TONO = /#\s?(\d{1,2})(?!\d)/u;

/* La cantidad, de más a menos explícita. */
const CANTIDAD_MARCADA = [
  /(?:^|[^\p{L}])(?:x|×|\*)\s*(\d{1,4})(?!\d)/iu, // «x6», «× 6», «* 6»
  /(\d{1,4})\s*(?:x|×)(?!\p{L})/iu, // «6x», «6 x»
  /(\d{1,4})\s*(?:unidades|unidad|unid|und|uds|ud|u|pcs|piezas|pz)(?!\p{L})/iu,
  /\bcant(?:idad)?\.?\s*:?\s*(\d{1,4})(?!\d)/iu,
  /\((\d{1,4})\)/u,
];
/** Un número suelto; no un precio («$17.000»), ni un tamaño («30ml»), ni un tono («#2»). */
const CANTIDAD_SUELTA = /(?<![\d$.,#\p{L}])(\d{1,4})(?![\d.,]|\s*(?:ml|g|gr|mg|oz|cm)(?!\p{L}))/iu;

export function normalizarRef(letra: string, numero: string): string {
  return `${letra.toUpperCase()}${numero.padStart(3, "0")}`;
}

/** Cantidad escrita en un trozo de texto, o null si no hay ninguna. */
export function leerCantidad(texto: string): number | null {
  if (/media\s+docena/iu.test(texto)) return 6;
  const docena = texto.match(/(?:(\d{1,2})\s*)?docenas?(?!\p{L})/iu);
  if (docena) return (docena[1] ? Number(docena[1]) : 1) * 12;
  for (const re of CANTIDAD_MARCADA) {
    const m = texto.match(re);
    if (m) return Number(m[1]);
  }
  const suelta = texto.match(CANTIDAD_SUELTA);
  return suelta ? Number(suelta[1]) : null;
}

function leerTono(texto: string): { variante?: string; resto: string } {
  const tono = texto.match(TONO);
  if (tono) {
    const valor = tono[1].replace(/\s+/g, " ").trim();
    return { variante: valor, resto: texto.replace(tono[0], " ") };
  }
  const numero = texto.match(NUMERO_TONO);
  if (numero) return { variante: `#${numero[1]}`, resto: texto.replace(numero[0], " ") };
  return { resto: texto };
}

function interpretarPieza(pieza: string, salida: Interpretacion): void {
  const texto = pieza.trim();
  if (!texto) return;
  const refs = [...texto.matchAll(REF)];
  if (refs.length === 0) {
    if (/\d/.test(texto)) salida.sinReferencia.push(texto);
    return;
  }

  const tramos = refs.map((m, i) => {
    const inicio = m.index;
    const fin = inicio + m[0].length;
    const finPrevio = i === 0 ? 0 : refs[i - 1].index + refs[i - 1][0].length;
    const siguiente = i + 1 < refs.length ? refs[i + 1].index : texto.length;
    const { variante, resto } = leerTono(texto.slice(fin, siguiente));
    return {
      ref: normalizarRef(m[1] ?? m[3], m[2] ?? m[4]),
      antes: texto.slice(finPrevio, inicio),
      despues: resto,
      variante,
    };
  });

  // «6 P034, 3 L002» lleva la cantidad antes; «P034 x 6» la lleva después.
  const cantidadAntes =
    leerCantidad(tramos[0].antes) !== null && leerCantidad(tramos[tramos.length - 1].despues) === null;

  for (const t of tramos) {
    const escrita = leerCantidad(cantidadAntes ? t.antes : t.despues);
    const cantidad = Math.min(escrita ?? 1, CANTIDAD_MAXIMA);
    if (cantidad <= 0) continue; // «P034 x 0»: no se pide
    salida.lineas.push({ ref: t.ref, cantidad, ...(t.variante ? { variante: t.variante } : {}), texto });
  }
}

export function interpretarLista(texto: string): Interpretacion {
  const salida: Interpretacion = { lineas: [], sinReferencia: [] };
  for (const linea of texto.split(/\r?\n/)) {
    const limpia = linea.replace(VINETA, "");
    for (const pieza of limpia.split(SEPARADOR)) interpretarPieza(pieza, salida);
  }
  return salida;
}
