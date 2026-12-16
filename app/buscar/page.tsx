import type { Metadata } from "next";
import { Suspense } from "react";
import { EncabezadoBusqueda, ResultadosBusqueda } from "@/components/ResultadosBusqueda";
import { Pagina } from "@/components/Pagina";

export const metadata: Metadata = {
  title: "Buscar en el catálogo",
  description: "Busca maquillaje y cuidado facial por nombre, marca o referencia en el catálogo de YK Cosmetics, Pasto.",
  alternates: { canonical: "/buscar" },
};

export default function PaginaBuscar() {
  return (
    <Pagina>
      {/* El HTML estático no sabe qué se busca: pinta el encabezado y los resultados llegan
          después. Con una pantalla de alto como mínimo, el pie empieza fuera de la vista y no
          salta al cambiar el contenido (CLS 0,67 → 0 en el celular). */}
      <div className="marco min-h-svh pt-8 sm:pt-12">
        <Suspense fallback={<EncabezadoBusqueda />}>
          <ResultadosBusqueda />
        </Suspense>
      </div>
    </Pagina>
  );
}
