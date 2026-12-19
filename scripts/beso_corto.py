"""El beso en el celular (R10.1): los fotogramas de Cycles del labial → un MP4 corto que avanza solo.

  python scripts/beso_corto.py [--crf 20] [--fps 18]

Lee assets/render/beso/l/*.png (1600 × 900, con transparencia), los compone sobre el rosa de la
sección con la misma función que la secuencia de escritorio (scripts/fotogramas.py) y recorta un
cuadro de 13:12 alrededor del labial (en el 62 % del ancho), sin el rosa que sobra arriba.
Escribe:
  public/escenas/beso/corto.mp4: 72 fotogramas, el último sostenido y fundidos con el rosa al entrar
    y al salir, para que el bucle no corte en seco;
  public/escenas/beso/corto-poster.webp: la bala afuera (fotograma 50), para la vista quieta.

En la página, el beso del logo se estampa encima al terminar el acercamiento (lo pinta el CSS, no el
video), y las frases cambian según el tiempo del video.
"""
import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fotogramas import componer, hex_rgb  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
FONDO = "F6D7E0"
FOCO_X = 0.62
ASPECTO = 13 / 12  # ancho / alto del cuadro en el celular
# Franja vertical del fotograma que entra (fracciones del alto): el labial ocupa del 20 al 80 % y su
# sombra llega al 86 %; arriba sobra rosa. Con esta franja el labial llena tres cuartos del cuadro.
FRANJA = (0.145, 0.945)
SALIDA = (780, 720)  # 390 × 360 px a escala 2
SOSTENER = 1.8  # segundos del último fotograma (el sello se estampa ahí)
FUNDIDO_ENTRA, FUNDIDO_SALE = 0.3, 0.4
POSTER = 50


def recorte(ancho, alto):
    y0, y1 = round(FRANJA[0] * alto), round(FRANJA[1] * alto)
    w = round((y1 - y0) * ASPECTO)
    x0 = min(max(0, round(FOCO_X * ancho - w / 2)), ancho - w)
    return (x0, y0, x0 + w, y1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--crf", type=int, default=20)
    ap.add_argument("--fps", type=int, default=18)
    a = ap.parse_args()
    pngs = sorted((RAIZ / "assets" / "render" / "beso" / "l").glob("*.png"))
    if not pngs:
        sys.exit("faltan los PNG de assets/render/beso/l (scripts/blender/labial.py)")
    fondo = hex_rgb(FONDO)
    destino = RAIZ / "public" / "escenas" / "beso"
    tmp = Path(tempfile.mkdtemp(prefix="beso-corto-"))
    try:
        caja = None
        for i, png in enumerate(pngs):
            im = componer(png, fondo)
            caja = caja or recorte(*im.size)
            im = im.crop(caja).resize(SALIDA, resample=3)
            im.save(tmp / f"{i + 1:04d}.png")
            if i + 1 == POSTER:
                im.save(destino / "corto-poster.webp", "WEBP", quality=82, method=6)
        dur = len(pngs) / a.fps + SOSTENER
        filtro = (
            f"tpad=stop_mode=clone:stop_duration={SOSTENER},"
            f"fade=t=in:st=0:d={FUNDIDO_ENTRA}:color=0x{FONDO},"
            f"fade=t=out:st={dur - FUNDIDO_SALE:.3f}:d={FUNDIDO_SALE}:color=0x{FONDO},"
            # Matriz BT.709 y marcada como tal: sin eso el rosa del video sale 2 o 3 puntos más
            # claro que el de la sección y se ve la costura.
            "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
        )
        mp4 = destino / "corto.mp4"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-framerate", str(a.fps), "-i", str(tmp / "%04d.png"),
             "-vf", filtro, "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation",
             "-crf", str(a.crf), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
             "-color_range", "tv", "-movflags", "+faststart", "-an", str(mp4)],
            check=True,
        )
        print(f"recorte {caja} -> {SALIDA[0]}×{SALIDA[1]}, {len(pngs)} fotogramas a {a.fps} fps + "
              f"{SOSTENER} s: {dur:.2f} s · {mp4.stat().st_size / 1024:.0f} KB · "
              f"póster {(destino / 'corto-poster.webp').stat().st_size / 1024:.1f} KB")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
