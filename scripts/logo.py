"""Vectoriza el logo de YK a partir del PNG del catalogo.

Uso: python scripts/logo.py
Entrada: research/logo-yk-catalogo.png (720 px, fondo transparente)
Salida:
  public/marca/yk-logo.svg      beso plano + letras (colores por variables CSS)
  public/marca/yk-letras.svg    solo las letras "yk Cosmetics" (monocromo)
  public/marca/yk-beso.svg      solo la silueta del beso
  public/marca/yk-glitter.webp  el logo original recortado (textura real del glitter)
  research/revision/logo-*.png  piezas intermedias para revisar
"""
from pathlib import Path
import re
import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "research/logo-yk-catalogo.png"
SALIDA = RAIZ / "public/marca"
REV = RAIZ / "research/revision"
ESCALA = 3  # se traza a 2160 px para curvas suaves


def suavizar(mascara, sigma):
    m = cv2.resize(mascara, None, fx=ESCALA, fy=ESCALA, interpolation=cv2.INTER_CUBIC)
    m = cv2.GaussianBlur(m, (0, 0), sigma)
    return np.where(m > 127, 255, 0).astype(np.uint8)


def rellenar_huecos(m, max_area):
    inv = cv2.bitwise_not(m)
    n, etiquetas, stats, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    alto, ancho = m.shape
    out = m.copy()
    for i in range(1, n):
        x, y, w, h, area = stats[i]
        toca_borde = x == 0 or y == 0 or x + w >= ancho or y + h >= alto
        if not toca_borde and area <= max_area:
            out[etiquetas == i] = 255
    return out


def curva(puntos):
    """Poligono cerrado -> path suave (Catmull-Rom convertido a Bezier cubica).

    Coordenadas enteras (a 2160 px sobran) y comandos relativos: el archivo pesa la mitad.
    Los deltas salen de puntos ya redondeados, asi que el error no se acumula.
    """
    p = puntos.astype(float)
    n = len(p)

    def num(v):
        return str(int(v))

    x0, y0 = (int(round(v)) for v in p[0])
    d = [f"M{x0},{y0}"]
    ax, ay = x0, y0
    for i in range(n):
        p0, p1, p2, p3 = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        c1 = [int(round(v)) for v in p1 + (p2 - p0) / 6]
        c2 = [int(round(v)) for v in p2 - (p3 - p1) / 6]
        e = [int(round(v)) for v in p2]
        vals = [c1[0] - ax, c1[1] - ay, c2[0] - ax, c2[1] - ay, e[0] - ax, e[1] - ay]
        txt = ""
        for k, v in enumerate(vals):
            sv = num(v)
            txt += sv if (k == 0 or sv.startswith("-")) else " " + sv
        d.append("c" + txt)
        ax, ay = e
    return "".join(d) + "z"


def trazar(mascara, nombre, tolerancia=1.6, area_min=60):
    """Mascara binaria (255 = tinta) -> un path con regla evenodd (los huecos de las letras se respetan)."""
    Image.fromarray(mascara).save(REV / f"logo-{nombre}.png")
    contornos, _ = cv2.findContours(mascara, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    partes = []
    for c in contornos:
        if cv2.contourArea(c) < area_min:
            continue
        simple = cv2.approxPolyDP(c, tolerancia, True).reshape(-1, 2)
        if len(simple) >= 3:
            partes.append(curva(simple))
    return "".join(partes)


def grupo(d, clase):
    return f'<path class="{clase}" fill-rule="evenodd" d="{d}"/>'


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    REV.mkdir(parents=True, exist_ok=True)
    rgba = np.array(Image.open(ORIGEN).convert("RGBA"))
    a = rgba[..., 3]
    lum = rgba[..., :3].astype(int).mean(axis=2)
    oscuro = ((a > 128) & (lum < 70)).astype(np.uint8) * 255
    # las letras son pocos componentes grandes; las motas oscuras del glitter son miles de puntitos
    n, et, st, _ = cv2.connectedComponentsWithStats(oscuro, connectivity=8)
    grandes = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 100]
    letras = np.isin(et, grandes).astype(np.uint8) * 255
    glitter = ((a > 40) & (letras == 0)).astype(np.uint8) * 255

    # silueta del beso: cerrar el brillo disperso sin borrar la linea entre los labios
    beso = cv2.morphologyEx(glitter, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    # bajo la "y" y la "k" (los dos componentes mayores) el beso continua; bajo "Cosmetics" no
    dos = sorted(grandes, key=lambda i: -st[i, cv2.CC_STAT_AREA])[:2]
    yk = np.isin(et, dos).astype(np.uint8) * 255
    beso = cv2.bitwise_or(beso, yk & cv2.dilate(beso, np.ones((25, 25), np.uint8)))
    beso = rellenar_huecos(beso, max_area=900)
    beso = cv2.morphologyEx(beso, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, et, st, _ = cv2.connectedComponentsWithStats(beso)
    grande = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    beso = np.where(et == grande, 255, 0).astype(np.uint8)

    letras_s = suavizar(letras, 1.2)
    beso_s = suavizar(beso, 4.0)
    p_letras = trazar(letras_s, "letras")
    p_beso = trazar(beso_s, "beso")

    lado = 720 * ESCALA
    ys, xs = np.nonzero(np.maximum(letras_s, beso_s))
    pad = 12 * ESCALA
    vb = f"{xs.min() - pad} {ys.min() - pad} {xs.max() - xs.min() + 2 * pad} {ys.max() - ys.min() + 2 * pad}"
    cab = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="YK Cosmetics">'
    estilo = ("<style>.beso{fill:var(--yk-beso,#D81445)}.letras{fill:var(--yk-tinta,#1C1014)}</style>")
    (SALIDA / "yk-logo.svg").write_text(cab + estilo + grupo(p_beso, "beso") + grupo(p_letras, "letras") + "</svg>", encoding="utf-8")
    ysl, xsl = np.nonzero(letras_s)
    vbl = f"{xsl.min() - pad} {ysl.min() - pad} {xsl.max() - xsl.min() + 2 * pad} {ysl.max() - ysl.min() + 2 * pad}"
    (SALIDA / "yk-letras.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbl}" role="img" aria-label="YK Cosmetics">'
        '<style>.letras{fill:var(--yk-tinta,currentColor)}</style>' + grupo(p_letras, "letras") + "</svg>", encoding="utf-8")
    ysb, xsb = np.nonzero(beso_s)
    vbb = f"{xsb.min()} {ysb.min()} {xsb.max() - xsb.min()} {ysb.max() - ysb.min()}"
    (SALIDA / "yk-beso.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbb}" aria-hidden="true">'
        '<style>.beso{fill:var(--yk-beso,currentColor)}</style>' + grupo(p_beso, "beso") + "</svg>", encoding="utf-8")

    # textura real: el logo original recortado a su caja, en WebP con transparencia
    caja = Image.fromarray(rgba).getbbox()
    Image.fromarray(rgba).crop(caja).save(SALIDA / "yk-glitter.webp", "WEBP", quality=90, method=6)
    for f in ("yk-logo.svg", "yk-letras.svg", "yk-beso.svg", "yk-glitter.webp"):
        print(f, (SALIDA / f).stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
