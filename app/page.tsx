import { FilaProductos } from "@/components/FilaProductos";
import { ArcoPortada } from "@/components/portada/ArcoPortada";
import { FranjaMayorista } from "@/components/portada/FranjaMayorista";
import { KitsPresupuesto } from "@/components/portada/KitsPresupuesto";
import { MarcasPortada } from "@/components/portada/MarcasPortada";
import { OfertasPortada } from "@/components/portada/OfertasPortada";
import { VisitanosPortada } from "@/components/portada/VisitanosPortada";
import { ZonasPortada } from "@/components/portada/ZonasPortada";
import {
  REFS_ARCO,
  REFS_ELEGIDOS,
  REFS_TIRA,
  REF_FRANJA,
  kitsPresupuesto,
  marcasPrincipales,
  ofertas,
  tarjetas,
  zonas,
} from "@/lib/portada";

/* Portada (PLAN §3.1): de arriba abajo, qué es y qué hacer, las zonas, los elegidos, los kits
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
    <>
      <ArcoPortada items={tarjetas(REFS_ARCO)} inicial={Math.floor(REFS_ARCO.length / 2)} />
      <ZonasPortada zonas={vistas} />
      <FilaProductos titulo="Elegidos de cada zona" items={tarjetas(REFS_ELEGIDOS)} />
      <KitsPresupuesto kits={kitsPresupuesto()} />
      <FranjaMayorista foto={tarjetas([REF_FRANJA])[0]} />
      <OfertasPortada ofertas={ofertas()} />
      <MarcasPortada marcas={marcasPrincipales(5)} />
      <VisitanosPortada fotos={tarjetas(REFS_TIRA)} />
    </>
  );
}
