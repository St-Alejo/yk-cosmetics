import Link from "next/link";
import { Rueda } from "@/components/Rueda";

const FORMA =
  "inline-flex min-h-13 items-center justify-center px-7 text-[1.0625rem] font-semibold transition-[background-color,transform] duration-200 active:scale-[0.98]";
const BOTON = `${FORMA} bg-beso text-white hover:bg-beso-hondo`;
/** El segundo botón de la portada: el mismo tamaño, en el tono de los campos (R9.5). */
export const BOTON_SEGUNDO = `${FORMA} bg-fondo-hondo text-tinta hover:bg-rosa`;

/**
 * La acción del primer pantallazo cambia con el modo (PLAN §3.1): quien compra para sí va
 * al catálogo; quien compra para vender, a armar su pedido. El CSS de html[data-modo]
 * muestra solo una.
 */
export function AccionPortada({ ancho = false }: { ancho?: boolean }) {
  const w = ancho ? "w-full sm:w-auto" : "";
  return (
    <>
      <Link href="#zonas" className={`solo-detal ${BOTON} ${w}`}>
        <Rueda>Ver el catálogo</Rueda>
      </Link>
      <Link href="/mayoristas/pedido-rapido" className={`solo-mayor ${BOTON} ${w}`}>
        <Rueda>Armar mi pedido mayorista</Rueda>
      </Link>
    </>
  );
}
