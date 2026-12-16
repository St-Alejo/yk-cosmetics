"""El labial YK: modelo por código, materiales de estudio y render (Blender 5.2 + Cycles).

  blender -b -P scripts/blender/labial.py -- foto [salida.png] [--muestras 256] [--lado 1200]
  blender -b -P scripts/blender/labial.py -- glb [salida.glb]

Unidad: 1 = 1 cm. Estuche lacado en ciruela de la marca (#1C1014) con laca transparente encima,
anillo de oro rosa cepillado, funda pulida, bala frambuesa (#D81445) con corte en bisel y el beso del
logo estampado en oro rosa sobre la tapa (las letras «yk» dejan ver la laca). Es un objeto de la
marca, no un producto del catálogo: no lleva tono ni precio.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
import estudio as E  # noqa: E402

RAIZ = E.RAIZ
MASCARA = os.path.join(RAIZ, "assets", "texturas", "beso-sello.png")

# Medidas (cm)
R_BASE = 1.0
ALTO_BASE = 4.6
ALTO_ANILLO = 0.55
Z_ANILLO = ALTO_BASE + ALTO_ANILLO  # 5.15: aquí asienta la tapa
R_FUNDA = 0.80
ALTO_FUNDA = 1.5
R_BALA = 0.62
R_TAPA = 1.04
ALTO_TAPA = 4.2
BALA_ABAJO = 0.0  # desplazamiento de la bala: 0 guardada, ~1.6 afuera


def lineal(hex_):
    h = hex_.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out)


# --- Materiales -------------------------------------------------------------------------------

def materiales():
    laca = E.principled(
        "Laca ciruela", lineal("#3A1226"), 0.3, 0.0,
        **{"Coat Weight": 1.0, "Coat Roughness": 0.035, "Coat IOR": 1.5},
    )
    oro = lineal("#DA9A82")
    cepillado = E.principled("Oro rosa cepillado", oro, 0.26, 1.0, **{"Anisotropic": 0.65})
    pulido = E.principled("Oro rosa pulido", oro, 0.1, 1.0)
    bala = E.principled(
        "Bala frambuesa", lineal("#D4004A"), 0.36, 0.0,
        **{"Subsurface Weight": 0.08, "Subsurface Radius": (1.0, 0.2, 0.2), "Subsurface Scale": 0.04},
    )
    sello = E.principled("Sello oro rosa", oro, 0.09, 1.0)
    # El sello usa el alfa de la máscara (beso con «yk» calado) y un relieve mínimo en el borde.
    nt = sello.node_tree
    p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    img = nt.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(MASCARA, check_existing=True)
    img.extension = "CLIP"
    nt.links.new(img.outputs["Alpha"], p.inputs["Alpha"])
    relieve = nt.nodes.new("ShaderNodeBump")
    relieve.inputs["Distance"].default_value = 0.004
    relieve.inputs["Strength"].default_value = 0.6
    nt.links.new(img.outputs["Alpha"], relieve.inputs["Height"])
    nt.links.new(relieve.outputs["Normal"], p.inputs["Normal"])
    try:
        sello.blend_method = "CLIP"
    except (AttributeError, TypeError):
        pass
    try:
        sello.surface_render_method = "DITHERED"
    except (AttributeError, TypeError):
        pass
    return {"laca": laca, "cepillado": cepillado, "pulido": pulido, "bala": bala, "sello": sello}


# --- Geometría --------------------------------------------------------------------------------

def cilindro(nombre, radio, alto, z0, tapas="NGON", lados=128):
    bpy.ops.mesh.primitive_cylinder_add(vertices=lados, radius=radio, depth=alto, location=(0, 0, z0 + alto / 2), end_fill_type=tapas)
    o = bpy.context.object
    o.name = nombre
    bpy.ops.object.transform_apply(location=True)
    return o


def biselar(o, ancho, segmentos=6, angulo=30):
    E.activar(o)
    b = o.modifiers.new("Bisel", "BEVEL")
    b.width = ancho
    b.segments = segmentos
    b.limit_method = "ANGLE"
    b.angle_limit = math.radians(angulo)
    b.harden_normals = False
    bpy.ops.object.modifier_apply(modifier=b.name)
    E.suave(o, 50)


def engrosar(o, grosor):
    E.activar(o)
    s = o.modifiers.new("Grosor", "SOLIDIFY")
    s.thickness = grosor
    s.offset = -1
    s.use_even_offset = True
    bpy.ops.object.modifier_apply(modifier=s.name)


def quitar_cara(o, z):
    """Borra la tapa plana a la altura z (deja el tubo abierto por ese lado)."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    caras = [f for f in bm.faces if all(abs(v.co.z - z) < 1e-4 for v in f.verts) and len(f.verts) > 4]
    bmesh.ops.delete(bm, geom=caras, context="FACES_ONLY")
    bm.to_mesh(o.data)
    bm.free()


def bala(m):
    alto = 2.5
    o = cilindro("Bala", R_BALA, alto, 4.9, lados=128)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    # Corte en bisel: el plano mira a la cámara (−Y) y hacia arriba, a 52° de la horizontal.
    ang = math.radians(52)
    normal = Vector((0, -math.sin(ang), math.cos(ang)))
    centro = Vector((0, 0, 4.9 + alto - 0.55))
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=centro, plane_no=normal, clear_outer=True)
    bordes = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    bmesh.ops.holes_fill(bm, edges=bordes, sides=0)
    # Bisel ancho en el borde del corte: la punta queda redondeada, como una bala estrenada.
    bm.edges.ensure_lookup_table()
    borde = [e for e in bm.edges if all(abs((v.co - centro).dot(normal)) < 1e-3 for v in e.verts)]
    bmesh.ops.bevel(bm, geom=borde, offset=0.16, offset_type="OFFSET", segments=10, profile=0.5, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(o.data)
    bm.free()
    biselar(o, 0.04, 4, 60)
    E.asignar(o, m["bala"])
    return o


def sello_en_tapa(m, z_centro):
    """Malla curva pegada a la tapa con el beso del logo (UV directa a la máscara)."""
    ancho_arco = 1.62  # cm sobre la superficie
    proporcion = 870 / 1024  # assets/texturas/beso-sello.png
    alto = ancho_arco * proporcion
    r = R_TAPA + 0.0025
    span = ancho_arco / r
    nu, nv = 64, 40
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    verts = []
    for j in range(nv + 1):
        fila = []
        for i in range(nu + 1):
            u = i / nu
            phi = (u - 0.5) * span
            fila.append(bm.verts.new((r * math.sin(phi), -r * math.cos(phi), z_centro + (j / nv - 0.5) * alto)))
        verts.append(fila)
    for j in range(nv):
        for i in range(nu):
            f = bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
            for loop, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                loop[uv].uv = (a / nu, b / nv)
    malla = bpy.data.meshes.new("Sello")
    bm.to_mesh(malla)
    bm.free()
    o = bpy.data.objects.new("Sello", malla)
    bpy.context.scene.collection.objects.link(o)
    for p in malla.polygons:
        p.use_smooth = True
    E.asignar(o, m["sello"])
    return o


def tapa(m):
    z0 = Z_ANILLO
    o = cilindro("Tapa", R_TAPA, ALTO_TAPA, z0)
    quitar_cara(o, z0)
    engrosar(o, 0.07)
    biselar(o, 0.06, 6, 30)
    E.asignar(o, m["laca"])
    s = sello_en_tapa(m, z0 + ALTO_TAPA * 0.5)
    # Un solo objeto con dos materiales: la tapa se mueve entera.
    E.activar(o)
    s.select_set(True)
    bpy.ops.object.join()
    o.name = "Tapa"
    # Origen en el borde inferior, para levantarla y girarla desde ahí.
    bpy.context.scene.cursor.location = (0, 0, z0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return o


def labial(m):
    base = cilindro("Base", R_BASE, ALTO_BASE, 0.0)
    biselar(base, 0.06, 6)
    E.asignar(base, m["laca"])

    anillo = cilindro("Anillo", R_BASE, ALTO_ANILLO, ALTO_BASE)
    biselar(anillo, 0.03, 4)
    E.asignar(anillo, m["cepillado"])

    funda = cilindro("Funda", R_FUNDA, ALTO_FUNDA, Z_ANILLO, tapas="NOTHING")
    engrosar(funda, 0.05)
    biselar(funda, 0.018, 3, 40)
    E.asignar(funda, m["pulido"])

    b = bala(m)
    pivote = E.vacio("Labial")
    for o in (base, anillo, funda, b):
        o.parent = pivote
    return pivote, b


def construir():
    E.limpiar()
    m = materiales()
    pivote, b = labial(m)
    t = tapa(m)
    return m, pivote, b, t


def suelo():
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0))
    s = bpy.context.object
    s.name = "Suelo"
    s.is_shadow_catcher = True
    return s


def luces():
    mundo_reflejos()
    E.luz_area("Clave", (-26, -30, 30), (0, 0, 5), 9000, (30, 40))
    # Las tiras y el relleno solo dan brillo: sin sombra, así el suelo recibe una sola sombra de
    # contacto (la de la clave) y no rayas largas.
    for luz in (
        E.luz_area("Tira I", (-22, 8, 8), (0, 0, 5), 4500, (4, 50), color=(1.0, 0.93, 0.88)),
        E.luz_area("Tira D", (24, 4, 10), (0, 0, 5), 5500, (4, 50), color=(1.0, 0.96, 0.95)),
        E.luz_area("Contra", (0, 34, 22), (0, 0, 5), 3500, (40, 10)),
        E.luz_area("Relleno", (16, -34, 2), (0, 0, 5), 900, (30, 30)),
        # Caja blanda junto a la cámara: ilumina la cara en bisel cuando el labial se acerca al lente.
        E.luz_area("Frontal", (6, -78, 20), (-2, -40, 8), 1600, (40, 40)),
    ):
        sin_sombra(luz)


def mundo_reflejos(nombre="studio_small_09", fuerza=0.6, giro=140, ambiente=0.35):
    """El HDRI de estudio solo en los reflejos (rayos brillantes y de cámara); para la luz difusa,
    un ambiente parejo. Así el suelo no recibe las sombras largas de las ventanas del HDRI y queda
    solo la sombra de contacto de la clave."""
    E.mundo(nombre, fuerza=fuerza, giro=math.radians(giro))
    nt = bpy.context.scene.world.node_tree
    hdri = next(n for n in nt.nodes if n.type == "BACKGROUND")
    salida = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
    parejo = nt.nodes.new("ShaderNodeBackground")
    parejo.inputs["Color"].default_value = (1.0, 0.97, 0.96, 1)
    parejo.inputs["Strength"].default_value = ambiente
    camino = nt.nodes.new("ShaderNodeLightPath")
    cual = nt.nodes.new("ShaderNodeMath")
    cual.operation = "MAXIMUM"
    nt.links.new(camino.outputs["Is Glossy Ray"], cual.inputs[0])
    nt.links.new(camino.outputs["Is Camera Ray"], cual.inputs[1])
    mezcla = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(cual.outputs["Value"], mezcla.inputs["Fac"])
    nt.links.new(parejo.outputs["Background"], mezcla.inputs[1])
    nt.links.new(hdri.outputs["Background"], mezcla.inputs[2])
    nt.links.new(mezcla.outputs["Shader"], salida.inputs["Surface"])


def sin_sombra(luz):
    for objetivo, prop in ((luz.data, "use_shadow"), (getattr(luz.data, "cycles", None), "cast_shadow")):
        if objetivo is not None and hasattr(objetivo, prop):
            setattr(objetivo, prop, False)
    if hasattr(luz, "visible_shadow"):
        luz.visible_shadow = False


def foto(salida, muestras, lado):
    m, pivote, b, t = construir()
    # Pose de la foto: destapado, bala afuera y la tapa de pie al lado, con el beso a la cámara.
    b.location.z += 1.55
    pivote.rotation_euler = (0, 0, math.radians(-28))
    t.location = (2.75, 1.2, 0.0)
    t.rotation_euler = (0, 0, math.radians(8))
    suelo()
    luces()
    E.motor(muestras=muestras, ancho=lado, alto=lado)
    bpy.context.scene.cycles.sample_clamp_indirect = 6  # sin motas en la sombra del suelo
    E.camara((-1.5, -42, 12), (1.2, 0, 4.3), focal=85)
    bpy.context.scene.render.filepath = salida
    bpy.ops.render.render(write_still=True)


def glb(salida):
    m, pivote, b, t = construir()
    b.location.z += 1.55
    pivote.rotation_euler = (0, 0, math.radians(-28))
    t.location = (2.75, 1.2, 0.0)
    t.rotation_euler = (0, 0, math.radians(8))
    bpy.ops.export_scene.gltf(filepath=salida, export_format="GLB", export_apply=True, export_yup=True, export_cameras=False, export_lights=False)


# --- Escena «El beso» (PLAN-REDISENO §5.1): 72 fotogramas, el scroll elige cuál se ve ----------

TOTAL = 72
GRADOS = math.radians


def animar():
    """Gira cerrado (1-20), se destapa (20-36), sube la bala (36-50), se inclina y viene hacia la
    cámara (50-72) hasta que la cara en bisel queda frente al lente, a la derecha del cuadro. La tapa
    sale por arriba; el beso del logo lo pone la página."""
    m, pivote, b, t = construir()
    conjunto = E.vacio("Conjunto")
    pivote.parent = conjunto
    t.parent = conjunto  # la tapa estaba en (0, 0, Z_ANILLO): sigue igual en local
    z_tapa = t.location.z

    E.clave(conjunto, 1, rotation_euler=(0, 0, GRADOS(-70)), location=(0, 0, 0))
    E.clave(conjunto, 20, rotation_euler=(0, 0, GRADOS(12)))
    E.clave(conjunto, 50, rotation_euler=(0, 0, 0), location=(0, 0, 0))
    # A 36° de inclinación el bisel (52°) mira al lente; la punta queda a ~18 cm de la cámara.
    E.clave(conjunto, 72, rotation_euler=(GRADOS(36), 0, 0), location=(-2.18, -42.9, 2.73))

    E.clave(t, 1, location=(0, 0, z_tapa), rotation_euler=(0, 0, 0))
    E.clave(t, 20, location=(0, 0, z_tapa), rotation_euler=(0, 0, 0))
    E.clave(t, 26, location=(0, 0, z_tapa + 2.1), rotation_euler=(0, 0, 0))
    E.clave(t, 36, location=(3.2, 2.5, z_tapa + 17), rotation_euler=(0, GRADOS(18), 0))

    z_bala = b.location.z
    E.clave(b, 1, location=(0, 0, z_bala - 0.6))
    E.clave(b, 36, location=(0, 0, z_bala - 0.6))
    E.clave(b, 50, location=(0, 0, z_bala + 1.55))
    E.clave(b, 72, location=(0, 0, z_bala + 1.55))

    E.suavizar_claves([conjunto, t, b])
    # Foco en la punta de la bala, que es lo que viene hacia la cámara.
    punta = E.vacio("Punta", (0, -0.2, 7.2))
    punta.parent = b
    return conjunto, punta


def camara_escena(punta, ancho, alto):
    # El labial queda a la derecha (~62 % del ancho): a la izquierda van las frases.
    cam = E.camara((-3.0, -66, 11.5), (-3.35, 0, 4.4), focal=85)
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = punta
    cam.data.dof.aperture_fstop = 5.6
    return cam


def secuencia(carpeta, muestras, ancho, alto, paso=1):
    conjunto, punta = animar()
    suelo()
    luces()
    E.motor(muestras=muestras, ancho=ancho, alto=alto)
    s = bpy.context.scene
    s.cycles.sample_clamp_indirect = 6
    camara_escena(punta, ancho, alto)
    s.frame_start, s.frame_end, s.frame_step = 1, TOTAL, paso
    s.render.filepath = os.path.join(carpeta, "")
    bpy.ops.render.render(animation=True)


def posters(carpeta, muestras, ancho=800, alto=1000):
    """Tres fotos quietas (móvil, «reducir movimiento», sin JS): cerrado, destapado, bala arriba."""
    poses = {
        "cerrado": dict(bala=-0.6, tapa=None, giro=-24),
        "destapado": dict(bala=-0.6, tapa=(2.7, 1.3, 0.0), giro=-28),
        "bala": dict(bala=1.55, tapa=(2.7, 1.3, 0.0), giro=-28),
    }
    for nombre, pose in poses.items():
        m, pivote, b, t = construir()
        b.location.z += pose["bala"]
        pivote.rotation_euler = (0, 0, GRADOS(pose["giro"]))
        if pose["tapa"]:
            t.location = pose["tapa"]
            t.rotation_euler = (0, 0, GRADOS(8))
            objetivo, x_cam = (1.2, 0, 4.4), -1.4
        else:
            t.rotation_euler = (0, 0, GRADOS(pose["giro"]))
            objetivo, x_cam = (0, 0, 4.7), 0
        suelo()
        luces()
        E.motor(muestras=muestras, ancho=ancho, alto=alto)
        bpy.context.scene.cycles.sample_clamp_indirect = 6
        E.camara((x_cam, -38, 11.5), objetivo, focal=85)
        bpy.context.scene.render.filepath = os.path.join(carpeta, f"{nombre}.png")
        bpy.ops.render.render(write_still=True)


def main():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    modo = args[0] if args else "foto"
    resto = []
    i = 1
    while i < len(args):
        if args[i].startswith("--"):
            i += 2  # opción con su valor
        else:
            resto.append(args[i])
            i += 1

    def opcion(nombre, defecto):
        return type(defecto)(args[args.index(nombre) + 1]) if nombre in args else defecto

    if modo == "foto":
        salida = resto[0] if resto else os.path.join(RAIZ, "assets", "render", "labial", "foto.png")
        os.makedirs(os.path.dirname(salida), exist_ok=True)
        foto(salida, opcion("--muestras", 256), opcion("--lado", 1200))
    elif modo == "glb":
        salida = resto[0] if resto else os.path.join(RAIZ, "assets", "render", "labial", "labial.glb")
        os.makedirs(os.path.dirname(salida), exist_ok=True)
        glb(salida)
    elif modo == "prueba":
        carpeta = os.path.join(RAIZ, "assets", "render", "beso", "prueba")
        os.makedirs(carpeta, exist_ok=True)
        secuencia(carpeta, opcion("--muestras", 24), 640, 360, paso=opcion("--paso", 6))
    elif modo == "secuencia":
        carpeta = os.path.join(RAIZ, "assets", "render", "beso", "l")
        os.makedirs(carpeta, exist_ok=True)
        secuencia(carpeta, opcion("--muestras", 160), 1600, 900)
    elif modo == "posters":
        carpeta = os.path.join(RAIZ, "assets", "render", "beso", "posters")
        os.makedirs(carpeta, exist_ok=True)
        posters(carpeta, opcion("--muestras", 256))

# Con `blender -P` el script corre como __main__; importado (cosmetiquera.py) solo presta piezas.
if __name__ == "__main__":
    main()
