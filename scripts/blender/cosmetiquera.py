"""La cosmetiquera YK: estuche rígido que se abre (PLAN-REDISENO §5.2), Blender 5.2 + Cycles.

  blender -b -P scripts/blender/cosmetiquera.py -- prueba [--paso 6] [--muestras 24]
  blender -b -P scripts/blender/cosmetiquera.py -- secuencia [--muestras 160]
  blender -b -P scripts/blender/cosmetiquera.py -- poster [--muestras 256]

Unidad: 1 = 1 cm. Misma familia que el labial (scripts/blender/labial.py): laca ciruela con laca
transparente encima, oro rosa en bisagras, broche y asa, el beso del logo en oro rosa al frente;
por dentro, terciopelo frambuesa. Es un objeto de la marca, no un producto:
no lleva precio. De la boca abierta suben, en la página, los recortes del primer kit (HTML).

Además de los PNG deja `boca.json`: dónde cae, en el último fotograma, el borde de la boca
(fracciones del cuadro), para que la página recorte los productos justo detrás del frente.
"""
import json
import math
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
import estudio as E  # noqa: E402
import labial as L  # noqa: E402

RAIZ = E.RAIZ
SALIDA = os.path.join(RAIZ, "assets", "render", "cosmetiquera")

# Medidas (cm)
ANCHO, FONDO, ALTO = 22.0, 13.0, 14.0
RADIO = 1.4
Z_CORTE = 10.5  # aquí se separan base y tapa
PARED = 0.5
APERTURA = -104  # grados de la tapa abierta

ANCHO_CUADRO, ALTO_CUADRO = 1000, 1100
TOTAL = 48
GRADOS = math.radians


def materiales():
    m = L.materiales()  # laca, cepillado, pulido, bala, sello
    m["terciopelo"] = E.principled(
        "Terciopelo frambuesa", L.lineal("#8A0C33"), 0.9, 0.0,
        **{"Sheen Weight": 1.0, "Sheen Roughness": 0.35, "Sheen Tint": (1.0, 0.72, 0.8, 1.0)},
    )
    # Grano fino de pelo: sin él el terciopelo se veía como plástico mate.
    nt = m["terciopelo"].node_tree
    pr = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    ruido = nt.nodes.new("ShaderNodeTexNoise")
    ruido.inputs["Scale"].default_value = 90.0
    ruido.inputs["Detail"].default_value = 8.0
    relieve = nt.nodes.new("ShaderNodeBump")
    relieve.inputs["Strength"].default_value = 0.18
    relieve.inputs["Distance"].default_value = 0.02
    nt.links.new(ruido.outputs["Fac"], relieve.inputs["Height"])
    nt.links.new(relieve.outputs["Normal"], pr.inputs["Normal"])
    # La laca del labial con la capa un poco más mate: vista desde arriba, la tapa reflejaba las
    # tiras del techo del HDRI como bandas grises.
    m["laca"] = E.principled(
        "Laca estuche", L.lineal("#3A1226"), 0.34, 0.0,
        **{"Coat Weight": 1.0, "Coat Roughness": 0.1, "Coat IOR": 1.5},
    )
    return m


def cascaron(nombre, m, quedar):
    """Media caja redondeada (base o tapa) con pared: laca por fuera, terciopelo por dentro y el
    canto en oro rosa."""
    o = E.caja_redondeada(nombre, (ANCHO, FONDO, ALTO), RADIO, segmentos=10)
    o.location.z = ALTO / 2
    E.activar(o)
    bpy.ops.object.transform_apply(location=True)
    E.cortar(o, Z_CORTE, quedar=quedar, rellenar=False)
    E.asignar(o, m["laca"], m["terciopelo"], m["pulido"])
    s = o.modifiers.new("Pared", "SOLIDIFY")
    s.thickness = PARED
    s.offset = -1
    s.use_even_offset = True
    s.use_rim = True
    s.material_offset = 1
    s.material_offset_rim = 2
    bpy.ops.object.modifier_apply(modifier=s.name)
    E.suave(o, 50)
    return o


def pieza(nombre, dims, pos, mat, radio=0.12):
    o = E.caja_redondeada(nombre, dims, radio, segmentos=4)
    o.location = pos
    E.asignar(o, mat)
    return o


def sello_frente(m):
    """El beso del logo en oro rosa sobre el frente de la base (UV directa a la máscara)."""
    ancho = 7.4
    alto = ancho * 870 / 1024  # assets/texturas/beso-sello.png
    bpy.ops.mesh.primitive_plane_add(size=1)
    o = bpy.context.object
    o.name = "Sello"
    o.scale = (ancho, alto, 1)
    o.rotation_euler = (GRADOS(90), 0, 0)  # el plano mira hacia -y (al frente)
    o.location = (0, -FONDO / 2 - 0.004, 4.7)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    E.asignar(o, m["sello"])
    return o


def asa(m):
    """Asa en arco sobre la tapa, en laca, con dos pies de oro rosa."""
    bpy.ops.mesh.primitive_torus_add(major_radius=3.6, minor_radius=0.42, major_segments=96, minor_segments=24)
    o = bpy.context.object
    o.name = "Asa"
    o.rotation_euler = (GRADOS(90), 0, 0)
    bpy.ops.object.transform_apply(rotation=True)
    E.cortar(o, 0.0, quedar="arriba", rellenar=False)
    o.scale = (1, 1, 0.62)
    o.location = (0, 0, ALTO - 0.15)
    bpy.ops.object.transform_apply(location=True, scale=True)
    E.suave(o, 60)
    E.asignar(o, m["laca"])
    pies = [pieza(f"Pie asa {i}", (1.3, 1.1, 0.5), (x, 0, ALTO + 0.1), m["pulido"], 0.2) for i, x in enumerate((-3.6, 3.6))]
    return [o, *pies]


def construir():
    E.limpiar()
    m = materiales()
    base = cascaron("Base", m, "abajo")
    tapa = cascaron("Tapa", m, "arriba")

    # Por dentro, la tapa es terciopelo como la base: de fondo para los productos que suben.
    piezas_tapa = asa(m)
    # Broche: placa en la base y lengüeta en la tapa; bisagras atrás.
    piezas_base = [
        pieza("Broche", (2.6, 0.45, 1.5), (0, -FONDO / 2 - 0.12, Z_CORTE - 0.95), m["pulido"]),
        sello_frente(m),
    ]
    piezas_tapa.append(pieza("Lengüeta", (1.8, 0.4, 1.1), (0, -FONDO / 2 - 0.1, Z_CORTE + 0.5), m["cepillado"]))
    for x in (-6.5, 6.5):
        piezas_base.append(pieza(f"Bisagra {x}", (2.2, 0.5, 0.7), (x, FONDO / 2 + 0.1, Z_CORTE - 0.3), m["cepillado"]))

    conjunto = E.vacio("Conjunto")
    # La tapa gira sobre el borde de atrás de la boca.
    bpy.context.scene.cursor.location = (0, FONDO / 2, Z_CORTE)
    E.activar(tapa)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    for o in piezas_tapa:
        E.activar(o)
        o.parent = tapa
        o.matrix_parent_inverse = tapa.matrix_world.inverted()
    for o in [base, tapa, *piezas_base]:
        o.parent = conjunto
    return m, conjunto, tapa


def boca():
    """Esquinas de la boca (borde de arriba de la base), en la escena."""
    x, y = ANCHO / 2 - RADIO * 0.6, FONDO / 2 - RADIO * 0.6
    return {"frente_izq": (-x, -y, Z_CORTE), "frente_der": (x, -y, Z_CORTE), "fondo_izq": (-x, y, Z_CORTE), "fondo_der": (x, y, Z_CORTE)}


def animar():
    """Gira un poco cerrada (1-24) mientras la tapa se abre (8-36) y queda quieta hasta el 48: los
    productos suben cuando la boca ya no se mueve."""
    m, conjunto, tapa = construir()
    E.clave(conjunto, 1, rotation_euler=(0, 0, GRADOS(-30)))
    E.clave(conjunto, 24, rotation_euler=(0, 0, GRADOS(-16)))
    E.clave(tapa, 1, rotation_euler=(0, 0, 0))
    E.clave(tapa, 8, rotation_euler=(0, 0, 0))
    E.clave(tapa, 36, rotation_euler=(GRADOS(APERTURA), 0, 0))
    E.clave(tapa, TOTAL, rotation_euler=(GRADOS(APERTURA), 0, 0))
    E.suavizar_claves([conjunto, tapa])
    return conjunto


def luces():
    L.mundo_reflejos(fuerza=0.7, ambiente=0.4)
    E.luz_area("Clave", (-70, -75, 90), (0, 0, 8), 60000, (80, 100))
    for luz in (
        E.luz_area("Tira I", (-60, 20, 30), (0, 0, 8), 22000, (10, 120), color=(1.0, 0.93, 0.88)),
        E.luz_area("Tira D", (62, 10, 34), (0, 0, 8), 26000, (10, 120), color=(1.0, 0.96, 0.95)),
        E.luz_area("Contra", (0, 90, 70), (0, 0, 10), 18000, (100, 30)),
        E.luz_area("Relleno", (45, -90, 20), (0, 0, 8), 7000, (80, 80)),
        # Desde arriba: ilumina el terciopelo de adentro y el espejo de la tapa.
        E.luz_area("Cenital", (0, -10, 110), (0, 0, 6), 16000, (60, 40)),
    ):
        L.sin_sombra(luz)


def camara():
    return E.camara((-22, -74, 46), (0.6, 1.5, 10.2), focal=66)


def escena(muestras, ancho, alto):
    luces()
    L.suelo()
    E.motor(muestras=muestras, ancho=ancho, alto=alto)
    bpy.context.scene.cycles.sample_clamp_indirect = 6
    return camara()


def guardar_boca(cam, carpeta):
    s = bpy.context.scene
    s.frame_set(TOTAL)
    puntos = {}
    for k, p in boca().items():
        w = bpy.data.objects["Conjunto"].matrix_world @ Vector(p)
        v = world_to_camera_view(s, cam, w)
        puntos[k] = [round(v.x, 4), round(1 - v.y, 4)]
    with open(os.path.join(carpeta, "boca.json"), "w", encoding="utf-8") as f:
        json.dump(puntos, f)
    print("boca", puntos)


def secuencia(carpeta, muestras, ancho, alto, paso=1):
    animar()
    cam = escena(muestras, ancho, alto)
    s = bpy.context.scene
    guardar_boca(cam, os.path.dirname(carpeta.rstrip("/\\")))
    s.frame_start, s.frame_end, s.frame_step = 1, TOTAL, paso
    s.render.filepath = os.path.join(carpeta, "")
    bpy.ops.render.render(animation=True)


def poster(carpeta, muestras):
    """La cosmetiquera abierta (el último fotograma) para el celular y «reducir movimiento»."""
    animar()
    cam = escena(muestras, 800, round(800 * ALTO_CUADRO / ANCHO_CUADRO))
    s = bpy.context.scene
    s.frame_set(TOTAL)
    guardar_boca(cam, os.path.dirname(carpeta.rstrip("/\\")))
    s.render.filepath = os.path.join(carpeta, "abierta.png")
    bpy.ops.render.render(write_still=True)


def main():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    modo = args[0] if args else "prueba"

    def opcion(nombre, defecto):
        return type(defecto)(args[args.index(nombre) + 1]) if nombre in args else defecto

    if modo == "prueba":
        carpeta = os.path.join(SALIDA, "prueba")
        os.makedirs(carpeta, exist_ok=True)
        secuencia(carpeta, opcion("--muestras", 24), ANCHO_CUADRO // 2, ALTO_CUADRO // 2, paso=opcion("--paso", 6))
    elif modo == "secuencia":
        carpeta = os.path.join(SALIDA, "l")
        os.makedirs(carpeta, exist_ok=True)
        secuencia(carpeta, opcion("--muestras", 160), ANCHO_CUADRO, ALTO_CUADRO)
    elif modo == "poster":
        carpeta = os.path.join(SALIDA, "posters")
        os.makedirs(carpeta, exist_ok=True)
        poster(carpeta, opcion("--muestras", 256))


if __name__ == "__main__":
    main()
