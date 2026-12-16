"""Orden de trabajo de las fotos de estudio (PLAN-R8 §A): escribe data/fotos-plan.json.

Uso: python scripts/plan_fotos.py [--entradas]
  --entradas  además copia la foto principal de cada referencia pendiente a
              research/estudio/entrada/<REF>.png (lo que se sube a ChatGPT).

Prioridad 1: lo que sale en la portada, /ofertas y /kits (todas las referencias citadas en
lib/portada.ts y lib/kits.ts, más las que tienen oferta) y las 8 primeras de cada categoría en el
orden del catálogo. Prioridad 2: el resto cuya foto principal es de nivel 2 (fondo casero).
Prioridad 3: el resto.

El estado de cada referencia sale de data/fotos-estudio.json (aprobada / descartada / directa) y de
data/fotos-plan.json si ya existe (se conservan el estado, la nota y el punto de parada). Las tandas
son de 25 en el orden de prioridad, sin contar las que ya están resueltas.
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PLAN = RAIZ / "data/fotos-plan.json"
TANDA = 25
PRIMERAS = 8
# Una descartada ya gastó su reintento: se queda la real y no vuelve a la cola.
RESUELTAS = {"aprobada", "directa", "descartada"}

PROMPT = (
    "Recreate this exact product as a professional e-commerce studio packshot. Keep the packaging, shape, "
    "colors, proportions and every printed word exactly as in the photo; do not invent, translate or redraw "
    "text. Remove hands, table, cloth and props. Front three-quarter view, product upright and whole in frame, "
    "transparent background, soft contact shadow only. /STUDIO /SOFTLIGHTING /ULTRAREALISTIC /4K — no extra "
    "objects, no watermark, no added logos."
)
PROMPT_KIT = "Keep all {n} items, same arrangement order."


def refs_en(ruta: Path) -> list[str]:
    return re.findall(r"[\"']([A-Z]\d{3})[\"']", ruta.read_text(encoding="utf-8"))


def main():
    productos = json.loads((RAIZ / "data/productos.json").read_text(encoding="utf-8"))
    categorias = json.loads((RAIZ / "data/categorias.json").read_text(encoding="utf-8"))
    estudio = json.loads((RAIZ / "data/fotos-estudio.json").read_text(encoding="utf-8"))
    previo = json.loads(PLAN.read_text(encoding="utf-8")) if PLAN.exists() else {}
    antes = {x["ref"]: x for x in previo.get("refs", [])}
    por_ref = {p["ref"]: p for p in productos}

    motivos: dict[str, list[str]] = {}

    def marcar(ref: str, motivo: str):
        if ref in por_ref and motivo not in motivos.setdefault(ref, []):
            motivos[ref].append(motivo)

    for r in refs_en(RAIZ / "lib/portada.ts"):
        marcar(r, "portada")
    for r in refs_en(RAIZ / "lib/kits.ts"):
        marcar(r, "kits")
    for p in productos:
        if p.get("oferta") or p.get("promo"):
            marcar(p["ref"], "ofertas")
    for c in categorias:
        for p in [x for x in productos if x["categoria"] == c["slug"]][:PRIMERAS]:
            marcar(p["ref"], f"primeras de {c['slug']}")

    def foto_real(p):
        return next((f for f in p["fotos"] if not f.get("estudio")), None)

    filas = []
    for i, p in enumerate(productos):
        real = foto_real(p)
        if p["ref"] in motivos:
            prio = 1
        elif real and real.get("nivel") == 2:
            prio = 2
        else:
            prio = 3
        rev = estudio.get(p["ref"], {})
        prev = antes.get(p["ref"], {})
        estado = rev.get("estado") or prev.get("estado") or "pendiente"
        fila = {
            "ref": p["ref"],
            "nombre": p["nombre"],
            "categoria": p["categoria"],
            "prioridad": prio,
            "motivo": motivos.get(p["ref"], []),
            "nivel": real.get("nivel") if real else None,
            "foto": real["origen"] if real else None,
            "kit": bool(p.get("esKit")),
            "estado": estado,
        }
        nota = rev.get("nota") or prev.get("nota")
        if nota:
            fila["nota"] = nota
        if prev.get("intentos"):
            fila["intentos"] = prev["intentos"]
        # dentro de la prioridad 1 van antes las que salen en portada, ofertas y kits
        vitrina = 0 if any(not m.startswith("primeras") for m in fila["motivo"]) else 1
        filas.append(((prio, vitrina), i, fila))

    filas.sort(key=lambda x: (x[0], x[1]))
    lista = [f for _, _, f in filas]
    n = 0
    for f in lista:
        if f["estado"] in RESUELTAS or not f["foto"]:
            continue
        f["tanda"] = n // TANDA + 1
        n += 1

    cuenta = {}
    for f in lista:
        cuenta[f["estado"]] = cuenta.get(f["estado"], 0) + 1
    plan = {
        "actualizado": date.today().isoformat(),
        "nota": "Generado por scripts/plan_fotos.py. Estados: pendiente, aprobada (estudio montada), "
        "descartada (se queda la real), directa (la del catálogo ya está bien, sin regenerar).",
        "prompt": PROMPT,
        "prompt_kit": PROMPT_KIT,
        "parada": previo.get("parada"),
        "cuenta": dict(sorted(cuenta.items())),
        "prioridades": {str(k): sum(1 for f in lista if f["prioridad"] == k) for k in (1, 2, 3)},
        "refs": lista,
    }
    PLAN.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(lista)} referencias · prioridades {plan['prioridades']} · estados {plan['cuenta']} · "
          f"{n} por hacer en {(n + TANDA - 1) // TANDA} tandas")

    if "--entradas" in sys.argv:
        from PIL import Image

        entrada = RAIZ / "research/estudio/entrada"
        entrada.mkdir(parents=True, exist_ok=True)
        hechas = 0
        for f in lista:
            destino = entrada / f"{f['ref']}.png"
            if "tanda" not in f or destino.exists():
                continue
            crudo = RAIZ / "research/fotos-pdf" / f["foto"]
            if crudo.exists():
                Image.open(crudo).convert("RGB").save(destino)
                hechas += 1
        print(f"{hechas} fotos de entrada nuevas en research/estudio/entrada")


if __name__ == "__main__":
    main()
