/**
 * Buscador del catálogo, en el navegador. Sin servicios externos: el índice es un JSON
 * estático (/indice-busqueda.json) y esta función lo recorre.
 *
 * - Sin tildes ni mayúsculas: «rímel» = «rimel», «pestaña» = «pestana».
 * - Singular y plural: «labiales» encuentra «Labial…».
 * - Sinónimos por sección (data/categorias.json): «rímel» trae las pestañinas.
 * - Referencias: «P034», «p34» o «ref p034» llevan directo a la ficha.
 * - Un error de una letra en palabras de 5 o más letras («pestanina» → «pestañinas»).
 *
 * Código puro, cubierto por tests/buscar.test.ts.
 */
import type { PromoCantidad } from "./pedido.ts";
import type { Tarjeta } from "./tarjeta.ts";

export interface ProductoBuscable extends Tarjeta {
  descripcion?: string;
  /** Promoción por cantidad («10 por $17.000»), para que la bolsa la aplique. */
  promo?: PromoCantidad;
}

export interface Seccion {
  categoria: string;
  /** null = la categoría completa. */
  subcategoria: string | null;
  nombre: string;
  nombreCategoria: string;
  ruta: string;
  productos: number;
  sinonimos: string[];
}

/** Una marca del catálogo con cuántas referencias tiene. */
export interface Marca {
  nombre: string;
  productos: number;
}

export interface DatosIndice {
  productos: ProductoBuscable[];
  secciones: Seccion[];
  /**
   * Las marcas con más referencias, de más a menos: los atajos del buscador vacío (R9.5). Se
   * cuentan en el servidor (lib/indice.ts) para no mandar ese código a todas las páginas.
   */
  marcas: Marca[];
}

const VACIAS = new Set([
  "a", "al", "con", "de", "del", "el", "en", "la", "las", "lo", "los", "mi", "o", "para",
  "por", "su", "sus", "tu", "un", "una", "y", "x", "ref", "referencia",
]);

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9#]+/g, " ")
    .trim();
}

function palabras(texto: string): string[] {
  return normalizar(texto)
    .split(" ")
    .map((p) => p.replace(/^#+/, ""))
    .filter((p) => p && !VACIAS.has(p));
}

/** Formas para comparar singular y plural: «labiales» → labiales, labiale, labial. */
function formas(p: string): string[] {
  const f = [p];
  if (p.length > 3 && p.endsWith("s")) f.push(p.slice(0, -1));
  if (p.length > 4 && p.endsWith("es")) f.push(p.slice(0, -2));
  return f;
}

/** Distancia de edición ≤ 1 (incluye cambiar dos letras vecinas de lugar). */
function casiIgual(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** Puntaje de una palabra buscada contra una palabra del texto (0 = no coincide). */
function coincidencia(q: string, d: string): number {
  if (q === d) return 1;
  const fq = formas(q);
  const fd = formas(d);
  if (fq.some((x) => fd.includes(x))) return 1;
  if (q.length >= 2 && d.startsWith(q)) return 0.7;
  if (q.length >= 5 && d.length >= 5 && fq.some((x) => fd.some((y) => casiIgual(x, y)))) return 0.4;
  return 0;
}

/** «P034», «p34», «P-34», «ref p034» → «P034». Solo el formato, no si existe. */
export function formatoRef(consulta: string): string | null {
  const m = normalizar(consulta)
    .replace(/^ref(erencia)?\s*/, "")
    .match(/^([a-z])\s*-?\s*0*(\d{1,3})$/);
  if (!m) return null;
  return `${m[1].toUpperCase()}${m[2].padStart(3, "0")}`;
}

interface Campo {
  palabras: string[];
  peso: number;
}

interface DocPreparado {
  producto: ProductoBuscable;
  orden: number;
  campos: Campo[];
  /** Nombre y sinónimos completos de su sección, para premiar la frase exacta. */
  frases: string[];
}

interface SeccionPreparada {
  seccion: Seccion;
  campos: Campo[];
  frases: string[];
}

export interface Indice {
  docs: DocPreparado[];
  secciones: SeccionPreparada[];
  porRef: Map<string, ProductoBuscable>;
  marcas: Marca[];
}

export function prepararIndice(datos: DatosIndice): Indice {
  const seccionDe = new Map<string, Seccion>();
  const categoriaDe = new Map<string, Seccion>();
  for (const s of datos.secciones) {
    if (s.subcategoria) seccionDe.set(`${s.categoria}/${s.subcategoria}`, s);
    else categoriaDe.set(s.categoria, s);
  }

  const docs = datos.productos.map((p, orden): DocPreparado => {
    const cat = categoriaDe.get(p.categoria);
    // Si la sección es la categoría entera (Niñas), sus sinónimos están en la categoría.
    const sec = seccionDe.get(`${p.categoria}/${p.subcategoria}`) ?? cat;
    return {
      producto: p,
      orden,
      campos: [
        { palabras: palabras(p.nombre), peso: 10 },
        { palabras: palabras(p.marca ?? ""), peso: 8 },
        { palabras: palabras([sec?.nombre ?? "", ...(sec?.sinonimos ?? [])].join(" ")), peso: 6 },
        { palabras: palabras(cat?.nombre ?? ""), peso: 4 },
        { palabras: palabras((p.variantes ?? []).join(" ")), peso: 3 },
        { palabras: palabras(p.descripcion ?? ""), peso: 2 },
      ],
      frases: [sec?.nombre ?? "", ...(sec?.sinonimos ?? [])].map(normalizar).filter(Boolean),
    };
  });

  const secciones = datos.secciones.map((s): SeccionPreparada => ({
    seccion: s,
    campos: [
      { palabras: palabras([s.nombre, ...s.sinonimos].join(" ")), peso: 6 },
      { palabras: palabras(s.nombreCategoria), peso: 3 },
    ],
    frases: [s.nombre, ...s.sinonimos].map(normalizar),
  }));

  return { docs, secciones, porRef: new Map(datos.productos.map((p) => [p.ref, p])), marcas: datos.marcas };
}

/** Mejor puntaje de una palabra buscada dentro de los campos (0 = en ningún lado). */
function puntajePalabra(q: string, campos: Campo[]): number {
  let mejor = 0;
  for (const c of campos) {
    for (const d of c.palabras) {
      const s = coincidencia(q, d) * c.peso;
      if (s > mejor) mejor = s;
    }
  }
  return mejor;
}

export interface Resultado {
  /** La consulta es una referencia que existe: se va directo a la ficha. */
  exacta: ProductoBuscable | null;
  productos: ProductoBuscable[];
  secciones: Seccion[];
  /** No hubo productos con todas las palabras; se muestran los que tienen más. */
  parcial: boolean;
}

const VACIO: Resultado = { exacta: null, productos: [], secciones: [], parcial: false };

export function buscar(indice: Indice, consulta: string): Resultado {
  const ref = formatoRef(consulta);
  const exacta = ref ? (indice.porRef.get(ref) ?? null) : null;
  if (exacta) return { ...VACIO, exacta, productos: [exacta] };

  const qs = [...new Set(palabras(consulta))];
  if (!qs.length) return VACIO;
  const frase = normalizar(consulta);

  // Referencia incompleta («P03»): las que empiezan así.
  const prefijoRef = qs.length === 1 && /^[a-z]\d{1,2}$/.test(qs[0]) ? qs[0].toUpperCase() : null;

  const puntuados = indice.docs
    .map((d) => {
      let total = 0;
      let encontradas = 0;
      for (const q of qs) {
        const s = puntajePalabra(q, d.campos);
        if (s > 0) encontradas++;
        total += s;
      }
      if (prefijoRef && d.producto.ref.startsWith(prefijoRef)) {
        total += 20;
        encontradas = qs.length;
      }
      if (d.frases.includes(frase)) total += 8;
      // A igual coincidencia, gana el nombre que la búsqueda cubre más completo:
      // «brochas kabuki» pone «Brochas Kabuki» antes que «Brochas Arcoíris Kabuki».
      const nombre = d.campos[0].palabras;
      if (total > 0 && nombre.length) {
        const cubiertas = nombre.filter((w) => qs.some((q) => coincidencia(q, w) > 0)).length;
        total += (3 * cubiertas) / nombre.length;
      }
      return { d, total, encontradas };
    })
    .filter((x) => x.encontradas > 0);

  const maximo = Math.max(0, ...puntuados.map((x) => x.encontradas));
  const parcial = maximo > 0 && maximo < qs.length;
  const productos = puntuados
    .filter((x) => x.encontradas === maximo)
    .sort((a, b) => b.total - a.total || a.d.orden - b.d.orden)
    .map((x) => x.d.producto);

  const secciones = indice.secciones
    .map((s) => {
      let total = 0;
      for (const q of qs) {
        const p = puntajePalabra(q, s.campos);
        if (p === 0) return { s, total: 0 };
        total += p;
      }
      if (s.frases.includes(frase)) total += 8;
      // Una subsección dice más que la categoría entera.
      if (s.seccion.subcategoria) total += 1;
      return { s, total };
    })
    .filter((x) => x.total >= 4)
    .sort((a, b) => b.total - a.total || b.s.seccion.productos - a.s.seccion.productos)
    .slice(0, 4)
    .map((x) => x.s.seccion);

  return { exacta: null, productos, secciones, parcial };
}
