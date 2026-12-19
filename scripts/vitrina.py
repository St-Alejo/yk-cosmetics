"""Vitrina de R9 (PLAN-R9.md, sección 2.1): todos los recortes en el mismo estudio.

Uso: python scripts/vitrina.py [--solo s001,p034-1] [--sin-fotos] [--hojas]
Entradas:
  research/estudio/salida/<REF>.png       fotos de estudio aprobadas (data/fotos-estudio.json)
  research/fotos-pdf/<foto>.webp          fotos crudas del PDF, con su recorte de rembg en
  research/revision/mascaras/<foto>.png   (solo las de nivel 1 en data/fotos.json)
  data/vitrina.json                       excepciones a mano: {"<foto>": {"caja": [ancho, alto]}}
Salidas:
  public/productos/<ref>-estudio-{800,400}.{webp,avif}  las de estudio
  public/productos/<foto>-{800,400}.{webp,avif}         los recortes de la foto real, y el AVIF
                                                        de las fotos reales a sangre (nivel 2)
  docs/r9/vitrina/<categoria>-<n>.jpg                    hojas de contacto (con --hojas)

Cada recorte se normaliza igual: se corta al contorno del producto, cabe en una caja de 64 % de
ancho por 66 % de alto del lienzo 4:5 (hasta 80 % de ancho si es apaisado) y se apoya en el mismo
suelo, al 84 % del alto. Debajo se
hornea una sombra de contacto en dos capas (penumbra y contacto) hecha con la franja de abajo del
producto. El lienzo sigue transparente: el sitio pone detrás el tono de la escena (--color-escena),
así la sombra cae igual sobre la escena o sobre un campo de color.

Las fotos de nivel 2 (la foto real a sangre) no se tocan: solo se les suma el AVIF. Nunca se
altera el producto.

Cada foto sale en WebP y en AVIF; el sitio sirve el AVIF con respaldo WebP (components/Imagen.tsx).
El AVIF de cada foto usa la calidad más baja que iguala la fidelidad de su WebP sobre la escena:
medido en R9.1 sobre 69 fotos, pesa un 26 % menos (el plan pedía un 25 % para adoptarlo).
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public/productos"
ESTUDIO = RAIZ / "research/estudio/salida"
HOJAS = RAIZ / "docs/r9/vitrina"
ANCHO, ALTO = 800, 1000
CAJA = (0.64, 0.66)  # ancho x alto máximos del producto, en fracción del lienzo
ANCHO_MAX = 0.80  # las piezas muy anchas (una fila de labiales, una paleta) se ensanchan hasta aquí
SUELO = 0.84  # donde se apoya el producto, en fracción del alto
AMPLIACION_MAX = 2.3  # más que esto se ve borroso; solo dos recortes del PDF llegan a pedirlo
TINTA = (28, 16, 20)  # --color-tinta
ESCENA = (245, 236, 234)  # --color-escena, solo para las hojas de contacto
CALIDAD = 84


def huella(alfa: Image.Image, alto: int, desenfoque: float, fuerza: float, margen: int) -> Image.Image:
    """La franja de abajo del producto (lo que toca el suelo), aplastada y desenfocada."""
    w, h = alfa.size
    banda = alfa.crop((0, int(h * 0.9), w, h)).resize((w, max(2, alto)), Image.LANCZOS)
    capa = Image.new("L", (w + 2 * margen, alto + 2 * margen), 0)
    capa.paste(banda, (margen, margen))
    return capa.filter(ImageFilter.GaussianBlur(desenfoque)).point(lambda v: int(v * fuerza))


def sombra(alfa: Image.Image, margen: int) -> Image.Image:
    """Penumbra ancha y suave más el contacto firme justo debajo, en tinta."""
    penumbra = huella(alfa, 16, 12, 0.30, margen)
    contacto = huella(alfa, 5, 2.5, 0.42, margen).resize(penumbra.size)
    suma = np.asarray(penumbra, "int32") + np.asarray(contacto, "int32")
    capa = Image.new("RGBA", penumbra.size, TINTA + (0,))
    capa.putalpha(Image.fromarray(np.clip(suma, 0, 255).astype("uint8")))
    return capa


def caja_de(ancho: int, alto: int) -> tuple[float, float]:
    """La caja de 64 x 66 %, más ancha para las piezas apaisadas: con la caja fija, una fila de
    siete labiales quedaba de un tercio del alto de un labial solo. De proporción 1:1 a 2,5:1 la
    caja crece de 64 a 80 % de ancho; así las apaisadas ganan tamaño sin tocar los bordes."""
    proporcion = ancho / alto
    t = min(1.0, max(0.0, (proporcion - 1.0) / 1.5))
    return (CAJA[0] + t * (ANCHO_MAX - CAJA[0]), CAJA[1])


def escena(obj: Image.Image, caja: tuple[float, float] | None = None) -> Image.Image:
    """El producto recortado (RGBA), normalizado y con su sombra, en un lienzo 4:5 transparente."""
    obj = obj.convert("RGBA")
    contorno = obj.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    if contorno is None:
        raise ValueError("recorte vacío")
    obj = obj.crop(contorno)
    caja = caja or caja_de(obj.width, obj.height)
    k = min(ANCHO * caja[0] / obj.width, ALTO * caja[1] / obj.height, AMPLIACION_MAX)
    obj = obj.resize((max(1, round(obj.width * k)), max(1, round(obj.height * k))), Image.LANCZOS)
    margen = 60
    lienzo = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0))
    x, suelo = (ANCHO - obj.width) // 2, int(ALTO * SUELO)
    lienzo.alpha_composite(sombra(obj.getchannel("A"), margen), (x - margen, suelo - margen - 9))
    lienzo.alpha_composite(obj, (x, suelo - obj.height))
    return lienzo


def psnr(a: np.ndarray, b: np.ndarray) -> float:
    mse = np.mean((a.astype("float32") - b.astype("float32")) ** 2)
    return 99.0 if mse == 0 else float(10 * np.log10(255**2 / mse))


def sobre_escena(im: Image.Image) -> np.ndarray:
    """Cómo se ve en el sitio: sobre el tono de la escena (las de nivel 2 ya son opacas)."""
    fondo = Image.new("RGBA", im.size, ESCENA + (255,))
    fondo.alpha_composite(im.convert("RGBA"))
    return np.asarray(fondo.convert("RGB"))


def calidad_avif(img: Image.Image, calidad: int, metodo: int) -> int:
    """La calidad AVIF más baja con la misma fidelidad que el WebP (búsqueda binaria, en 800 px).
    Medido en R9.1: a igual fidelidad, el AVIF pesa en promedio un 26 % menos que el WebP."""
    import io

    def fidelidad(formato: str, **opciones) -> float:
        b = io.BytesIO()
        img.save(b, formato, **opciones)
        return psnr(original, sobre_escena(Image.open(io.BytesIO(b.getvalue()))))

    original = sobre_escena(img)
    meta = fidelidad("WEBP", quality=calidad, method=metodo)
    bajo, alto, mejor = 30, 96, 96
    while bajo <= alto:
        q = (bajo + alto) // 2
        if fidelidad("AVIF", quality=q, speed=6) >= meta:
            mejor, alto = q, q - 1
        else:
            bajo = q + 1
    return mejor


def guardar(img: Image.Image, nombre: str, calidad: int = CALIDAD, metodo: int = 6, webp: bool = True) -> tuple[int, int]:
    """WebP y AVIF de 800 y 400 px (el AVIF, con la fidelidad del WebP); devuelve los bytes de cada
    formato. Con webp=False solo escribe el AVIF (para las fotos de nivel 2 ya tratadas)."""
    SALIDA.mkdir(parents=True, exist_ok=True)
    q = calidad_avif(img, calidad, metodo)
    pesos = [0, 0]
    for lado in (800, 400):
        v = img if lado == ANCHO else img.resize((lado, lado * ALTO // ANCHO), Image.LANCZOS)
        if webp:
            v.save(SALIDA / f"{nombre}-{lado}.webp", "WEBP", quality=calidad, method=metodo)
        v.save(SALIDA / f"{nombre}-{lado}.avif", "AVIF", quality=q, speed=4)
        pesos[0] += (SALIDA / f"{nombre}-{lado}.webp").stat().st_size
        pesos[1] += (SALIDA / f"{nombre}-{lado}.avif").stat().st_size
    return pesos[0], pesos[1]


def recorte_estudio(ref: str) -> Image.Image:
    return Image.open(ESTUDIO / f"{ref}.png").convert("RGBA")


def recorte_real(nombre: str) -> Image.Image:
    """El recorte de la foto del PDF, con la misma limpieza que scripts/tratar_fotos.py."""
    import tratar_fotos as tf  # usa OpenCV; solo hace falta para rehornear los recortes reales

    rgb = np.array(Image.open(tf.CRUDAS / f"{nombre}.webp").convert("RGB"))
    m = tf.mascara_de(nombre, (rgb.shape[1], rgb.shape[0]))
    return tf.recorte(rgb, m)


def trabajos(solo: set[str] | None):
    """(nombre del archivo, ref, categoría, de estudio) de cada recorte."""
    productos = json.loads((RAIZ / "data/productos.json").read_text(encoding="utf-8"))
    estudio = json.loads((RAIZ / "data/fotos-estudio.json").read_text(encoding="utf-8"))
    fotos = json.loads((RAIZ / "data/fotos.json").read_text(encoding="utf-8"))
    for p in productos:
        ref = p["ref"]
        if estudio.get(ref, {}).get("estado") == "aprobada":
            nombre = f"{ref.lower()}-estudio"
            if not solo or nombre in solo or ref.lower() in solo:
                yield nombre, ref, p["categoria"], True
        for f in p["fotos"]:
            nombre = f["origen"].removesuffix(".webp")
            if f.get("estudio") or fotos.get(nombre, {}).get("nivel") != 1:
                continue
            if not solo or nombre in solo or ref.lower() in solo:
                yield nombre, ref, p["categoria"], False


def hornear(trabajo: tuple, caja: tuple[float, float] | None) -> tuple[int, int]:
    """Un recorte a la vitrina; corre en un proceso aparte (el WebP con method=6 es lento)."""
    nombre, ref, _, es_estudio = trabajo
    return guardar(escena(recorte_estudio(ref) if es_estudio else recorte_real(nombre), caja), nombre)


def avif_nivel2(nombre: str) -> tuple[int, int]:
    """El AVIF de una foto real a sangre (nivel 2), rehecha desde la cruda como en tratar_fotos.py,
    con su misma calidad de WebP; el WebP no se toca."""
    import tratar_fotos as tf

    rgb = np.array(Image.open(tf.CRUDAS / f"{nombre}.webp").convert("RGB"))
    m = tf.mascara_de(nombre, (rgb.shape[1], rgb.shape[0]))
    return guardar(tf.nivel2(rgb, m), nombre, calidad=82, metodo=4, webp=False)


def fuente(tam: int):
    for f in ("C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"):
        if Path(f).exists():
            return ImageFont.truetype(f, tam)
    return ImageFont.load_default()


def hojas():
    """La foto principal de cada producto como baldosa de la vitrina, por categoría, 80 por hoja."""
    productos = json.loads((RAIZ / "data/productos.json").read_text(encoding="utf-8"))
    HOJAS.mkdir(parents=True, exist_ok=True)
    for vieja in HOJAS.glob("*.jpg"):
        vieja.unlink()
    por_cat: dict[str, list] = {}
    for p in productos:
        f = next((x for x in p["fotos"] if x.get("base")), None)
        if f and f.get("nivel") == 1:
            por_cat.setdefault(p["categoria"], []).append((p["ref"], f["base"].rsplit("/", 1)[-1], bool(f.get("estudio"))))
    tw, th, cols, filas = 150, 188, 10, 8
    cw, ch = tw + 8, th + 24
    texto = fuente(14)
    for cat, items in por_cat.items():
        for pag in range(0, len(items), cols * filas):
            lote = items[pag : pag + cols * filas]
            hoja = Image.new("RGB", (cols * cw + 8, ((len(lote) - 1) // cols + 1) * ch + 8), "#FFFBFA")
            d = ImageDraw.Draw(hoja)
            for i, (ref, base, es_estudio) in enumerate(lote):
                x, y = 8 + (i % cols) * cw, 8 + (i // cols) * ch
                baldosa = Image.new("RGBA", (tw, th), ESCENA + (255,))
                baldosa.alpha_composite(Image.open(SALIDA / f"{base}-400.webp").convert("RGBA").resize((tw, th), Image.LANCZOS))
                hoja.paste(baldosa.convert("RGB"), (x, y))
                d.text((x, y + th + 3), f"{ref} {'estudio' if es_estudio else 'real'}", fill="#1C1014" if es_estudio else "#B00F37", font=texto)
            hoja.save(HOJAS / f"{cat}-{pag // (cols * filas) + 1}.jpg", quality=80, optimize=True)
    print("hojas en", HOJAS.relative_to(RAIZ), "·", sum(len(v) for v in por_cat.values()), "baldosas")


def main():
    args = sys.argv[1:]
    solo = set(args[args.index("--solo") + 1].lower().split(",")) if "--solo" in args else None
    ruta_exc = RAIZ / "data/vitrina.json"
    excepciones = json.loads(ruta_exc.read_text(encoding="utf-8")) if ruta_exc.exists() else {}
    if "--sin-fotos" not in args:
        from concurrent.futures import ProcessPoolExecutor

        lista = list(trabajos(solo))
        cajas = [tuple(c) if (c := excepciones.get(t[0], {}).get("caja")) else None for t in lista]
        fotos = json.loads((RAIZ / "data/fotos.json").read_text(encoding="utf-8"))
        nivel2 = [n for n, f in fotos.items() if f["nivel"] == 2 and (not solo or n in solo or n.split("-")[0] in solo)]
        with ProcessPoolExecutor() as procesos:
            pesos = list(procesos.map(hornear, lista, cajas, chunksize=4))
            pesos2 = list(procesos.map(avif_nivel2, nivel2, chunksize=4))
        de_estudio = sum(t[3] for t in lista)
        webp, avif = sum(p[0] for p in pesos), sum(p[1] for p in pesos)
        print(f"{len(lista)} recortes en la vitrina ({de_estudio} de estudio, {len(lista) - de_estudio} reales)")
        print(f"  WebP {webp / 2**20:.1f} MB · AVIF {avif / 2**20:.1f} MB ({avif / webp - 1:+.0%})")
        if pesos2:
            w2, a2 = sum(p[0] for p in pesos2), sum(p[1] for p in pesos2)
            print(f"{len(nivel2)} fotos de nivel 2 con su AVIF: WebP {w2 / 2**20:.1f} MB · AVIF {a2 / 2**20:.1f} MB ({a2 / w2 - 1:+.0%})")
    if "--hojas" in args:
        hojas()


if __name__ == "__main__":
    main()
