"use client";

import Link from "next/link";
import { useEffect, useState, ViewTransition, type ReactNode } from "react";

interface Props {
  href: string;
  /** Nombre compartido con la primera foto de la ficha (lib/tarjeta.ts, nombreFoto). */
  nombre: string;
  foto: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Enlace de una baldosa a su ficha. Solo la baldosa que se toca recibe el nombre de la
 * transición, así la foto que se transforma en la de la ficha es esa y ninguna otra: dos
 * listas con productos en común (categoría y subcategoría) no se emparejan entre sí.
 *
 * Cuando su página se oculta (Next guarda la anterior en <Activity>) o se desmonta, la
 * baldosa olvida que fue elegida: al volver no hay un vuelo de regreso hacia una baldosa
 * que puede estar fuera de la pantalla.
 */
export function EnlaceBaldosa({ href, nombre, foto, children, className }: Props) {
  const [elegida, setElegida] = useState(false);
  useEffect(() => () => setElegida(false), []);
  return (
    <Link href={href} className={className} onClick={() => setElegida(true)}>
      <ViewTransition name={elegida ? nombre : undefined} share="morph" default="none">
        {foto}
      </ViewTransition>
      {children}
    </Link>
  );
}
