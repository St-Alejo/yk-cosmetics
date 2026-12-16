"""Calcula la mascara de recorte de cada foto cruda con rembg (birefnet-general-lite).

Uso: python scripts/mascaras.py [--modelo birefnet-general-lite] [--solo s001-1,p034-1]
Entrada: research/fotos-pdf/*.webp (scripts/extraer_catalogo.py)
Salida:  research/revision/mascaras/<foto>.png (escala de grises, 255 = producto)
Las mascaras ya calculadas se saltan: se puede cortar y reanudar.
"""
import sys, time
from pathlib import Path
from PIL import Image
from rembg import new_session, remove

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "research/fotos-pdf"
DESTINO = RAIZ / "research/revision/mascaras"


def main():
    args = sys.argv[1:]
    modelo = args[args.index("--modelo") + 1] if "--modelo" in args else "birefnet-general-lite"
    solo = set(args[args.index("--solo") + 1].split(",")) if "--solo" in args else None
    DESTINO.mkdir(parents=True, exist_ok=True)
    # primero la foto principal de cada producto (-1), luego las de galeria
    fotos = sorted(ORIGEN.glob("*.webp"), key=lambda f: (int(f.stem.rsplit("-", 1)[1]), f.stem))
    if solo:
        fotos = [f for f in fotos if f.stem in solo]
    pendientes = [f for f in fotos if not (DESTINO / f"{f.stem}.png").exists()]
    print(f"{len(pendientes)} pendientes de {len(fotos)}", flush=True)
    sesion = new_session(modelo)
    t0 = time.time()
    for i, f in enumerate(pendientes, 1):
        img = Image.open(f).convert("RGB")
        img.thumbnail((1024, 1024), Image.LANCZOS)
        mascara = remove(img, session=sesion, only_mask=True)
        mascara.save(DESTINO / f"{f.stem}.png", optimize=True)
        if i % 25 == 0 or i == len(pendientes):
            ritmo = (time.time() - t0) / i
            print(f"{i}/{len(pendientes)} · {ritmo:.1f} s/foto · faltan {ritmo * (len(pendientes) - i) / 60:.0f} min", flush=True)


if __name__ == "__main__":
    main()
