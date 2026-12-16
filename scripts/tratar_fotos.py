"""Trata las fotos del catálogo para el sitio (PLAN, sección 5).

Uso: python scripts/tratar_fotos.py [--solo s001-1,p034-1] [--hojas] [--sin-fotos]
Entradas:
  research/fotos-pdf/<foto>.webp          crudas del PDF (scripts/extraer_catalogo.py)
  research/revision/mascaras/<foto>.png   recorte de rembg (scripts/mascaras.py)
  data/ajustes-fotos.json                 decisiones a mano: {"<foto>": 1 | 2}
Salidas:
  public/productos/<foto>-800.webp y -400.webp   lienzo 4:5
  data/fotos.json                                {<foto>: {base, ancho, alto, nivel, motivo}}
  research/revision/hojas/<categoria>-<n>.jpg    hojas de contacto (con --hojas)

Niveles:
  1. Recorte sobre fondo transparente: el sitio lo pone sobre la baldosa de su categoría.
  2. Foto real encuadrada a 4:5, cuando el recorte falla (mano que sostiene el producto,
     tono sobre piel, objeto que llena la foto, máscara dudosa).
Nunca se altera el producto: solo un estiramiento leve de niveles y un enfoque suave.
"""
import json, sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
CRUDAS = RAIZ / "research/fotos-pdf"
MASCARAS = RAIZ / "research/revision/mascaras"
HOJAS = RAIZ / "research/revision/hojas"
SALIDA = RAIZ / "public/productos"
ANCHO, ALTO = 800, 1000
CAJA = (0.80, 0.76)  # el objeto ocupa como mucho este ancho x alto del lienzo
# Solo para las hojas de revisión: la familia rosa del logo (R8-B, app/globals.css).
BALDOSAS = {
    "sombras": "#F6D7E0", "ojos": "#FBE6EC", "labios": "#F6D7E0", "rostro": "#F7EFED",
    "cuidado-facial": "#F7EFED", "brochas": "#FBE6EC", "accesorios": "#FBE6EC", "ninas": "#F6D7E0",
}


def mascara_de(nombre, tam):
    m = Image.open(MASCARAS / f"{nombre}.png").convert("L").resize(tam, Image.LANCZOS)
    return np.array(m)


def piel(rgb):
    ycc = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb)
    y, cr, cb = ycc[..., 0], ycc[..., 1], ycc[..., 2]
    return (y > 70) & (cr > 138) & (cr < 175) & (cb > 85) & (cb < 128)


def diagnostico(rgb, m):
    """Mide la máscara y propone un nivel con su motivo."""
    duro = m > 128
    area = duro.sum()
    total = duro.size
    cobertura = area / total
    if area == 0:
        return 2, "máscara vacía", {}
    h, w = duro.shape
    b = max(2, int(min(h, w) * 0.02))
    marco = np.zeros_like(duro)
    marco[:b], marco[-b:], marco[:, :b], marco[:, -b:] = True, True, True, True
    toca_borde = (duro & marco).sum() / marco.sum()
    incierto = ((m > 25) & (m < 230)).sum() / area
    # piel dentro del recorte que entra desde el borde: una mano o un brazo
    p = (piel(rgb) & duro).astype(np.uint8)
    n, et, st, _ = cv2.connectedComponentsWithStats(p, connectivity=8)
    mano = 0
    for i in range(1, n):
        x, y, ww, hh, a = st[i]
        if a > 0.015 * area and (x <= b or y <= b or x + ww >= w - b or y + hh >= h - b):
            mano += a
    mano /= area
    medidas = {
        "cobertura": round(float(cobertura), 3),
        "borde": round(float(toca_borde), 3),
        "incierto": round(float(incierto), 3),
        "mano": round(float(mano), 3),
    }
    if cobertura < 0.03:
        return 2, "recorte casi vacío", medidas
    if cobertura > 0.85:
        return 2, "el objeto llena la foto", medidas
    if mano > 0.10:
        return 2, "mano o piel en el recorte", medidas
    if toca_borde > 0.30:
        return 2, "el recorte toca mucho el borde", medidas
    if incierto > 0.35:
        return 2, "máscara dudosa", medidas
    return 1, "recorte", medidas


def rellenar_huecos(alfa):
    """Tapa huecos pequeños dentro del objeto (los godetes blancos de una paleta, un reflejo)."""
    duro = (alfa > 128).astype(np.uint8)
    area = duro.sum()
    fondo = 1 - duro
    n, et, st, _ = cv2.connectedComponentsWithStats(fondo, connectivity=4)
    h, w = duro.shape
    x, y, ww, hh, a = (st[:, k] for k in range(5))
    toca = (x == 0) | (y == 0) | (x + ww >= w) | (y + hh >= h)
    llenar = ~toca & (a < 0.015 * area)
    llenar[0] = False
    salida = alfa.copy()
    salida[llenar[et]] = 255  # una sola pasada, aunque haya miles de manchitas
    return salida


def ajuste_suave(img):
    """Estira niveles 0,5–99,5 % por luminancia (mismo factor en los tres canales) y enfoca poco."""
    a = np.asarray(img).astype(np.float32)
    lum = a[..., :3].mean(axis=2)
    lo, hi = np.percentile(lum, [0.5, 99.5])
    if hi - lo > 40:
        a[..., :3] = np.clip((a[..., :3] - lo) * (255.0 / (hi - lo)), 0, 255)
    out = Image.fromarray(a.astype(np.uint8), img.mode)
    return out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=3))


def quitar_islas(alfa, minimo=0.003):
    """Borra fragmentos sueltos (bordes de la mesa, letras del fondo) menores al 0,3 % del recorte."""
    duro = (alfa > 60).astype(np.uint8)
    n, et, st, _ = cv2.connectedComponentsWithStats(duro, connectivity=8)
    if n <= 2:
        return alfa
    areas = st[:, cv2.CC_STAT_AREA]
    quitar = areas < minimo * areas[1:].sum()
    quitar[0] = False
    salida = alfa.copy()
    salida[quitar[et]] = 0
    # el halo semitransparente que rodeaba la isla también se va
    cerca = cv2.dilate((salida > 60).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    salida[~cerca] = 0
    return salida


def nivel1(rgb, m):
    alfa = quitar_islas(rellenar_huecos(m))
    alfa = np.clip((alfa.astype(np.float32) - 20) * (255 / 215), 0, 255).astype(np.uint8)
    ys, xs = np.where(alfa > 40)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.dstack([rgb, alfa])[y0:y1, x0:x1]
    obj = ajuste_suave(Image.fromarray(rgba, "RGBA"))
    escala = min(ANCHO * CAJA[0] / obj.width, ALTO * CAJA[1] / obj.height)
    escala = min(escala, 2.0)
    obj = obj.resize((max(1, round(obj.width * escala)), max(1, round(obj.height * escala))), Image.LANCZOS)
    lienzo = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    # apoyado un poco abajo del centro, como sobre una mesa
    x = (ANCHO - obj.width) // 2
    y = int((ALTO - obj.height) * 0.58)
    lienzo.alpha_composite(obj, (x, y))
    return lienzo


def nivel2(rgb, m):
    h, w = rgb.shape[:2]
    duro = m > 128
    if duro.sum() > 0.02 * duro.size:
        ys, xs = np.where(duro)
        cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    else:
        cx, cy = w / 2, h / 2
    # el mayor recorte 4:5 que cabe, centrado en el objeto
    if w / h > ANCHO / ALTO:
        ch, cw = h, h * ANCHO / ALTO
    else:
        cw, ch = w, w * ALTO / ANCHO
    x0 = int(np.clip(cx - cw / 2, 0, w - cw))
    y0 = int(np.clip(cy - ch / 2, 0, h - ch))
    rec = Image.fromarray(rgb).crop((x0, y0, x0 + int(cw), y0 + int(ch)))
    return ajuste_suave(rec.resize((ANCHO, ALTO), Image.LANCZOS)).convert("RGB")


def guardar(img, nombre):
    SALIDA.mkdir(parents=True, exist_ok=True)
    for lado in (800, 400):
        v = img if lado == ANCHO else img.resize((lado, lado * ALTO // ANCHO), Image.LANCZOS)
        v.save(SALIDA / f"{nombre}-{lado}.webp", "WEBP", quality=82, method=4)


def fuente(tam):
    for f in ("C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"):
        if Path(f).exists():
            return ImageFont.truetype(f, tam)
    return ImageFont.load_default()


def hojas(productos, fotos):
    """Una hoja por categoría (en páginas de 30): cruda a la izquierda, tratada a la derecha."""
    HOJAS.mkdir(parents=True, exist_ok=True)
    for vieja in HOJAS.glob("*.jpg"):
        vieja.unlink()
    f_txt = fuente(15)
    por_cat = {}
    for p in productos:
        for i, f in enumerate(p["fotos"]):
            nombre = f["origen"].removesuffix(".webp")
            if nombre in fotos:
                por_cat.setdefault(p["categoria"], []).append((p, i, nombre))
    tw, th, cols, filas = 150, 188, 5, 6
    celda_w, celda_h = tw * 2 + 24, th + 44
    for cat, items in por_cat.items():
        for pag in range(0, len(items), cols * filas):
            lote = items[pag:pag + cols * filas]
            hoja = Image.new("RGB", (cols * celda_w + 16, ((len(lote) - 1) // cols + 1) * celda_h + 16), "#ffffff")
            d = ImageDraw.Draw(hoja)
            for k, (p, i, nombre) in enumerate(lote):
                x = 16 + (k % cols) * celda_w
                y = 16 + (k // cols) * celda_h
                cruda = Image.open(CRUDAS / f"{nombre}.webp").convert("RGB")
                cruda.thumbnail((tw, th))
                hoja.paste(cruda, (x + (tw - cruda.width) // 2, y + (th - cruda.height) // 2))
                info = fotos[nombre]
                trat = Image.open(SALIDA / f"{nombre}-400.webp").convert("RGBA").resize((tw, th), Image.LANCZOS)
                fondo = Image.new("RGBA", (tw, th), BALDOSAS.get(p["categoria"], "#F7EFED"))
                fondo.alpha_composite(trat)
                hoja.paste(fondo.convert("RGB"), (x + tw + 6, y))
                color = "#1C1014" if info["nivel"] == 1 else "#B00F37"
                d.text((x, y + th + 4), f"{nombre}  N{info['nivel']}  {info['motivo']}", fill=color, font=f_txt)
                d.text((x, y + th + 22), p["nombre"][:40], fill="#5C4A51", font=f_txt)
            n = pag // (cols * filas) + 1
            hoja.save(HOJAS / f"{cat}-{n}.jpg", quality=82)
    print("hojas en", HOJAS.relative_to(RAIZ))


def main():
    args = sys.argv[1:]
    solo = set(args[args.index("--solo") + 1].split(",")) if "--solo" in args else None
    productos = json.loads((RAIZ / "data/catalogo-pdf.json").read_text(encoding="utf-8"))
    ruta_aj = RAIZ / "data/ajustes-fotos.json"
    ajustes = json.loads(ruta_aj.read_text(encoding="utf-8")) if ruta_aj.exists() else {}
    ruta_json = RAIZ / "data/fotos.json"
    fotos = json.loads(ruta_json.read_text(encoding="utf-8")) if ruta_json.exists() else {}
    nombres = [f["origen"].removesuffix(".webp") for p in productos for f in p["fotos"]]
    if solo:
        nombres = [n for n in nombres if n in solo]
    hechas = faltan = 0
    if "--sin-fotos" not in args:
        for nombre in nombres:
            if not (MASCARAS / f"{nombre}.png").exists():
                faltan += 1
                continue
            rgb = np.array(Image.open(CRUDAS / f"{nombre}.webp").convert("RGB"))
            m = mascara_de(nombre, (rgb.shape[1], rgb.shape[0]))
            nivel, motivo, medidas = diagnostico(rgb, m)
            if nombre in ajustes:
                nivel, motivo = int(ajustes[nombre]), "a mano"
            img = nivel1(rgb, m) if nivel == 1 else nivel2(rgb, m)
            guardar(img, nombre)
            fotos[nombre] = {"base": f"/productos/{nombre}", "ancho": ANCHO, "alto": ALTO,
                             "nivel": nivel, "motivo": motivo, **medidas}
            hechas += 1
        validos = {f["origen"].removesuffix(".webp") for p in productos for f in p["fotos"]}
        for viejo in set(fotos) - validos:  # fotos que ya no existen tras re-extraer el PDF
            del fotos[viejo]
            for tam in ("800", "400"):
                (SALIDA / f"{viejo}-{tam}.webp").unlink(missing_ok=True)
        fotos = dict(sorted(fotos.items()))
        ruta_json.write_text(json.dumps(fotos, ensure_ascii=False, indent=1), encoding="utf-8")
        n1 = sum(1 for f in fotos.values() if f["nivel"] == 1)
        print(f"{hechas} tratadas, {faltan} sin máscara todavía · total {len(fotos)}: nivel 1 = {n1}, nivel 2 = {len(fotos) - n1}")
    if "--hojas" in args:
        hojas(productos, fotos)


if __name__ == "__main__":
    main()
