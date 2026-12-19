import type { Tarjeta } from "@/lib/tarjeta";
import { Imagen } from "./Imagen";

interface Props {
  foto: Tarjeta["foto"];
  alt: string;
  /** Ancho que ocupa en pantalla, para que el navegador elija 400 o 800 px. */
  sizes: string;
  prioridad?: boolean;
  className?: string;
}

/** Dónde va la foto dentro de su baldosa según el nivel (lo comparte la segunda foto). */
export function encuadreFoto(nivel: 1 | 2): string {
  return nivel === 1 ? "inset-0 h-full w-full object-contain" : "inset-0 h-full w-full object-cover";
}

/**
 * Foto tratada sobre su baldosa (el contenedor pone la escena y la proporción 4:5).
 * Nivel 1: el producto en la vitrina (R9): recortado, apoyado en el suelo y con su sombra.
 * Nivel 2: la foto real con su propio fondo, a sangre (R7). Ya viene cortada a 4:5 y centrada
 * en el producto (scripts/tratar_fotos.py), así que llena la baldosa sin perderlo; antes iba
 * con un marco de color alrededor, que la hacía ver como una foto pegada.
 */
export function FotoProducto({ foto, alt, sizes, prioridad = false, className = "" }: Props) {
  if (!foto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- SVG propio
      <img src="/marca/yk-beso.svg" alt="" aria-hidden className="absolute inset-[30%] h-[40%] w-[40%] object-contain opacity-40" />
    );
  }
  const encuadre = encuadreFoto(foto.nivel);
  return (
    <Imagen
      base={foto.base}
      sizes={sizes}
      width={800}
      height={1000}
      alt={alt}
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : undefined}
      decoding="async"
      className={`absolute ${encuadre} ${className}`}
    />
  );
}
