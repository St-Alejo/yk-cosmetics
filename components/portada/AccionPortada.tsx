import Link from "next/link";
import { Rueda } from "@/components/Rueda";

const BOTON =
  "inline-flex min-h-13 items-center justify-center bg-tinta px-7 text-[1.0625rem] font-semibold text-fondo transition-[background-color,transform] duration-200 hover:bg-beso-hondo active:scale-[0.98]";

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
