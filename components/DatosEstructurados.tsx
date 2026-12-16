import { serializar } from "@/lib/esquema";

/** Un bloque JSON-LD (guía de Next 16: se pinta como <script> dentro de la página). */
export function DatosEstructurados({ datos }: { datos: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializar(datos) }} />;
}
