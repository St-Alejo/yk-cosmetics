import type { CSSProperties } from "react";
import Link from "next/link";
import { agrupar } from "@/lib/grupo";
import { rutaProducto, type Tarjeta } from "@/lib/tarjeta";
import { Imagen } from "./Imagen";

interface Props {
  tarjetas: Tarjeta[];
  /** Ancho de la caja en la página, para elegir el tamaño de las fotos. */
  sizes: string;
  /** Cada pieza abre su ficha. Sin enlaces cuando la caja entera ya es un enlace. */
  enlaces?: boolean;
  className?: string;
}

/**
 * Foto de grupo (R9.5, PLAN-R9 §3): los productos de un kit sobre un mismo suelo, en el tono de
 * la vitrina, en lugar de piezas sueltas en una baldosa vacía. La caja la pone quien la usa (su
 * alto o su proporción); el escenario se acomoda adentro (lib/grupo.ts, globals.css .grupo).
 */
export function FotoGrupo({ tarjetas, sizes, enlaces = true, className = "" }: Props) {
  const piezas = agrupar(tarjetas, (t) => (t.foto?.nivel === 1 ? t.foto.base : null));
  return (
    <div className={`grupo bg-escena ${className}`}>
      {piezas.map(({ item: t, estilo }) => {
        const foto = (
          <Imagen
            base={t.foto!.base}
            sizes={sizes}
            width={800}
            height={1000}
            alt={enlaces ? t.nombre : ""}
            loading="lazy"
            draggable={false}
          />
        );
        const estiloPieza = estilo as CSSProperties;
        return enlaces ? (
          <Link key={t.ref} href={rutaProducto(t.slug)} className="grupo-pieza" style={estiloPieza}>
            {foto}
          </Link>
        ) : (
          <span key={t.ref} className="grupo-pieza" style={estiloPieza}>
            {foto}
          </span>
        );
      })}
    </div>
  );
}
