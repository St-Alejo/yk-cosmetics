import type { MetadataRoute } from "next";
import { urlAbsoluta } from "@/lib/sitio";

/**
 * Se deja rastrear todo menos la bolsa y el buscador. Mientras la propuesta no esté aprobada,
 * el `noindex` va en la etiqueta y en la cabecera (lib/sitio.ts): para que los buscadores lo
 * lean, robots.txt no bloquea las páginas.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/pedido", "/buscar"] },
    sitemap: urlAbsoluta("/sitemap.xml"),
  };
}
