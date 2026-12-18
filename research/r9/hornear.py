"""Prueba de la vitrina de R9: normaliza el recorte y le hornea la sombra de contacto.
Uso: python hornear.py <carpeta productos> <salida> REF... ; saca <ref>-baldosa.webp (800x1000)
y <ref>-suelto.webp (recorte justo con su sombra, para la portada)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

src, out, refs = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
TINTA = (28, 16, 20)


def huella(alfa: Image.Image, alto: int, desenfoque: float, fuerza: float, margen: int) -> Image.Image:
    """La franja de abajo del producto (lo que toca el suelo), aplastada y desenfocada."""
    w, h = alfa.size
    banda = alfa.crop((0, int(h * 0.9), w, h)).resize((w, max(2, alto)))
    capa = Image.new("L", (w + 2 * margen, alto + 2 * margen), 0)
    capa.paste(banda, (margen, margen))
    return capa.filter(ImageFilter.GaussianBlur(desenfoque)).point(lambda v: int(v * fuerza))


for ref in refs:
    im = Image.open(src / f"{ref}-estudio-800.webp").convert("RGBA")
    caja = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    prod = im.crop(caja)
    W, H = 800, 1000
    k = min(W * 0.64 / prod.width, H * 0.66 / prod.height)
    prod = prod.resize((max(1, int(prod.width * k)), max(1, int(prod.height * k))), Image.LANCZOS)
    a = prod.getchannel("A")
    m = 60
    ancha = huella(a, 16, 12, 0.30, m)   # penumbra
    nucleo = huella(a, 5, 2.5, 0.42, m)  # sombra de contacto
    s = Image.fromarray(np.clip(np.asarray(ancha, "int32") + np.asarray(nucleo.resize(ancha.size), "int32"), 0, 255).astype("uint8"))
    lienzo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    x, suelo = (W - prod.width) // 2, int(H * 0.84)
    capa = Image.new("RGBA", s.size, TINTA + (0,))
    capa.putalpha(s)
    lienzo.alpha_composite(capa, (x - m, suelo - m - 9))
    lienzo.alpha_composite(prod, (x, suelo - prod.height))
    lienzo.save(out / f"{ref}-baldosa.webp", quality=86, method=6)
    lienzo.crop(lienzo.getchannel("A").getbbox()).save(out / f"{ref}-suelto.webp", quality=88, method=6)
    print(ref, prod.size, (out / f"{ref}-baldosa.webp").stat().st_size // 1024, "KB")
