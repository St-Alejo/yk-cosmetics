import type { Metadata } from "next";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { FilaProductos } from "@/components/FilaProductos";
import { EscenaBeso } from "@/components/portada/EscenaBeso";
import { FranjaMayorista } from "@/components/portada/FranjaMayorista";
import { KitsPresupuesto } from "@/components/portada/KitsPresupuesto";
import { MarcasPortada } from "@/components/portada/MarcasPortada";
import { OfertasPortada } from "@/components/portada/OfertasPortada";
import { PortadaTocador } from "@/components/portada/PortadaTocador";
import { VisitanosPortada } from "@/components/portada/VisitanosPortada";
import { ZonasPortada } from "@/components/portada/ZonasPortada";
import {
  REFS_ELEGIDOS,
  REFS_TIRA,
  REF_FRANJA,
  kitsPresupuesto,
  surtidoEscena,
  marcasPrincipales,
  composicionesTocador,
  ofertas,
  tarjetas,
  zonas,
} from "@/lib/portada";
import { productos, rangoDetal } from "@/lib/catalogo";
import { DIRECCION } from "@/lib/contacto";
import { esquemaTienda } from "@/lib/esquema";
import { MINIMO_PRIMERA_COMPRA, formatoCOP } from "@/lib/precios";
import { Pagina } from "@/components/Pagina";

export const metadata: Metadata = {
  title: { absolute: "YK Cosmetics · Maquillaje en Pasto, al detal y por mayor" },
  description: `Maquillaje, cuidado facial, brochas y accesorios en Pasto, Nariño: ${productos.length} referencias al detal y por mayor desde ${formatoCOP(MINIMO_PRIMERA_COMPRA)} surtidos. Pide por WhatsApp con envíos a toda Colombia.`,
  alternates: { canonical: "/" },
};

/* Portada (PLAN §3.1): de arriba abajo, qué es y qué hacer con el «Tocador» (R9.5), la escena «El beso» (PLAN-REDISENO §5.1), las zonas, los elegidos, los kits
   por presupuesto, la compra por mayor, las ofertas, las marcas y dónde queda la tienda. */
export default function Inicio() {
  const vistas = zonas().map((z) => ({
    slug: z.slug,
    nombre: z.nombre,
    productos: z.productos,
    secciones: z.secciones,
    desde: z.desde,
    foto: z.t.foto ? { base: z.t.foto.base } : null,
    pieza: z.t.nombre,
  }));
  return (
    <Pagina>
      <DatosEstructurados datos={esquemaTienda(rangoDetal())} />
      <PortadaTocador
        composiciones={composicionesTocador()}
        referencias={productos.length}
        minimo={MINIMO_PRIMERA_COMPRA}
        barrio={DIRECCION.barrio}
      />
      <EscenaBeso referencias={productos.length} minimo={formatoCOP(MINIMO_PRIMERA_COMPRA)} />
      <ZonasPortada zonas={vistas} />
      <FilaProductos titulo="Elegidos de cada zona" items={tarjetas(REFS_ELEGIDOS)} />
      <KitsPresupuesto kits={kitsPresupuesto()} />
      <FranjaMayorista foto={tarjetas([REF_FRANJA])[0]} surtido={surtidoEscena()} />
      <OfertasPortada ofertas={ofertas()} />
      <MarcasPortada marcas={marcasPrincipales(5)} />
      <VisitanosPortada fotos={tarjetas(REFS_TIRA)} />
    </Pagina>
  );
}
