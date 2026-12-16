"""Convierte el catalogo crudo en los datos que usa el sitio.

Uso: python scripts/enriquecer.py
Entradas:
  data/catalogo-pdf.json  extraccion del PDF (scripts/extraer_catalogo.py)
  data/ajustes.json       correcciones a mano por referencia
  data/fotos.json         fotos tratadas (scripts/tratar_fotos.py), opcional
  data/fotos-estudio.json fotos de estudio revisadas (scripts/fotos_estudio.py), opcional
Salidas:
  data/productos.json     un registro por referencia
  data/categorias.json    categorias y subcategorias con conteos
Regla de precio al detal (decision 1 del PLAN): mayor x 1,45 redondeado hacia arriba al multiplo de $500.
"""
import json, re, unicodedata, collections
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MARGEN_DETAL_POR_CIEN = 145
REDONDEO = 500

CATEGORIAS = {
    "sombras": ("Sombras", [
        ("paletas", "Paletas de sombras", r"paleta|cofre|estuche|look guide|chicas|ferias|chef|face painting|kevin & coco animal"),
        ("glitter", "Glitter y sombras líquidas", r"glitter|l[ií]quida"),
        ("sombras", "Sombras", r"."),
    ]),
    "ojos": ("Ojos", [
        ("cejas", "Cejas", r"ceja|4 pelos|bet[uú]n|henna"),
        ("pestanas-postizas", "Pestañas postizas", r"pesta[ñn]as(?! *bioaqua)|pegante|pinza|protector de pesta"),
        ("pestaninas", "Pestañinas", r"pesta[ñn]ina|fortalecedor"),
        ("delineadores", "Delineadores", r"delineador|marcador"),
        ("lapices", "Lápices de ojos", r"l[aá]piz"),
        ("sombras-y-pigmentos", "Primers y pigmentos", r"primer|pigmento"),
        ("delineadores", "Delineadores", r"."),
    ]),
    "labios": ("Labios", [
        ("tintas", "Tintas", r"tinta"),
        ("voluminizadores", "Voluminizadores", r"voluminizador|plump"),
        ("balsamos", "Bálsamos e hidratantes", r"b[aá]lsamo|hidratante|humectante|exfoliante"),
        ("brillos", "Brillos y gloss", r"brillo|gloss|bombom|lip oil|lip ?oil"),
        ("labiales", "Labiales", r"."),
    ]),
    "rostro": ("Rostro", [
        ("contorno", "Contorno y bronzer", r"contorno|bronzer"),
        ("iluminadores", "Iluminadores", r"iluminador|polvo (de )?hadas|polvo hadas"),
        ("rubores", "Rubores", r"rubor"),
        ("correctores", "Correctores", r"corrector"),
        ("bases", "Bases", r"\bbase\b"),
        ("primers", "Primers", r"primer"),
        ("polvos", "Polvos", r"polvo"),
        ("bases", "Bases", r"."),
    ]),
    "cuidado-facial": ("Cuidado facial", [
        ("kits-de-cuidado", "Kits de cuidado facial", r"^kit|\bkit\b"),
        ("protector-solar", "Protector solar", r"protector|bloqueador|bronceador"),
        ("contorno-de-ojos", "Contorno de ojos", r"contorno (de )?ojo|contorno ojeras"),
        ("mascarillas", "Mascarillas y parches", r"mascarilla|velo|parche|col[aá]geno|sobre 3"),
        ("limpieza", "Limpieza y desmaquillantes", r"jab[oó]n|espuma|desmaquill|removedor maquillaje|toallas|micelar"),
        ("exfoliantes", "Exfoliantes", r"exfoliante"),
        ("cuerpo-y-manos", "Cuerpo y manos", r"manos|corporal|zona intima|depilatoria|aceite|perfume"),
        ("tonicos-y-brumas", "Tónicos, aguas y brumas", r"t[oó]nico|agua|bruma"),
        ("fijadores", "Fijadores de maquillaje", r"fijador"),
        ("cremas", "Cremas", r"^crema|^gel|despigmentante|^tratamiento"),
        ("sueros", "Sueros y séricos", r"suero|serum|vitamina c|esencia|hialur[oó]nico|primer"),
        ("cremas", "Cremas", r"."),
    ]),
    "brochas": ("Brochas", [
        ("limpieza-y-organizadores", "Limpieza y organizadores", r"escurridor|porta|shampoo"),
        ("brochas-sueltas", "Brochas sueltas", r"^brocha (?!x)"),
        ("sets-de-brochas", "Sets de brochas", r"."),
    ]),
    "accesorios": ("Accesorios", [
        ("pestanas-y-rizadores", "Rizadores", r"rizador|encrespador|separador"),
        ("unas", "Uñas", r"esmalte|manicure|cortau|lima"),
        ("esponjas-y-borlas", "Esponjas y borlas", r"pomo|beauty blender|borla|esponja|aplicadores"),
        ("cosmetiqueras", "Cosmetiqueras y organizadores", r"cosmetiquera|neceser|organizador|maleta|washbag|bolso|joyero"),
        ("espejos", "Espejos", r"espejo"),
        ("bisuteria", "Bisutería y gemas", r"topos|candonga|aretes|gemas"),
        ("herramientas-faciales", "Herramientas faciales", r"facial|extractor|guasha|roller|mascarilla|quita grasa|depilador|perfilador|tijeras|pañitos|tapete|limpia brochas|siliconada"),
        ("cabello", "Cabello", r"cepillo|balaca|diadema|scrunch|plancha|tapa ojos"),
        ("otros", "Termos y pijamas", r"."),
    ]),
    "ninas": ("Niñas", [("ninas", "Niñas", r".")]),
}
# Palabras con que la gente busca cada sección (el buscador no distingue tildes ni mayúsculas).
SINONIMOS = {
    "paletas": ["paleta de sombras", "eyeshadow", "sombras"],
    "glitter": ["escarcha", "brillantina", "sombra liquida"],
    "sombras": ["sombra de ojos", "eyeshadow"],
    "cejas": ["brow", "gel de cejas", "jabon de cejas", "tinte de cejas"],
    "pestanas-postizas": ["pestañas falsas", "pestañas postizas", "lashes", "pegante de pestañas"],
    "pestaninas": ["rimel", "rímel", "mascara de pestañas", "máscara de pestañas", "mascara"],
    "delineadores": ["eyeliner", "delineador liquido", "delineador de ojos"],
    "lapices": ["lapiz de ojos", "kohl", "delineador en lapiz"],
    "sombras-y-pigmentos": ["prebase de ojos", "primer de parpados", "pigmento"],
    "tintas": ["lip tint", "tinta de labios", "tint"],
    "voluminizadores": ["lip plumper", "voluminizador de labios", "plumper"],
    "balsamos": ["balsamo labial", "hidratante de labios", "lip balm", "protector labial"],
    "brillos": ["gloss", "lip gloss", "brillo labial", "lip oil"],
    "labiales": ["lipstick", "pintalabios", "labial mate", "labial matte"],
    "contorno": ["bronzer", "contour", "bronceador"],
    "iluminadores": ["highlighter", "iluminador", "polvo de hadas"],
    "rubores": ["blush", "colorete", "rubor"],
    "correctores": ["concealer", "corrector de ojeras"],
    "bases": ["foundation", "base de maquillaje", "bb cream"],
    "primers": ["prebase", "primer facial"],
    "polvos": ["polvo compacto", "polvo suelto", "powder", "polvo traslucido"],
    "kits-de-cuidado": ["rutina facial", "skincare", "kit facial", "regalo"],
    "protector-solar": ["bloqueador", "bloqueador solar", "sunblock", "fps", "spf"],
    "contorno-de-ojos": ["ojeras", "crema para ojeras", "eye cream"],
    "mascarillas": ["mascarilla facial", "sheet mask", "parches", "mascara facial"],
    "limpieza": ["limpiador facial", "jabon facial", "desmaquillante", "agua micelar"],
    "exfoliantes": ["exfoliante facial", "scrub"],
    "cuerpo-y-manos": ["crema de manos", "crema corporal", "depilatoria"],
    "tonicos-y-brumas": ["tonico", "agua de rosas", "bruma facial", "agua termal"],
    "fijadores": ["fijador de maquillaje", "setting spray", "spray fijador"],
    "cremas": ["crema facial", "hidratante facial", "moisturizer"],
    "sueros": ["serum", "sérum", "suero facial"],
    "limpieza-y-organizadores": ["limpia brochas", "porta brochas", "organizador"],
    "brochas-sueltas": ["brocha", "pincel"],
    "sets-de-brochas": ["kit de brochas", "set de brochas", "pinceles"],
    "pestanas-y-rizadores": ["encrespador", "rizador de pestañas", "curvador"],
    "unas": ["esmalte", "manicure", "cortauñas", "uñas"],
    "esponjas-y-borlas": ["esponja", "beauty blender", "pomo", "borla", "algodon"],
    "cosmetiqueras": ["neceser", "estuche", "bolso de maquillaje", "organizador"],
    "espejos": ["espejo de bolsillo"],
    "bisuteria": ["aretes", "candongas", "gemas", "joyas"],
    "herramientas-faciales": ["extractor", "guasha", "roller", "cepillo facial"],
    "cabello": ["balaca", "diadema", "cepillo de pelo", "plancha"],
    "otros": ["termo", "pijama"],
    "ninas": ["niña", "niñas", "infantil", "maquillaje para niñas", "morral"],
}
PREFIJO = {"S": "sombras", "P": "ojos", "L": "labios", "R": "rostro", "C": "cuidado-facial",
           "B": "brochas", "A": "accesorios", "N": "ninas", "T": None}

MARCAS = [
    ("Kevin & Coco", r"kevin\s*(&|y)?\s*coco"), ("Bioaqua", r"bio\s*a?qua"), ("Ushas", r"ushas"),
    ("Engol", r"engol"), ("MyK", r"\bmyk\b"), ("Igoodco", r"igoodco"), ("Raymar", r"raymar"),
    ("Ruby Rose", r"ruby\s*rose"), ("Miis", r"\bmiis\b"), ("Meis", r"\bmeis\b"), ("Trendy", r"trendy"),
    ("Karité", r"karite"), ("Elaya", r"elaya"), ("KB", r"\bkb\b"), ("Kiss Beauty", r"kii?ss beauty"),
    ("Catelrra", r"catelrra"), ("Prosa", r"prosa"), ("Warda", r"warda"), ("Chanleevi", r"chanleevi"),
    ("Paulis", r"paulis"), ("Rimocco", r"rimoc+o+"), ("Iman", r"\biman\b"), ("Onix", r"onix"),
    ("Danjia", r"danj?i?a\b"), ("Dolce Bella", r"dolce bella"), ("Lampiña", r"lampiña"), ("Bilu", r"bilu"),
    ("S.F.R Color", r"\bsfr\b"), ("Yabaolin", r"yabaolin"), ("Corina", r"corina"), ("Face Edition", r"face edition"),
    ("Febble", r"febble"), ("Secretos Egipcios", r"secretos egipcios"), ("Fantiluna", r"fantiluna"),
    ("Miss Rose", r"miss\s*rose"), ("Mocallure", r"moc+mallure"), ("Eco", r"\beco\b"), ("Mis Lara", r"mis lara"),
]

ARREGLOS = [
    (r"\bacido\b", "ácido"), (r"\bhialuronico\b", "hialurónico"), (r"\bbalsamo\b", "bálsamo"),
    (r"\bliquido\b", "líquido"), (r"\bliquida\b", "líquida"), (r"\blapiz\b", "lápiz"), (r"\barandanos\b", "arándanos"),
    (r"\bmarmol\b", "mármol"), (r"\bcol+ageno\b", "colágeno"), (r"\bbioqua\b", "Bioaqua"), (r"\bbioaqua\b", "Bioaqua"),
    (r"\bkiiss\b", "Kiss"), (r"\bspary\b", "Spray"), (r"\bprofesioanl\b", "profesional"), (r"\beyeshadown\b", "Eyeshadow"),
    (r"\brainbown\b", "Rainbow"), (r"\bautohadesivas\b", "autoadhesivas"), (r"\btras?lucido\b", "translúcido"),
    (r"\btranslucido\b", "translúcido"), (r"\bmouse\b", "mousse"), (r"\bmyk\b", "MyK"), (r"\bantifriz\b", "antifrizz"),
    (r"\brol on\b", "roll-on"), (r"\bsalic[ií]lico\b", "salicílico"), (r"\bcatelrra\b", "Catelrra"), (r"\bkb\b", "KB"),
    (r"\bmagnetico\b", "magnético"), (r"\baminoacidos\b", "aminoácidos"), (r"\bparpado\b", "párpado"),
    (r"\bleon\b", "León"), (r"\btrio\b", "trío"), (r"\bneon\b", "neón"), (r"\bantiacne\b", "antiacné"), (r"\bkarite\b", "Karité"),
    (r"\bx (\d+) ptos\b", r"x \1 productos"), (r"\bmini\b", "mini"), (r"\boilmiss\b", "Oil Miss"), (r"\bte verde\b", "té verde"),
    (r"\bgreen te\b", "Green Tea"), (r"\bah\b", "AH"), (r"\bph\b", "PH"), (r"\bbb\b", "BB"), (r"\b24h\b", "24H"),
    (r"\b24k\b", "24K"), (r"\bsfr\b", "SFR"), (r"\bv7\b", "V7"), (r"\bipad\b", "iPad"), (r"\bdia\b", "día"),
    (r"\bniña\b", "niña"), (r"\bpinceles\b", "pinceles"), (r"\bpaises\b", "países"), (r"\bcorazon\b", "corazón"),
]
MENORES = {"de", "del", "y", "o", "con", "para", "en", "a", "la", "las", "el", "los", "por", "sin", "x", "ml",
           "productos", "piezas", "unidades", "pares"}


def ceil_detal(mayor):
    # enteros, igual que lib/precios.ts: sin errores de coma flotante
    return -(-mayor * MARGEN_DETAL_POR_CIEN // (REDONDEO * 100)) * REDONDEO


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def nombre_bonito(s):
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\s*[*x×]\s*(\d+)", r" x \1", s, flags=re.I)  # "*6", "x6" -> "x 6"
    s = re.sub(r"(\d)\s*-\s*(\d)", r"\1 en \2", s) if re.search(r"\b\d-\d\b", s) else s
    s = s.replace(" – ", " y ").replace("–", "-")
    for patron, cambio in ARREGLOS:
        s = re.sub(patron, cambio, s, flags=re.I)
    palabras = []
    for i, p in enumerate(s.split(" ")):
        if any(c.isupper() for c in p[1:]) or re.match(r"^\d", p):
            palabras.append(p)  # MyK, KB, 24K, 3 en 1
        elif i > 0 and p.lower() in MENORES:
            palabras.append(p.lower())
        else:
            palabras.append(p[:1].upper() + p[1:].lower() if p.isupper() or p.islower() else p[:1].upper() + p[1:])
    s = " ".join(palabras)
    s = re.sub(r"\bAh\b", "AH", s)
    return s


def texto_notas(notas):
    """Une las lineas partidas del PDF en frases."""
    t = " ".join(notas)
    t = re.sub(r"(\w)- (\w)", r"\1\2", t)          # "propor- ciona"
    t = re.sub(r"\b(\w+) / (\w+)\b", r"\1 \2", t)
    t = re.sub(r"\s+", " ", t).strip(" •.:")
    t = t.replace("¡¡¡", "!").replace("¡¡", "!").replace("¡ ", "! ")
    if t and not t.endswith((".", "!", "?")):
        t += "."
    return t[:1].upper() + t[1:] if t else ""


def incluye_de(notas):
    t = " ".join(notas)
    m = re.search(r"incluye:?\s*(.+)", t, flags=re.I)
    if not m:
        m = re.search(r"contiene:\s*(.+?)(?:\.|$)", t, flags=re.I)
    if not m:
        return None
    partes = re.split(r"\s*[–•,-]\s*|\s+y\s+|\s*/\s*", m.group(1))
    limpias = [p.strip(" .•") for p in partes if 2 < len(p.strip(" .•")) < 40]
    return [p[:1].upper() + p[1:] for p in limpias] or None


def variantes_de(notas):
    t = " ".join(notas)
    m = re.search(r"disponible(?: tambi[eé]n)? en:?\s*([^.]+)", t, flags=re.I)
    if m:
        partes = re.split(r",\s*|\s+y\s+|\s*/\s*|\s*–\s*", m.group(1))
        partes = [p.strip(" .") for p in partes if p.strip(" .") and len(p) < 25]
        if len(partes) >= 2:
            return [p[:1].upper() + p[1:] for p in partes]
    return None


def subcategoria(cat, nombre):
    for s, _, patron in CATEGORIAS[cat][1]:
        if re.search(patron, nombre, flags=re.I):
            return s
    raise ValueError(nombre)


def main():
    crudo = json.loads((RAIZ / "data/catalogo-pdf.json").read_text(encoding="utf-8"))
    ajustes = json.loads((RAIZ / "data/ajustes.json").read_text(encoding="utf-8"))
    ruta_fotos = RAIZ / "data/fotos.json"
    fotos = json.loads(ruta_fotos.read_text(encoding="utf-8")) if ruta_fotos.exists() else {}
    ruta_estudio = RAIZ / "data/fotos-estudio.json"
    estudio = json.loads(ruta_estudio.read_text(encoding="utf-8")) if ruta_estudio.exists() else {}
    productos = []
    for p in crudo:
        aj = ajustes.get(p["ref"], {})
        nombre = aj.get("nombre") or nombre_bonito(p["nombre"])
        cat = aj.get("categoria") or PREFIJO[p["ref"][0]]
        sub = aj.get("subcategoria") or subcategoria(cat, nombre)
        notas = [] if aj.get("notasFuera") else p["notas"]
        marca = aj.get("marca")
        if marca is None:
            marca = next((m for m, patron in MARCAS if re.search(patron, p["nombre"], flags=re.I)), None)
        descripcion = aj["descripcion"] if "descripcion" in aj else texto_notas(notas)
        incluye = aj["incluye"] if "incluye" in aj else incluye_de(notas)
        if incluye and "descripcion" not in aj:
            descripcion = re.split(r"(?i)\s*(incluye|contiene):", descripcion)[0].strip()
            descripcion = descripcion if len(descripcion) > 3 else ""
        variantes = aj["variantes"] if "variantes" in aj else variantes_de(notas)
        es_kit = bool(re.search(r"\bkit\b|\bset\b|\bx \d|caja de lujo|\bcofre\b|incluye", nombre + " " + " ".join(notas), re.I)) or bool(incluye)
        mayor = p["precioMayor"]
        r = {
            "ref": p["ref"], "slug": f"{slug(nombre)}-{p['ref'].lower()}", "nombre": nombre,
            "nombreCatalogo": p["nombre"], "categoria": cat, "subcategoria": sub, "marca": marca,
            "precioMayor": mayor, "precioDetal": ceil_detal(mayor),
            "pagina": p["pagina"], "esKit": es_kit, "descripcion": descripcion,
        }
        if p.get("precioAntes"):
            r["oferta"] = {"mayorAntes": p["precioAntes"], "detalAntes": ceil_detal(p["precioAntes"])}
        if variantes:
            r["variantes"] = variantes
        if incluye:
            r["incluye"] = incluye
        if aj.get("promo"):
            r["promo"] = aj["promo"]
        r["fotos"] = []
        if estudio.get(p["ref"], {}).get("estado") == "aprobada":
            # recreación de estudio de la foto real (scripts/fotos_estudio.py); las reales van detrás
            base = f"/productos/{p['ref'].lower()}-estudio"
            r["fotos"].append({"origen": "estudio", "base": base, "ancho": 800, "alto": 1000, "nivel": 1, "estudio": True})
        for f in p["fotos"]:
            tratada = fotos.get(f["origen"].removesuffix(".webp"), {})
            r["fotos"].append({"origen": f["origen"], **{k: tratada[k] for k in ("base", "ancho", "alto", "nivel") if k in tratada}})
        productos.append(r)

    slugs = collections.Counter(x["slug"] for x in productos)
    assert all(c == 1 for c in slugs.values()), [s for s, c in slugs.items() if c > 1]
    (RAIZ / "data/productos.json").write_text(json.dumps(productos, ensure_ascii=False, indent=1), encoding="utf-8")

    cats = []
    for cslug, (cnombre, subs) in CATEGORIAS.items():
        de_cat = [x for x in productos if x["categoria"] == cslug]
        vistos, lista = set(), []
        for s, snombre, _ in subs:
            if s in vistos:
                continue
            vistos.add(s)
            n = sum(1 for x in de_cat if x["subcategoria"] == s)
            if n:
                lista.append({"slug": s, "nombre": snombre, "productos": n, "sinonimos": SINONIMOS.get(s, [])})
        cats.append({"slug": cslug, "nombre": cnombre, "productos": len(de_cat), "subcategorias": lista})
    (RAIZ / "data/categorias.json").write_text(json.dumps(cats, ensure_ascii=False, indent=1), encoding="utf-8")

    faltan = [x["slug"] for c in cats for x in c["subcategorias"] if not x["sinonimos"]]
    assert not faltan, f"subcategorías sin sinónimos: {faltan}"
    print(len(productos), "productos ·", sum(1 for x in productos if x["marca"]), "con marca ·",
          sum(1 for x in productos if x.get("variantes")), "con variantes ·", sum(1 for x in productos if x["esKit"]), "kits ·",
          sum(1 for x in productos if x.get("oferta")), "ofertas")
    for c in cats:
        print(f"  {c['nombre']} ({c['productos']}): " + ", ".join(f"{s['nombre']} {s['productos']}" for s in c["subcategorias"]))


if __name__ == "__main__":
    main()
