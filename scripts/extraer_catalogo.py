"""Extrae el catalogo PDF de YK Cosmetics a data/catalogo-pdf.json y research/fotos-pdf/*.webp.

Uso: python scripts/extraer_catalogo.py [--sin-fotos]
No copia datos bancarios ni personales: solo lee las paginas de producto.
"""
import fitz
import numpy as np, re, json, sys, io, collections, unicodedata
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PDF = RAIZ / "research/fuentes/catalogo-abril.pdf"
SALIDA = RAIZ / "research/fotos-pdf"  # crudas; las tratadas las escribe scripts/tratar_fotos.py
CATEGORIAS = {
    "S": ("sombras", "Sombras"), "P": ("ojos", "Ojos"), "L": ("labios", "Labios"),
    "R": ("rostro", "Rostro"), "C": ("cuidado-facial", "Cuidado facial"),
    "B": ("brochas", "Brochas"), "A": ("accesorios-y-capilar", "Accesorios y cuidado capilar"),
    "N": ("ninas", "Niñas"), "T": ("ofertas", "Ofertas"),
}
RE_COD = re.compile(r"(Ref\s*[.:]*\s*)?\b([SPLRCBANT])\s*-?\s*(\d{3})\b")
RE_PRECIO = re.compile(r"(?:\$|\bS(?=\s*\d))\s*(\d[\d.,\s]*\d)")
RE_ANTES = re.compile(r"Antes\s*:?\s*\$?\s*(\d[\d.,]*)", re.I)
RE_AHORA = re.compile(r"Ahora\s*:?\s*\$?\s*(\d[\d.,]*)", re.I)


def num(s):
    return int(re.sub(r"\D", "", s))


def limpio(s):
    return re.sub(r"\s+", " ", s).strip(" *-")


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def lineas(pag):
    out = []
    for b in pag.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            t = "".join(s["text"] for s in l["spans"])
            if t.strip():
                out.append({"t": t, "bb": fitz.Rect(l["bbox"]), "uso": None})
    return out


def solapa_x(a, b):
    return min(a.x1, b.x1) - max(a.x0, b.x0)


def dist(a, b):
    dx = max(a.x0 - b.x1, b.x0 - a.x1, 0)
    dy = max(a.y0 - b.y1, b.y0 - a.y1, 0)
    return (dx * dx + dy * dy) ** 0.5


_adornos = {}


def es_adorno(doc, xref):
    """Stickers y destellos: imagenes con transparencia que no llenan su recuadro,
    o de un solo color (cuadros negros sin su mascara). Las fotos son rectangulos opacos."""
    if xref in _adornos:
        return _adornos[xref]
    adorno = False
    info = doc.extract_image(xref)
    pix = fitz.Pixmap(doc, xref)
    if info.get("smask"):
        m = fitz.Pixmap(doc, info["smask"])
        alfa = np.frombuffer(m.samples, np.uint8)
        adorno = (alfa > 128).mean() < 0.6
    if not adorno:
        if pix.n - pix.alpha >= 4:
            pix = fitz.Pixmap(fitz.csRGB, pix)
        a = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width, pix.n)[..., :3]
        adorno = float(a[::4, ::4].std()) < 6
    _adornos[xref] = adorno
    return adorno


def guardar(doc, xref, destino, tr):
    pix = fitz.Pixmap(doc, xref)
    sm = doc.extract_image(xref).get("smask")
    if pix.n - pix.alpha >= 4:
        pix = fitz.Pixmap(fitz.csRGB, pix)
    if sm and not pix.alpha:
        pix = fitz.Pixmap(pix, fitz.Pixmap(doc, sm))
    img = Image.open(io.BytesIO(pix.tobytes("png")))
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        f = Image.new("RGB", img.size, "white")
        f.paste(img, mask=img.split()[3])
        img = f
    else:
        img = img.convert("RGB")
    a, b, c, d = tr[:4]
    if abs(b) > 1e-3 or abs(c) > 1e-3:
        img = img.transpose(Image.ROTATE_270 if b > 0 else Image.ROTATE_90)
    elif a < 0 and d < 0:
        img = img.transpose(Image.ROTATE_180)
    elif a < 0:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    elif d < 0:
        img = img.transpose(Image.FLIP_TOP_BOTTOM)
    img.thumbnail((1200, 1200), Image.LANCZOS)
    img.save(destino, "WEBP", quality=80, method=4)
    return img.width, img.height


def main():
    fotos = "--sin-fotos" not in sys.argv
    doc = fitz.open(PDF)
    SALIDA.mkdir(parents=True, exist_ok=True)
    # marcos y fondos: imagenes reutilizadas en varias paginas
    pags_xref = collections.defaultdict(set)
    for i, p in enumerate(doc):
        for im in p.get_image_info(xrefs=True):
            pags_xref[im["xref"]].add(i)
    marcos = {x for x, v in pags_xref.items() if len(v) >= 3}

    productos, dudas = [], []
    for i, pag in enumerate(doc):
        n = i + 1
        ls = lineas(pag)
        anclas = []
        for l in ls:
            m = RE_COD.search(l["t"])
            if m and (m.group(1) or limpio(RE_COD.sub("", l["t"])) in ("", "x")):
                anclas.append((l, m))
        if not anclas:
            continue
        etiquetas = []
        for l, m in anclas:
            l["uso"] = "cod"
        for l, m in anclas:
            bb = fitz.Rect(l["bb"])
            mias = [l]
            while True:
                cand = [c for c in ls if c["uso"] is None and c["bb"].y1 <= bb.y0 + 22
                        and bb.y0 - c["bb"].y1 < 25 and solapa_x(c["bb"], bb) > 0]
                if not cand:
                    break
                c = max(cand, key=lambda c: c["bb"].y1)
                c["uso"] = "etq"
                mias.insert(0, c)
                bb |= c["bb"]
            etiquetas.append({"ref": m.group(2) + m.group(3), "bb": bb, "ls": mias, "notas": [], "imgs": []})
        for c in ls:
            if c["uso"] is None:
                e = min(etiquetas, key=lambda e: dist(e["bb"], c["bb"]))
                e["notas"].append((c["bb"].y0, c["bb"].x0, limpio(c["t"])))
        area_pag = pag.rect.get_area()
        colocadas = pag.get_image_info(xrefs=True)
        for k, im in enumerate(colocadas):
            r = fitz.Rect(im["bbox"])
            if im["xref"] in marcos or r.get_area() > 0.8 * area_pag or r.get_area() < 2500:
                continue
            # Canva deja una imagen de relleno debajo de cada foto, en el mismo recuadro:
            # solo cuenta la que se dibuja encima (la última que la cubre casi entera)
            if any((r & fitz.Rect(o["bbox"])).get_area() > 0.9 * r.get_area()
                   and o["xref"] not in marcos and not es_adorno(doc, o["xref"])
                   for o in colocadas[k + 1:]):
                continue
            if es_adorno(doc, im["xref"]):
                continue

            def clave(e):
                gap = max(e["bb"].y0 - r.y1, r.y0 - e["bb"].y1, 0)
                return (gap, abs((e["bb"].y0 + e["bb"].y1) / 2 - (r.y0 + r.y1) / 2))

            e = min(etiquetas, key=clave)
            e["imgs"].append((r.get_area(), im["xref"], im["transform"], r))
        # etiqueta sin foto: toma del vecino las fotos que le quedan casi igual de cerca
        for e in etiquetas:
            if e["imgs"]:
                continue
            for o in etiquetas:
                cerca = [t for t in o["imgs"]
                         if max(e["bb"].y0 - t[3].y1, t[3].y0 - e["bb"].y1, 0) < 60]
                if cerca and len(o["imgs"]) > len(cerca):
                    for t in cerca:
                        o["imgs"].remove(t)
                        e["imgs"].append(t)
            # ultimo recurso: la foto no es un objeto imagen; se recorta el marco vacio de la pagina
            if not e["imgs"]:
                ocupados = [t[3] for o in etiquetas for t in o["imgs"]]
                for im in pag.get_image_info(xrefs=True):
                    r = fitz.Rect(im["bbox"])
                    if im["xref"] in marcos and r.get_area() < 0.8 * area_pag and not any((r & q).get_area() > 0.5 * r.get_area() for q in ocupados):
                        e["imgs"].append((r.get_area(), None, None, r + (8, 8, -8, -8)))
        for e in etiquetas:
            txt = " ".join(l["t"] for l in e["ls"])
            txt = RE_COD.sub(" ", txt)
            antes = RE_ANTES.search(txt)
            ahora = RE_AHORA.search(txt)
            pm = RE_PRECIO.search(txt)
            precio = num(ahora.group(1)) if ahora else (num(pm.group(1)) if pm else None)
            nombre = limpio(RE_PRECIO.sub(" ", RE_AHORA.sub(" ", RE_ANTES.sub(" ", txt))).replace("$", " "))
            notas = [t for _, _, t in sorted(e["notas"]) if t and t != "x"]
            cat = CATEGORIAS[e["ref"][0]]
            p = {"ref": e["ref"], "nombre": nombre, "slug": f"{slug(nombre)}-{e['ref'].lower()}",
                 "categoria": cat[0], "categoriaNombre": cat[1], "precioMayor": precio,
                 "pagina": n, "fotos": [], "notas": notas}
            if antes:
                p["precioAntes"] = num(antes.group(1))
            if precio is None:
                dudas.append(f"{e['ref']} p{n}: sin precio ({txt!r})")
            elif precio < 500 or precio > 150000:
                dudas.append(f"{e['ref']} p{n}: precio raro {precio}")
            if not nombre:
                dudas.append(f"{e['ref']} p{n}: sin nombre")
            if not e["imgs"]:
                dudas.append(f"{e['ref']} p{n}: sin foto")
            vistos = set()
            for _, xref, tr, rect in sorted(e["imgs"], key=lambda t: -t[0]):
                if xref is not None and xref in vistos:
                    continue
                vistos.add(xref)
                nom = f"{e['ref'].lower()}-{len(p['fotos']) + 1}.webp"
                if xref is None:
                    dudas.append(f"{e['ref']} p{n}: foto {nom} recortada de la pagina (revisar encuadre)")
                    f = {"origen": nom}
                    if fotos:
                        pix = pag.get_pixmap(clip=rect, dpi=130)
                        img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
                        img.save(SALIDA / nom, "WEBP", quality=82, method=4)
                        f["ancho"], f["alto"] = img.size
                    p["fotos"].append(f)
                    continue
                if abs(tr[1]) > 1e-3 or abs(tr[2]) > 1e-3 or tr[0] < 0 or tr[3] < 0:
                    dudas.append(f"{e['ref']} p{n}: foto {nom} con giro/espejo {tuple(round(x, 2) for x in tr)}")
                f = {"origen": nom}
                if fotos:
                    f["ancho"], f["alto"] = guardar(doc, xref, SALIDA / nom, tr)
                p["fotos"].append(f)
            productos.append(p)

    cuenta = collections.Counter(p["ref"] for p in productos)
    for r, c in cuenta.items():
        if c > 1:
            dudas.append(f"{r}: referencia repetida {c} veces (pags {[p['pagina'] for p in productos if p['ref'] == r]})")
    for letra in CATEGORIAS:
        ns = sorted(int(r[1:]) for r in cuenta if r[0] == letra)
        if ns:
            faltan = sorted(set(range(1, ns[-1] + 1)) - set(ns))
            if faltan:
                dudas.append(f"{letra}: numeros sin usar hasta {ns[-1]:03d}: {faltan}")
    productos.sort(key=lambda p: (list(CATEGORIAS).index(p["ref"][0]), p["ref"], p["pagina"]))
    (RAIZ / "data").mkdir(exist_ok=True)
    (RAIZ / "data/catalogo-pdf.json").write_text(json.dumps(productos, ensure_ascii=False, indent=1), encoding="utf-8")
    (RAIZ / "data/extraccion-dudas.txt").write_text("\n".join(dudas), encoding="utf-8")
    por_cat = collections.Counter(p["categoriaNombre"] for p in productos)
    print("total", len(productos), dict(por_cat))
    print("dudas", len(dudas))


if __name__ == "__main__":
    main()
