/**
 * Medidas de la cosmetiquera renderizada (scripts/blender/cosmetiquera.py), en fracciones del
 * cuadro (0 a 1, desde arriba a la izquierda). El render deja `assets/render/cosmetiquera/boca.json`
 * con las esquinas de la boca en el último fotograma; si cambia la cámara, se copian aquí.
 */
export const BOCA = {
  frente_izq: [0.241, 0.564],
  frente_der: [0.7543, 0.5616],
  fondo_izq: [0.2677, 0.4613],
  fondo_der: [0.7224, 0.4594],
} as const;

/**
 * Dónde queda cada recorte ya subido: centro (x), borde de abajo de la foto (y), ancho de la foto
 * (w, del ancho del cuadro) y giro en grados. La base del producto queda un poco por debajo del
 * borde de adelante, así se ve que sale de adentro.
 */
export const LUGARES = [
  { x: 0.37, y: 0.645, w: 0.28, giro: -9 },
  { x: 0.5, y: 0.625, w: 0.28, giro: 2 },
  { x: 0.63, y: 0.645, w: 0.28, giro: 9 },
] as const;
