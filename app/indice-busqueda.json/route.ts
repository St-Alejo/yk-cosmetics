import { categorias, productos } from "@/lib/catalogo";
import { construirDatosIndice } from "@/lib/indice";

// Se genera en el build (no lee nada de la petición): un JSON estático para el buscador.
export function GET() {
  return Response.json(construirDatosIndice(productos, categorias));
}
