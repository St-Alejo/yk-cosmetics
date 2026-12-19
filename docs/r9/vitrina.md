# R9.1 · La vitrina

Todas las baldosas de producto pasan a una sola escena: el producto apoyado en el mismo suelo, a
la misma escala relativa, con una sombra de contacto corta, sobre el tono porcelana `--color-escena`
(#F5ECEA). Antes cada foto flotaba centrada sobre uno de tres rosas que se alternaban por
referencia; ahora la rejilla se lee como una vitrina y no como un mosaico.

## Qué hace `scripts/vitrina.py`

1. Recorta el producto por su contorno (alfa > 24), de la foto de estudio aprobada o del recorte
   de la foto real (la misma limpieza de `scripts/tratar_fotos.py`).
2. Lo escala para que entre en una caja del 64 % × 66 % del lienzo de 800 × 1000; los objetos
   anchos (labiales en fila, paletas) abren la caja hasta el 80 % de ancho. Nunca amplía más de
   2,3 veces.
3. Lo apoya en el suelo, al 84 % del alto, centrado.
4. Le pone debajo una sombra de dos capas en el tono de la tinta: una penumbra suave y un
   contacto más oscuro y corto.
5. Guarda el lienzo transparente en 800 y 400 px, en WebP (calidad 84) y en AVIF. El sitio pone el
   tono de la escena detrás (`bg-escena`), así la misma foto sirve sobre cualquier fondo.

Nunca se altera el producto: ni color, ni forma, ni texto del empaque. Las fotos reales a sangre
(nivel 2, seis productos) no se tocan; solo se les suma el AVIF.

## Rehacerlo

```bash
python scripts/vitrina.py              # todas: 450 de estudio y 651 recortes reales, más el AVIF de las de nivel 2
python scripts/vitrina.py --solo s001,p034-1   # solo esas referencias o fotos
python scripts/vitrina.py --sin-fotos --hojas  # solo las hojas de contacto
```

Tarda unos 27 minutos en 22 núcleos (el WebP con `method=6` y la búsqueda de la calidad AVIF son
lentos). `scripts/fotos_estudio.py` y `scripts/tratar_fotos.py` ya usan la vitrina al guardar, así
que una foto nueva sale igual que las demás.

Si un producto queda mal encajado, se le da su propia caja en `data/vitrina.json`:

```json
{ "l010-1": { "caja": [0.8, 0.5] } }
```

En R9.1 no hizo falta ninguna excepción.

## Hojas de contacto

`docs/r9/vitrina/<categoría>-<n>.jpg`: la foto principal de cada producto de nivel 1 sobre la
escena, 80 por hoja, con la referencia y si es de estudio (tinta) o real (rojo). 647 baldosas en
13 hojas. `docs/r9/vitrina-antes-despues.jpg` pone 16 productos con el rosa de antes arriba y la
vitrina abajo.

## Peso

Foto principal de cada producto, promedio por producto. «Hoy» es el WebP de antes de R9; el
navegador que entiende AVIF (casi todos) descarga la columna AVIF, y el resto el WebP de R9.

| Categoría | Productos | 400 px: hoy → WebP R9 | AVIF R9 | 800 px: hoy → WebP R9 | AVIF R9 |
|---|---|---|---|---|---|
| accesorios | 116 | 24.8 → 19.5 KB (−21 %) | 12.8 KB (−48 %) | 67.4 → 51.0 KB (−24 %) | 33.5 KB (−50 %) |
| brochas | 44 | 32.0 → 24.6 KB (−23 %) | 15.8 KB (−51 %) | 88.0 → 65.2 KB (−26 %) | 41.9 KB (−52 %) |
| cuidado-facial | 166 | 22.4 → 18.4 KB (−18 %) | 12.2 KB (−45 %) | 57.8 → 46.6 KB (−19 %) | 31.5 KB (−45 %) |
| labios | 84 | 26.4 → 21.1 KB (−20 %) | 13.1 KB (−50 %) | 70.4 → 54.8 KB (−22 %) | 34.2 KB (−51 %) |
| ninas | 12 | 25.8 → 21.0 KB (−19 %) | 15.4 KB (−40 %) | 74.3 → 58.6 KB (−21 %) | 44.7 KB (−40 %) |
| ojos | 97 | 22.8 → 18.2 KB (−20 %) | 11.7 KB (−49 %) | 61.4 → 47.7 KB (−22 %) | 31.2 KB (−49 %) |
| rostro | 74 | 24.1 → 19.3 KB (−20 %) | 12.1 KB (−50 %) | 64.4 → 50.1 KB (−22 %) | 31.9 KB (−50 %) |
| sombras | 60 | 28.7 → 21.7 KB (−24 %) | 14.9 KB (−48 %) | 88.3 → 63.5 KB (−28 %) | 44.6 KB (−49 %) |
| **Todas** | 653 | 24.9 → 19.8 KB (−20 %) | 12.9 KB (−48 %) | 67.6 → 52.0 KB (−23 %) | 34.4 KB (−49 %) |

El WebP baja porque el producto ocupa menos lienzo y el resto es transparente. En disco,
`public/productos` pasa de 121,0 MB a 101,6 MB de WebP, más 73,4 MB de AVIF.

## AVIF

El plan pedía adoptarlo si ahorraba un 25 % o más con la misma calidad. Medido sobre 69 fotos (una
de cada 16), buscando para cada una la calidad AVIF más baja que iguala la fidelidad (PSNR sobre la
escena) de su WebP: **26 % menos**, calidad AVIF mediana 70. Se adopta. Ya horneadas todas, los
2202 archivos de la vitrina pesan 75,5 MB en WebP y 52,2 MB en AVIF (−31 %); las 280 fotos de
nivel 2, 26,0 MB y 21,3 MB (−18 %).

- Cada foto lleva su gemelo `.avif` junto al `.webp`, con la calidad que iguala la fidelidad de
  ese WebP (búsqueda binaria por foto, en `calidad_avif`).
- `components/Imagen.tsx` sirve un `<picture>` con la fuente AVIF primero y el `<img>` WebP de
  respaldo. El `<picture>` va con `display: contents`, así el `<img>` se sigue acomodando contra
  su baldosa como antes.
- La segunda foto de la baldosa sigue llegando sin `src` hasta el primer paso del ratón
  (`SegundaFoto` pone el `srcset` de las dos fuentes).
- Las imágenes para redes (Open Graph) y el mapa del sitio siguen en WebP.
