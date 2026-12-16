import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoriaPorSlug, categorias, productosDe } from "@/lib/catalogo";
import { aTarjeta } from "@/lib/tarjeta";
import { VistaSeccion } from "@/components/VistaSeccion";
import { Pagina } from "@/components/Pagina";

export function generateStaticParams() {
  return categorias.flatMap((c) =>
    c.subcategorias.filter((s) => s.slug !== c.slug).map((s) => ({ categoria: c.slug, subcategoria: s.slug })),
  );
}

async function buscarSeccion(params: PageProps<"/[categoria]/[subcategoria]">["params"]) {
  const { categoria, subcategoria } = await params;
  const c = categoriaPorSlug(categoria);
  const s = c?.subcategorias.find((x) => x.slug === subcategoria && x.slug !== c.slug);
  return c && s ? { c, s } : null;
}

export async function generateMetadata({ params }: PageProps<"/[categoria]/[subcategoria]">): Promise<Metadata> {
  const r = await buscarSeccion(params);
  if (!r) return {};
  return {
    title: `${r.s.nombre} por mayor y al detal`,
    description: `${r.s.productos} referencias de ${r.s.nombre.toLowerCase()} (${r.c.nombre.toLowerCase()}) en YK Cosmetics, Pasto. Compra por unidad o surte tu negocio por mayor.`,
    alternates: { canonical: `/${r.c.slug}/${r.s.slug}` },
  };
}

export default async function PaginaSubcategoria({ params }: PageProps<"/[categoria]/[subcategoria]">) {
  const r = await buscarSeccion(params);
  if (!r) notFound();
  return (
    <Pagina>
      <VistaSeccion categoria={r.c} subcategoria={r.s} items={productosDe(r.c.slug, r.s.slug).map(aTarjeta)} />
    </Pagina>
  );
}
