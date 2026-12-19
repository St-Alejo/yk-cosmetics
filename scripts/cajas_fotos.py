"""
Caja de cada producto dentro de su primera foto recortada (R9.5): dónde empieza y dónde acaba
el producto en el lienzo transparente de 800 x 1000 que deja scripts/vitrina.py (nivel 1, sea
la recreación de estudio o el recorte de la foto del catálogo).

Las fotos de grupo (el «Tocador» de la portada y los kits, lib/grupo.ts) ponen varios recortes
sobre un mismo suelo. Con la caja, cada pieza se acomoda por su producto y no por su lienzo,
y el enlace de cada una cubre el producto y no el aire de alrededor (las piezas se montan).

Cuenta como producto el alfa por encima de 200: la sombra de contacto horneada es más tenue y
queda fuera. Las fracciones van con cuatro decimales: [x0, y0, x1, y1] sobre el ancho y el alto,
y la llave es la ruta de la foto (`/productos/s001-estudio`).

Uso: python scripts/cajas_fotos.py  (escribe data/cajas-fotos.json)
"""

import json
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PUBLICO = RAIZ / "public"
PRODUCTOS = RAIZ / "data" / "productos.json"
SALIDA = RAIZ / "data" / "cajas-fotos.json"
UMBRAL = 200


def caja(ruta: Path) -> list[float]:
    imagen = Image.open(ruta).convert("RGBA")
    ancho, alto = imagen.size
    producto = imagen.getchannel("A").point(lambda v: 255 if v > UMBRAL else 0)
    x0, y0, x1, y1 = producto.getbbox()
    return [round(x0 / ancho, 4), round(y0 / alto, 4), round(x1 / ancho, 4), round(y1 / alto, 4)]


def main() -> None:
    cajas = {}
    for producto in json.loads(PRODUCTOS.read_text(encoding="utf-8")):
        foto = next((f for f in producto["fotos"] if f.get("base")), None)
        if not foto or foto.get("nivel") != 1:
            continue
        cajas[foto["base"]] = caja(PUBLICO / f"{foto['base'].lstrip('/')}-800.webp")
    SALIDA.write_text(json.dumps(cajas, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(cajas)} cajas en {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
