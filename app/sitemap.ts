import type { MetadataRoute } from "next";
import { categorias, productos } from "@/lib/catalogo";
import { rutaSeccion } from "@/lib/indice";
import { urlAbsoluta } from "@/lib/sitio";
import { srcFoto } from "@/lib/tarjeta";

/** Fecha del catálogo publicado (el sitio se genera entero en el build, sin datos por petición). */
const ACTUALIZADO = "2026-12-16";

/** Las ~700 URLs del sitio (PLAN §6), con la foto principal de cada ficha. Bolsa y buscador no van. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pagina = (ruta: string, prioridad: number, extra: Partial<MetadataRoute.Sitemap[number]> = {}) => ({
    url: urlAbsoluta(ruta),
    lastModified: ACTUALIZADO,
    priority: prioridad,
    ...extra,
  });
  const secciones = new Set<string>();
  for (const c of categorias) {
    secciones.add(rutaSeccion(c.slug));
    for (const s of c.subcategorias) secciones.add(rutaSeccion(c.slug, s.slug));
  }
  return [
    pagina("/", 1),
    pagina("/mayoristas", 0.9),
    pagina("/mayoristas/pedido-rapido", 0.7),
    pagina("/kits", 0.8),
    pagina("/ofertas", 0.8),
    pagina("/tienda-pasto", 0.7),
    pagina("/envios-y-pagos", 0.6),
    pagina("/contacto", 0.5),
    ...[...secciones].map((r) => pagina(r, 0.8)),
    ...productos.map((p) => {
      const foto = p.fotos.find((f) => f.base)?.base;
      return pagina(`/producto/${p.slug}`, 0.6, foto ? { images: [urlAbsoluta(srcFoto(foto, 800))] } : {});
    }),
  ];
}
