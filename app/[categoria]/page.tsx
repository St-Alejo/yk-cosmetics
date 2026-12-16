import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoriaPorSlug, categorias, productosDe } from "@/lib/catalogo";
import { aTarjeta } from "@/lib/tarjeta";
import { INTRO_CATEGORIA } from "@/lib/textos";
import { VistaSeccion } from "@/components/VistaSeccion";
import { Pagina } from "@/components/Pagina";

export function generateStaticParams() {
  return categorias.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const c = categoriaPorSlug(categoria);
  if (!c) return {};
  return {
    title: `${c.nombre} por mayor y al detal`,
    description: `${c.productos} referencias de ${c.nombre.toLowerCase()} en YK Cosmetics, Pasto. ${INTRO_CATEGORIA[c.slug] ?? ""}`.trim(),
    alternates: { canonical: `/${c.slug}` },
  };
}

export default async function PaginaCategoria({ params }: PageProps<"/[categoria]">) {
  const { categoria } = await params;
  const c = categoriaPorSlug(categoria);
  if (!c) notFound();
  return (
    <Pagina>
      <VistaSeccion categoria={c} subcategoria={null} items={productosDe(c.slug).map(aTarjeta)} />
    </Pagina>
  );
}
