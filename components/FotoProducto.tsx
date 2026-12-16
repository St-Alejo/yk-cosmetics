import { srcFoto, srcSetFoto, type Tarjeta } from "@/lib/tarjeta";

interface Props {
  foto: Tarjeta["foto"];
  alt: string;
  /** Ancho que ocupa en pantalla, para que el navegador elija 400 o 800 px. */
  sizes: string;
  prioridad?: boolean;
  /** Baldosa grande (galería de la ficha): el marco de la foto real va a la mitad, ~25 px como en la rejilla. */
  marcoFino?: boolean;
  className?: string;
}

/**
 * Foto tratada sobre su baldosa (el contenedor pone el color y la proporción 4:5).
 * Nivel 1: el producto recortado, flotando sobre el color.
 * Nivel 2: la foto real encuadrada, con un marco de baldosa alrededor (PLAN §5).
 */
export function FotoProducto({ foto, alt, sizes, prioridad = false, marcoFino = false, className = "" }: Props) {
  if (!foto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- SVG propio
      <img src="/marca/yk-beso.svg" alt="" aria-hidden className="absolute inset-[30%] h-[40%] w-[40%] object-contain opacity-40" />
    );
  }
  const encuadre =
    foto.nivel === 1
      ? "inset-0 h-full w-full object-contain"
      : marcoFino
        ? "inset-[3.5%] h-[93%] w-[93%] object-cover"
        : "inset-[7%] h-[86%] w-[86%] object-cover";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px (scripts/tratar_fotos.py)
    <img
      src={srcFoto(foto.base, 400)}
      srcSet={srcSetFoto(foto.base)}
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
