# Plan: YK Cosmetics — fotos de estudio, colores de marca y celular (bloque R8)

## Context

Steven pide, **para después de que termine el bloque R7 (rejilla, en curso)**:
1. Rehacer las fotos producto por producto: buscar la referencia en internet, y generar con ChatGPT en
   Chrome fotos de estudio sin fondo usando comandos `/`. Si la foto del catálogo ya está bien, se usa.
2. Cambiar la colorimetría a los colores más representativos de la marca.
3. Mejorar la disposición en celulares, que es donde más se verá la tienda.

Estado actual (revisado en el repo `proyectos/28-yk-cosmetics`):
- 653 productos, 969 fotos: 689 de nivel 1 (fondo recortado), 280 de nivel 2 (fondo casero), 76 ya
  rehechas en estudio con Codex. 409 productos no tienen marca identificada.
- Paleta en `app/globals.css` (`@theme`): el frambuesa `--color-beso #d81445` se usa poco; dominan las
  baldosas pastel `rosa/lila/menta/cielo/crema`, que no salen del logo (beso frambuesa con brillantina,
  "yk" en negro).
- Celular (hoja `docs/rediseno/hoja-390.jpg`): la cabecera ocupa tres filas (logo + interruptor + bolsa,
  buscador, categorías), unos 150 px antes del contenido; tipografías pequeñas; no hay navegación al pulgar.

Decisiones de Steven:
- **Fotos:** las 653 con ChatGPT, por tandas, empezando por las más vistas.
- **Internet:** solo como referencia; la foto final siempre se genera desde la del catálogo.
- **Colores:** frambuesa + negro + rosa, como el logo; se van lila, menta y cielo.

## A. Fotos de estudio (653, por tandas)

### Preparación (sesión hija, sin navegador)
- `data/fotos-plan.json`: orden de trabajo. Prioridad 1: portada, ofertas, kits y las 8 primeras de cada
  categoría (~120). Prioridad 2: resto con foto de nivel 2 (fondo casero). Prioridad 3: resto.
- Las 76 de estudio ya aprobadas (`data/fotos-estudio.json`) se conservan salvo que se vean peor que el
  nuevo estándar.
- Triage "la del catálogo está bien": nivel 1, nítida, producto completo y de frente → pasa directo al
  mismo acabado (sombra de contacto y balance de blancos) sin regenerar. Se anota en el JSON.

### Por producto (ChatGPT en Chrome, cuenta de Steven; él inicia sesión)
1. **Referencia:** buscar nombre + marca + lo que se lee en el empaque (Firecrawl / Google). Guardar 1–2
   URL en `research/referencias/<REF>.json` (solo enlaces, no se publican imágenes ajenas). Sirve para
   confirmar forma, color, tapa y texto del empaque, y para llenar `marca` en los 409 sin marca cuando sea
   evidente.
2. **Generación:** subir la foto del catálogo (`research/estudio/entrada/<REF>.png`) y, si hay, la de
   referencia. Prompt con la skill `prompts-imagen` (un comando por categoría):
   > Recreate this exact product as a professional e-commerce studio packshot. Keep the packaging, shape,
   > colors, proportions and every printed word exactly as in the photo; do not invent, translate or
   > redraw text. Remove hands, table, cloth and props. Front three-quarter view, product upright and
   > whole in frame, transparent background, soft contact shadow only.
   > /STUDIO /SOFTLIGHTING /ULTRAREALISTIC /4K — no extra objects, no watermark, no added logos.
   Kits y sets: "keep all N items, same arrangement order".
3. **Descarga** a `research/estudio/salida/<REF>.png` (carpeta ya ignorada por git).
4. **Control uno por uno** contra la foto real: mismo producto, mismo color, texto legible e igual, sin
   piezas inventadas. Estado en `data/fotos-estudio.json`: `aprobada` / `descartada` + nota. Un reintento
   como máximo; si falla, se queda la foto real con recorte (nivel 1).
5. **Montaje** con lo que ya existe: `scripts/fotos_estudio.py` (lienzo 4:5 transparente, misma escala) y
   `scripts/enriquecer.py` (pone la de estudio primero y deja las reales detrás en la galería).

### Ritmo
- Tandas de ~25: generar → revisar → montar → build → hoja de contacto antes/después → commit y push.
- Al tope diario de ChatGPT se pausa y se anota el punto en `data/fotos-plan.json`; se retoma al día
  siguiente. Si Chrome pide iniciar sesión, CAPTCHA o verificación, se detiene y se avisa a Steven.
- Sin Higgsfield. Codex imagegen queda de respaldo solo si Steven lo autoriza.

### Tonos
El catálogo no trae colores por tono: no se inventan muestras. Una foto por referencia.

## B. Colorimetría de marca

- **Investigación breve** (se guarda en `research/colorimetria.md`): 6–8 tiendas de cosmética con rojo o
  frambuesa como color de marca (p. ej. Rare Beauty, Benefit, MAC, Revlon, Glossier, Vogue Cosméticos),
  regla 60-30-10, y contraste AA de cada par texto/fondo.
- **Paleta objetivo** (se afina con la investigación, tomando los tonos reales del logo en
  `public/marca/`):
  - 60 %: blanco rosado `#FFFBFA` y un hueso `#F7EFED`.
  - 30 %: negro ciruela `#1C1014` (textos, cabecera, pie, franjas oscuras).
  - 10 %: frambuesa `#D81445` (botones principales, precios en oferta, enlaces activos, sello),
    con `#B00F37` para hover/presionado.
  - Apoyo: una sola familia rosa en 3 pasos (`#FBE6EC`, `#F6D7E0`, `#EF8FAA`) para baldosas, chips y
    fondos de sección. Brillo: un degradado frambuesa→rosa muy contenido para el sello y ofertas.
- **Cambios:** en `app/globals.css` se redefinen los tokens; `lila/menta/cielo/crema` pasan a tonos de la
  familia rosa/hueso (se mantienen los nombres como alias para no tocar 60 archivos y luego se renombran).
  `lib/tarjeta.ts` (`BALDOSAS`) rota entre 3 tonos (rosa claro, rosa, hueso) en vez de 5 colores.
  Botón principal en frambuesa (hoy varios son negros); el negro queda para secundarios.
- Con fotos de estudio transparentes, todas las baldosas se ven parejas sobre el mismo tono.
- Revisar pósters y secuencias 3D (`public/escenas`, `public/seq`): si chocan con la paleta nueva, se
  re-renderizan en Blender con el fondo nuevo (`scripts/blender/estudio.py`).

## C. Celular primero (390 px)

- **Cabecera compacta** (`components/Cabecera.tsx`, `NavCategorias.tsx`, `Buscador.tsx`): una fila fija de
  ~56 px (logo, lupa que despliega el buscador, bolsa). El interruptor "Para mí / Para vender" baja a un
  chip dentro del contenido y al menú. Las categorías pasan a chips deslizables bajo la cabecera que se
  ocultan al bajar y vuelven al subir.
- **Barra inferior al pulgar** (nueva `components/BarraMovil.tsx`): Inicio · Categorías · Buscar · Bolsa
  (con contador) · WhatsApp. Convive con la barra de pedido de R7 (la de pedido se apila encima).
- **Portada:** titular más grande y corto, foto protagonista de estudio a todo el ancho, botón principal
  frambuesa a la vista sin bajar; carruseles con "snap" para categorías, ofertas y kits.
- **Rejilla** (lo que deje R7): 2 columnas con fotos más grandes, nombre en 2 líneas, precio destacado,
  "+" de 44 px; filtros en hoja inferior.
- **Ficha:** galería deslizable con puntos, precio y "Agregar" pegados abajo, tonos como chips grandes.
- **Bolsa:** resumen y botón "Enviar pedido por WhatsApp" fijos abajo.
- Áreas táctiles ≥ 44 px, texto base 16 px, `safe-area-inset` para iPhone, sin desplazamiento horizontal.

## Ejecución y orden

1. Esperar el cierre de R7 y validarlo (capturas, pruebas, commits).
2. **B (colores)** → **C (celular)**: los hace la sesión hija "YK Cosmetics", un commit por bloque, push.
3. **A (fotos)**: la preparación y el montaje en la sesión hija; la generación en ChatGPT con Chrome por
   tandas (empieza por prioridad 1 para que portada y categorías luzcan pronto). Es el tramo largo: varios
   días según el tope de ChatGPT.
4. Yo valido cada entrega. Commits en español, autor Steven, sin atribución; sin datos bancarios; noindex.

## Archivos clave
- Colores: `app/globals.css`, `lib/tarjeta.ts`, `components/TarjetaProducto.tsx`, botones en
  `components/portada/*`, `components/bolsa/*`.
- Celular: `components/Cabecera.tsx`, `NavCategorias.tsx`, `Buscador.tsx`, `InterruptorModo.tsx`,
  `components/Galeria.tsx`, `components/bolsa/ComprarFicha.tsx`, `app/page.tsx`, nueva `BarraMovil.tsx`.
- Fotos: `scripts/fotos_estudio.py`, `scripts/enriquecer.py`, `data/fotos-estudio.json`,
  nuevos `data/fotos-plan.json`, `research/referencias/`, `research/colorimetria.md`.

## Verificación
- Build, `npm test`, Playwright (390/768/1440) y axe en verde; contraste AA en todos los pares de color.
- Hoja antes/después a 390 px de portada, categoría, ficha, bolsa y mayoristas; revisión en el navegador
  con emulación móvil del recorrido completo: buscar → agregar 3 productos → enviar pedido por WhatsApp.
- Fotos: hoja de contacto por tanda (real vs. estudio) revisada una por una; ninguna aprobada con texto
  de empaque cambiado. Conteo en `data/fotos-estudio.json` (aprobadas / descartadas / pendientes).
- Lighthouse móvil ≥ 90, CLS 0, JS de primera carga ≤ 185 KB.

## Pendiente aparte
No apago el PC mientras Steven lo esté usando; se apaga solo si lo vuelve a pedir.
