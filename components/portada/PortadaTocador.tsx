import Link from "next/link";
import type { ComposicionTocador } from "@/lib/portada";
import { formatoCOP } from "@/lib/precios";
import { AccionPortada, BOTON_SEGUNDO } from "./AccionPortada";
import { Tocador, type ComposicionVista } from "./Tocador";
import { InterruptorModo } from "@/components/InterruptorModo";
import { TitularLineas } from "@/components/TitularLineas";

interface Props {
  composiciones: ComposicionTocador[];
  referencias: number;
  minimo: number;
  barrio: string;
}

/** El ancho de la foto en la página: la mitad derecha en escritorio, todo el ancho en el celular. */
function tamanos(ancho: number): string {
  return `(min-width: 1024px) ${Math.round(ancho * 50)}vw, ${Math.round(ancho * 100)}vw`;
}

/**
 * Primer pantallazo (R9.5, PLAN-R9 §6): el titular fino con los botones debajo y, a la derecha
 * (abajo en el celular), el «Tocador». Abajo, tres cifras: referencias, mínimo por mayor y barrio.
 * En el celular el interruptor de precios sigue bajo los botones (PLAN-R8 §C).
 */
export function PortadaTocador({ composiciones, referencias, minimo, barrio }: Props) {
  const vistas: ComposicionVista[] = composiciones.map((c) => ({
    tema: c.tema,
    piezas: c.piezas.map(({ t, estilo }) => ({
      ref: t.ref,
      slug: t.slug,
      nombre: t.nombre,
      detal: t.detal,
      mayor: t.mayor,
      foto: t.foto!.base,
      // El lienzo de la foto mide su ancho (--w) por lo que el producto ocupa de él (--fw).
      sizes: tamanos((Number(estilo["--w"]) * Number.parseFloat(String(estilo["--fw"]))) / 100),
      estilo,
    })),
  }));

  return (
    <section aria-labelledby="titulo-portada" className="portada">
      <div className="portada-texto">
        <h1 id="titulo-portada" className="titular-lineas text-titular-1">
          <TitularLineas partes={["Maquillaje en Pasto,", "al detal y por mayor"]} />
        </h1>
        {/* Medida en rem, no en ch: el ch cambia con la fuente y el párrafo perdía una línea al llegar Figtree (CLS). */}
        <p className="mt-5 max-w-[30rem] text-entrada">
          {referencias} referencias de maquillaje, cuidado facial, brochas y accesorios. Lleva una sola pieza o surte
          tu negocio desde {formatoCOP(minimo)}, y haz tu pedido por WhatsApp.
        </p>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
          <AccionPortada ancho />
          <Link href="/mayoristas" className={`solo-detal ${BOTON_SEGUNDO}`}>
            Surtir mi negocio
          </Link>
        </div>
        {/* En el celular el interruptor de precios no está en la cabecera: va bajo los botones, que cambian con él. */}
        <div className="mt-3 flex items-center gap-3 md:hidden">
          <span aria-hidden className="text-base">
            Precios
          </span>
          <InterruptorModo grupo="modo-compra-contenido" />
        </div>
      </div>

      <Tocador composiciones={vistas} />

      <ul className="portada-datos">
        <li>
          <span className="cifras portada-cifra">{referencias}</span>
          <span>referencias</span>
        </li>
        <li>
          <span className="cifras portada-cifra">{formatoCOP(minimo)}</span>
          <span>pedido por mayor</span>
        </li>
        <li>
          <span className="portada-cifra">{barrio}</span>
          <span>local y bodega en Pasto</span>
        </li>
      </ul>
    </section>
  );
}
