"""PNG con transparencia de Blender (scripts/blender/labial.py) → WebP sobre el color de la sección.

  python scripts/fotogramas.py beso F6D7E0 [--q 70] [--solo secuencia|posters]

Lee assets/render/<nombre>/l/*.png (secuencia) y assets/render/<nombre>/posters/*.png (fotos quietas).
Escribe:
  public/seq/<nombre>/0001.webp…, manifest.json y poster.webp (el primer fotograma, de fondo
  mientras llega el resto);
  public/escenas/<nombre>/<poster>-480.webp y -800.webp.
Avisa si la secuencia pasa de 2,5 MB (PLAN-REDISENO §2).

El suelo es un «shadow catcher»: su alfa trae motas sueltas del ruido. Un umbral del 2 % las borra
sin tocar la sombra de contacto, que es mucho más densa; y la sombra se apaga hacia los bordes.
"""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PRESUPUESTO = 2.5 * 1024 * 1024
UMBRAL = 6  # de 255
BORDE = 0.14  # fracción del lado en que la sombra se apaga


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def componer(png, fondo, medidas=None):
    im = np.asarray(Image.open(png).convert("RGBA"), dtype=np.float32)
    rgb, a = im[..., :3], im[..., 3]
    h, w = a.shape
    # La sombra del suelo es negra; se apaga hacia los bordes para que la foto no dibuje su
    # rectángulo sobre la sección. El labial (con color) no se toca aunque toque el borde.
    sombra = rgb.max(axis=2) < 24
    x = np.minimum(np.arange(w), np.arange(w)[::-1]) / (BORDE * w)
    y = np.minimum(np.arange(h), np.arange(h)[::-1]) / (BORDE * h)
    caida = np.outer(suave(y), suave(x))
    a = np.where(sombra, a * caida, a)
    a = np.where(a < UMBRAL, 0, (a - UMBRAL) * 255 / (255 - UMBRAL)) / 255
    salida = rgb * a[..., None] + np.array(fondo, dtype=np.float32) * (1 - a[..., None])
    out = Image.fromarray(np.clip(salida + 0.5, 0, 255).astype(np.uint8), "RGB")
    if medidas and out.size != medidas:
        out = out.resize(medidas, Image.LANCZOS)
    return out


def suave(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("nombre")
    ap.add_argument("fondo")
    ap.add_argument("--q", type=int, default=82)
    ap.add_argument("--solo", choices=["secuencia", "posters"])
    a = ap.parse_args()
    fondo = hex_rgb(a.fondo)
    origen = RAIZ / "assets" / "render" / a.nombre

    pngs = [] if a.solo == "posters" else sorted((origen / "l").glob("*.png"))
    if pngs:
        salida = RAIZ / "public" / "seq" / a.nombre
        salida.mkdir(parents=True, exist_ok=True)
        for viejo in salida.glob("*.webp"):
            viejo.unlink()

        def uno(t):
            i, png = t
            destino = salida / f"{i + 1:04d}.webp"
            componer(png, fondo).save(destino, "WEBP", quality=a.q, method=6)
            return destino.stat().st_size

        with ThreadPoolExecutor(8) as ex:
            total = sum(ex.map(uno, enumerate(pngs)))
        ancho, alto = Image.open(pngs[0]).size
        componer(pngs[0], fondo).save(salida / "poster.webp", "WEBP", quality=a.q, method=6)
        manifest = {"total": len(pngs), "ancho": ancho, "alto": alto, "fondo": f"#{a.fondo.lstrip('#').upper()}"}
        (salida / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
        aviso = "  ¡SOBRE PRESUPUESTO!" if total > PRESUPUESTO else ""
        print(f"secuencia: {len(pngs)} fotogramas {ancho}×{alto} · {total / 1048576:.2f} MB · q{a.q}{aviso}")

    posters = [] if a.solo == "secuencia" else sorted((origen / "posters").glob("*.png"))
    if posters:
        salida = RAIZ / "public" / "escenas" / a.nombre
        salida.mkdir(parents=True, exist_ok=True)
        for png in posters:
            im = componer(png, fondo)
            for w in (480, 800):
                h = round(im.height * w / im.width)
                destino = salida / f"{png.stem}-{w}.webp"
                im.resize((w, h), Image.LANCZOS).save(destino, "WEBP", quality=78, method=6)
            print(f"póster {png.stem}: {im.width}×{im.height} -> 480/800 px")


if __name__ == "__main__":
    main()
