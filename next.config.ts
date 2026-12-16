import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Las fotos se pregeneran en 400 y 800 px (scripts/tratar_fotos.py): no se usa el
  // optimizador de imágenes de Vercel ni su cuota.
  images: { unoptimized: true },
  // Propuesta simulada (decisión 8): además de la etiqueta robots, cabecera noindex.
  // Se quita con YK_INDEXAR=1 cuando la dueña apruebe (lib/sitio.ts).
  async headers() {
    if (process.env.YK_INDEXAR?.trim() === "1") return [];
    return [{ source: "/:ruta*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  turbopack: {
    // Hay un package-lock.json suelto en la carpeta del usuario: la raíz es este proyecto.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
