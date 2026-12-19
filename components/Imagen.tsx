import type { ComponentProps } from "react";
import { srcFoto, srcSetFoto } from "@/lib/tarjeta";

/** Los atributos del `<img>` (con `ref`, que en React 19 es una prop más) salvo las fuentes. */
type Props = Omit<ComponentProps<"img">, "src" | "srcSet" | "alt"> & {
  /** Siempre explícito: el nombre del producto, o vacío si la foto acompaña un texto que ya lo dice. */
  alt: string;
  /** Ruta de la foto sin tamaño ni formato: `/productos/s001-estudio`. */
  base: string;
  /** Tamaño del `src` de respaldo, para el navegador que no entiende `srcset`. */
  ancho?: 400 | 800;
  /** Atributos de la fuente AVIF: `data-srcset` en vez de `srcSet` si la foto se pide después. */
  diferida?: boolean;
};

/**
 * Foto de producto en AVIF con respaldo WebP (R9.1, scripts/vitrina.py): un `<picture>` con la
 * fuente AVIF y el `<img>` de siempre. El `<picture>` va con `display: contents`, así no hace
 * caja propia y el `<img>` se sigue acomodando y posicionando como antes contra su baldosa.
 *
 * Con `diferida`, ni la fuente ni el `<img>` llevan `srcset`: los pone SegundaFoto cuando hace
 * falta (la segunda foto de la baldosa).
 */
export function Imagen({ base, alt, ancho = 400, diferida = false, sizes, ...img }: Props) {
  const avif = srcSetFoto(base, "avif");
  return (
    <picture className="contents">
      {diferida ? (
        <source type="image/avif" data-srcset={avif} sizes={sizes} />
      ) : (
        <source type="image/avif" srcSet={avif} sizes={sizes} />
      )}
      {diferida ? (
        // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
        <img data-src={srcFoto(base, ancho)} data-srcset={srcSetFoto(base)} sizes={sizes} alt={alt} {...img} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
        <img src={srcFoto(base, ancho)} srcSet={srcSetFoto(base)} sizes={sizes} alt={alt} {...img} />
      )}
    </picture>
  );
}
