import type { Metadata } from "next";
import { Suspense } from "react";
import { EncabezadoBusqueda, ResultadosBusqueda } from "@/components/ResultadosBusqueda";

export const metadata: Metadata = {
  title: "Buscar en el catálogo",
  description: "Busca maquillaje y cuidado facial por nombre, marca o referencia en el catálogo de YK Cosmetics, Pasto.",
  alternates: { canonical: "/buscar" },
};

export default function PaginaBuscar() {
  return (
    <div className="marco pt-8 sm:pt-12">
      <Suspense fallback={<EncabezadoBusqueda />}>
        <ResultadosBusqueda />
      </Suspense>
    </div>
  );
}
