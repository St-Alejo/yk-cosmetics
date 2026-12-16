/**
 * Dirección pública del sitio y si se deja indexar. La propuesta se publica con `noindex`
 * (decisión 8 del PLAN); cuando la dueña apruebe basta con YK_INDEXAR=1 en el despliegue.
 */

type Entorno = Record<string, string | undefined>;

/** Quita espacios, saltos y la marca BOM que a veces trae una variable pegada desde la consola. */
function limpiar(valor: string | undefined): string {
  return (valor ?? "").replace(/[﻿\s]+/g, "");
}

/**
 * Origen del sitio: NEXT_PUBLIC_SITE_URL si es una URL válida; en Vercel, el dominio de
 * producción del proyecto; en local, localhost.
 */
export function origenDelSitio(entorno: Entorno): string {
  const vercel = limpiar(entorno.VERCEL_PROJECT_PRODUCTION_URL);
  for (const candidato of [limpiar(entorno.NEXT_PUBLIC_SITE_URL), vercel && `https://${vercel}`]) {
    if (!candidato) continue;
    try {
      return new URL(candidato).origin;
    } catch {
      // URL mal escrita: se prueba la siguiente
    }
  }
  return "http://localhost:3000";
}

export const SITIO = origenDelSitio(process.env);

export const INDEXAR = limpiar(process.env.YK_INDEXAR) === "1";

/** URL absoluta de una ruta del sitio, como la piden el sitemap y los datos estructurados. */
export function urlAbsoluta(ruta: string): string {
  return new URL(ruta, `${SITIO}/`).toString();
}
