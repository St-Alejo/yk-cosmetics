"""Monta las fotos de estudio aprobadas (PLAN, sección 5, nivel 3) en el formato del sitio.

Uso: python scripts/fotos_estudio.py
Entradas:
  research/estudio/salida/<REF>.png   recreación de estudio con fondo transparente (Codex imagegen,
                                      a partir de research/estudio/entrada/<REF>.png, la foto real)
  data/fotos-estudio.json             revisión a mano, una por una contra la foto real:
                                      {"<REF>": {"estado": "aprobada" | "descartada", "nota": "..."}}
Salidas:
  public/productos/<ref>-estudio-800.webp y -400.webp   lienzo 4:5 transparente, como el nivel 1

Solo se montan las aprobadas. Las descartadas siguen con su foto de nivel 1 o 2.
scripts/enriquecer.py pone la foto de estudio primero y deja las reales detrás.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "research/estudio/salida"
SALIDA = RAIZ / "public/productos"
ANCHO, ALTO = 800, 1000
CAJA = (0.80, 0.76)  # la misma caja que el nivel 1, para que todo tenga la misma escala aparente


def montar(ruta: Path) -> Image.Image:
    obj = Image.open(ruta).convert("RGBA")
    alfa = np.asarray(obj)[..., 3]
    ys, xs = np.where(alfa > 24)
    obj = obj.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    escala = min(ANCHO * CAJA[0] / obj.width, ALTO * CAJA[1] / obj.height, 2.0)
    obj = obj.resize((max(1, round(obj.width * escala)), max(1, round(obj.height * escala))), Image.LANCZOS)
    lienzo = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    lienzo.alpha_composite(obj, ((ANCHO - obj.width) // 2, int((ALTO - obj.height) * 0.58)))
    return lienzo


def main():
    revision = json.loads((RAIZ / "data/fotos-estudio.json").read_text(encoding="utf-8"))
    hechas = 0
    for ref, info in sorted(revision.items()):
        if info.get("estado") != "aprobada":
            continue
        img = montar(ENTRADA / f"{ref}.png")
        for lado in (800, 400):
            v = img if lado == ANCHO else img.resize((lado, lado * ALTO // ANCHO), Image.LANCZOS)
            v.save(SALIDA / f"{ref.lower()}-estudio-{lado}.webp", "WEBP", quality=84, method=4)
        hechas += 1
    descartadas = sum(1 for i in revision.values() if i.get("estado") == "descartada")
    print(f"{hechas} fotos de estudio montadas · {descartadas} descartadas")


if __name__ == "__main__":
    main()
