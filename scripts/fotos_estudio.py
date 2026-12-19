"""Monta las fotos de estudio aprobadas (PLAN, sección 5, nivel 3) en el formato del sitio.

Uso: python scripts/fotos_estudio.py
Entradas:
  research/estudio/salida/<REF>.png   recreación de estudio con fondo transparente (Codex imagegen,
                                      a partir de research/estudio/entrada/<REF>.png, la foto real)
  data/fotos-estudio.json             revisión a mano, una por una contra la foto real:
                                      {"<REF>": {"estado": "aprobada" | "descartada", "nota": "..."}}
Salidas:
  public/productos/<ref>-estudio-{800,400}.{webp,avif}  lienzo 4:5 transparente de la vitrina (R9)

Solo se montan las aprobadas. Las descartadas siguen con su foto de nivel 1 o 2.
scripts/enriquecer.py pone la foto de estudio primero y deja las reales detrás.
"""
import json
from pathlib import Path
from PIL import Image

from vitrina import escena, guardar

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "research/estudio/salida"


def montar(ruta: Path) -> Image.Image:
    """Desde R9, la foto de estudio va a la vitrina como los recortes reales (scripts/vitrina.py)."""
    return escena(Image.open(ruta))


def main():
    revision = json.loads((RAIZ / "data/fotos-estudio.json").read_text(encoding="utf-8"))
    hechas = 0
    for ref, info in sorted(revision.items()):
        if info.get("estado") != "aprobada":
            continue
        guardar(montar(ENTRADA / f"{ref}.png"), f"{ref.lower()}-estudio")
        hechas += 1
    descartadas = sum(1 for i in revision.values() if i.get("estado") == "descartada")
    print(f"{hechas} fotos de estudio montadas · {descartadas} descartadas")


if __name__ == "__main__":
    main()
