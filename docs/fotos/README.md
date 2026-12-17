# Fotos de estudio (R8-A)

Orden de trabajo en `data/fotos-plan.json` (lo arma `scripts/plan_fotos.py`) y revisión una por una en
`data/fotos-estudio.json`. Cada foto se genera en ChatGPT a partir de la foto del catálogo, con el prompt
del plan (`/STUDIO /SOFTLIGHTING /ULTRAREALISTIC /4K`, fondo transparente), y se compara contra la real
antes de montarla con `scripts/fotos_estudio.py` y `scripts/enriquecer.py`.

Estados:

- **aprobada**: misma pieza, mismos colores y mismo texto que la real; se monta primero en la ficha.
  Un texto que en la real no se lee (cortado, tapado o borroso) no se inventa: el reintento lo quita
  y la nota de la ficha lo dice.
- **directa**: la del catálogo ya está bien (nivel 1, nítida, completa y de frente); no se regenera.
- **descartada**: el texto o el empaque no coinciden después de un reintento, o la real no deja
  comprobarlo; se queda la real.
- **pendiente**: todavía no se ha hecho.

## Tanda 1 · prioridad 1

Hoja: [tanda-01.jpg](tanda-01.jpg) (real a la izquierda, estudio a la derecha).

- **18 aprobadas:** P010, S007, P037, T004, S002, S005, S008, S004, P001, P003, L003, L008, R002, R004,
  R006, R008, C004 y C005. Cuatro necesitaron el único reintento: P010 (marca y WATERPROOF), S004 (sello
  «The Mii's»), P001 (AQUA RESIST completo) y C004 (etiquetas ESSENCE, TONER y CREAM). S007 y T004
  estaban descartadas de la ronda con Codex y ahora salieron bien a la primera.
- **3 descartadas:** P005 (la banda y la cursiva del tubo no se leen en la real), L005 (el chorro tapa el
  texto chino del cartón y ChatGPT lo completó) y C003 (el globo de texto siguió distinto tras el
  reintento).
- **22 directas:** P089, L018, L021, R018, R047, R056, C006, S006, P002, P007, P008, L001, L004, L006,
  L007, R001, R003, R005, R007, C002, C007 y C008.

Conteo al cerrar la tanda 1: 56 aprobadas, 22 directas, 3 descartadas y 572 pendientes de 653.

## Tanda 2 · cierre de prioridad 1

Hoja: [tanda-02.jpg](tanda-02.jpg).

- **14 aprobadas:** B003, B005, B008, A004, A005, A008, N002, S009, S011, S014, S018, S028, S030 y S031.
  Cinco necesitaron el único reintento, y en todas el fallo fue el mismo: ChatGPT completó un texto que
  en la real no se lee o cambió el interior de la tapa:
  - S009: escribió «Paiilis BEAUTY». La flor es el logo de Paulis (comprobado en paulismakeup.co), así
    que queda «Paulis», sin la palabra pequeña que en la real no se lee.
  - S014: puso el tigre dentro de la tapa. Ahora la tapa lleva su espejo entero.
  - S018: cambió el espejo por la portada con «KALIYABEAUTY®». Ahora el espejo va en el marco azul con
    los monstruos.
  - S028: escribió «MIRANDA», pero en la real ese nombre sale cortado. Ahora la tapa queda transparente
    y lisa.
  - A005: añadió una línea al pie de la bolsa. Ahora el pie queda liso.
- **0 descartadas.**
- **11 directas:** B001, B004, A001, A002, A003, A007, N001, N003, N006, N007 y N008.

Conteo total en `data/fotos-plan.json`: 70 aprobadas, 33 directas, 3 descartadas y 547 pendientes de
653. La prioridad 1 (99 referencias) queda completa. Desde la tanda 3 sigue la prioridad 2.

## Tanda 3 · prioridad 2 (paletas y ojos)

Hoja: [tanda-03.jpg](tanda-03.jpg).

Las 25 eran de nivel 2 (mano, mesa o exhibidor detrás), así que ninguna pasó como directa. En las
paletas se comprobaron las sombras fila por fila y los nombres impresos con zoom contra la real.

- **23 aprobadas:** S034, S036, S037, S038, S039, S041, S045, S048, S049, S050, S053, S054, S055, S059,
  S060, P013, P025, P027, P039, P041, P042, P043 y P045. Seis necesitaron el único reintento:
  - S048: cambió los nombres de las sombras (BASE, CANVAS…) y pasó la placa de la caja MocAllure a la
    tapa. Ahora dice BARE, CRAVE… SPANKED y la tapa queda sin placa.
  - S053: escribió «YOLIN&COCO». Ahora dice «KEUIN&COCO®», como la real.
  - S055: escribió «YASMINE» y «DAFFOOIL», y añadió un lazo y un zapato. Ahora dice JASMINE y DAFFODIL,
    sin adornos.
  - P013: añadió el contenido neto, que en la real tapa el dedo. Ahora el pie del blíster queda liso.
  - P041: completó «LONG LASTING» e «IMP. PARIS». En la real solo se leen EYEPENCIL y LONG, así que queda
    eso.
  - P043: el delineador decía «1 CURL HIGH PRECISION». Ahora dice «3D CURL» y «NO:E-214», como la real.
- **2 descartadas:**
  - S058: las 35 sombras quedaron bien, pero el texto de la tapa salió mal las dos veces («PALTGGE»,
    «COLORR B&S»).
  - P023: el reintento corrigió «IMAN OF NOBLE®», pero dejó una línea de letra pequeña que en la real no
    se lee.
- **0 directas.**

ChatGPT comparte entre pestañas el borrador sin enviar de la página de chat nuevo. Antes de pegar cada
prompt se borra el cuadro de texto, para que no se mezclen dos referencias.

Conteo al cerrar la tanda 3: 93 aprobadas, 33 directas, 5 descartadas y 522 pendientes de 653.

## Tanda 4 · prioridad 2 (ojos, cejas, labios y rubores)

Hoja: [tanda-04.jpg](tanda-04.jpg).

Las 25 eran de nivel 2 (mano, mesa, exhibidor u otras unidades detrás), así que ninguna pasó como
directa. En las fotos con varias unidades se dejó solo la que sostiene la mano. Los textos pequeños se
compararon con zoom contra la real.

- **25 aprobadas:** P053, P057, P059, P062, P071, P077, P079, P080, P086, P094, P095, L013, L017, L025,
  L035, L039, L044, L050, L051, L060, L074, L078, L081, R012 y R016. Cinco necesitaron el único reintento:
  - P062: añadió «LIQUID EYELINER» bajo el logo «White», y en la real esa línea no se lee. Ahora queda
    solo el logo.
  - P071: escribió «CURVING VOLUME» y le puso tapa al tubo abierto. Ahora dice «LENGTH& VOLUME», como la
    real, y el tubo queda abierto con la máscara al lado.
  - P086: copió la lista de ingredientes del lápiz y dejó fuera la tapa con tajalápiz. Ahora el tramo
    café queda liso y están las dos tapas.
  - P095: llenó de letra menuda las etiquetas blancas de las tapas. Ahora quedan lisas.
  - R012: puso «Rubor» en la tapa, cuyo letrero en la real está cortado. Ahora solo queda la línea
    rosada.
- **0 descartadas.**
- **0 directas.**

Conteo total en `data/fotos-plan.json`: 118 aprobadas, 33 directas, 5 descartadas y 497 pendientes de
653, que salen en 20 tandas.
