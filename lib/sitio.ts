/**
 * Dirección pública del sitio y si se deja indexar. La propuesta se publica con `noindex`
 * (decisión 8 del PLAN); cuando la dueña apruebe basta con YK_INDEXAR=1 en el despliegue.
 */
export const SITIO = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const INDEXAR = process.env.YK_INDEXAR === "1";

/** URL absoluta de una ruta del sitio, como la piden el sitemap y los datos estructurados. */
export function urlAbsoluta(ruta: string): string {
  return new URL(ruta, `${SITIO}/`).toString();
}
