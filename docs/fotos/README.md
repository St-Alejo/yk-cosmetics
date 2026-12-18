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

Conteo al cerrar la tanda 4: 118 aprobadas, 33 directas, 5 descartadas y 497 pendientes de 653.

## Tanda 5 · prioridad 3 (sombras, pestañinas, delineadores y cejas)

Hoja: [tanda-05.jpg](tanda-05.jpg).

Esta tanda salió de la quinta tanda del plan y no de la primera: `scripts/plan_fotos.py` vuelve a numerar
la cola cada vez que se cierra una tanda, así que la siguiente siempre es la tanda 1. Por eso se
adelantaron 25 de prioridad 3 y quedan 77 de prioridad 2 pendientes, que salen en la tanda 6 (desde
R023). No se pierde trabajo, solo cambió el orden.

Las 25 eran de nivel 1. Once ya estaban nítidas, completas y de frente, así que pasan como directas y no
se regeneran. Las otras catorce tenían mano, recorte, marca de agua o poca resolución, o eran un montaje
publicitario.

- **13 aprobadas** (S052 y P009 se descartaron después; ver «Correcciones» más abajo): S052, S056, S057,
  P009, P015, P016, P020, P021, P022, P026, P029, P033 y P036. Seis
  necesitaron el único reintento:
  - S056: pintó un paisaje dentro del corazón de la tapa, que en la real queda fuera de cuadro. Ahora el
    corazón queda liso.
  - S057: escribió «Wocallure» en la tapa transparente. Ahora la tapa queda lisa, y tampoco lleva el «#1»
    que la real trae sobrepuesto.
  - P015: escribió «HIGH DENITION» y una línea pequeña que en la real no se lee. Ahora dice
    «HIGH DEFINION», como la real.
  - P016: puso un «36H» al revés en el cuerpo del marcador, que en la real se ve liso. Ahora queda liso.
  - P026: cambió «0.1mm» por «01mm» y la segunda línea del corazón. Ahora las dos están como en la real.
  - P029: escribió «L644» en la base y «Shine LIQUID EYELINER» en las etiquetas. Ahora dice «EL644», como
    la real, y los aros de las medallas quedan lisos.
- **1 descartada:**
  - P030: el reintento quitó las viñetas y el número de modelo inventados y puso la pluma de dos puntas,
    pero el globo de la pluma dice «升級 New» donde la real dice «自然のメイク», y el peso quedó «1.2g» en
    vez de «1.2g+1.2g». Se queda la real.
- **11 directas:** P011, P012, P014, P017, P018, P019, P024, P028, P031, P032 y P034.

Conteo al cerrar la tanda 5: 131 aprobadas, 44 directas, 6 descartadas y 472 pendientes de 653.

## Tanda 6 · prioridad 2 (rostro y cuidado de la piel)

Hoja: [tanda-06.jpg](tanda-06.jpg).

Esta es la tanda 1 del plan regenerado, la que la tanda 5 se saltó: vuelve a la prioridad 2, desde R023.
Las 25 eran de nivel 2, con mano, accesorios de fondo, recorte o montaje publicitario, así que ninguna
pasa como directa.

- **25 aprobadas** (C061 se descartó después; ver «Correcciones» más abajo): R023, R032, R040, R043, R050, R064, R069, R071, C009, C010, C011, C015, C016, C017,
  C028, C033, C034, C039, C061, C063, C068, C071, C109, C130 y C137. Trece necesitaron el único
  reintento:
  - R032: cambió los letreros de las tres caras del exhibidor. Ahora dicen «Suitable for whitening
    skin», «Suitable for Natural Concealer» y «Suitable For Dark Skin», como en la real.
  - R040: puso «#314» en el cuarto tubo, cuyo número no se lee en la real. Ahora queda liso.
  - R043: escribió «professional» y una línea «oil minimizing makeup primer». Ahora dice «fessional»,
    que es lo que deja ver la real bajo PORE, y la línea ya no está.
  - R069: dibujó un rectángulo dentro de la tapa. Ahora la tapa queda lisa, como en la real.
  - C009: rellenó el círculo oscuro de los sobres con caracteres que en la real no se leen. Ahora queda
    liso.
  - C010: escribió las viñetas, el párrafo y el peso de los sobres, que en la real no se leen. Ahora solo
    quedan «Collagen Crystal Eye Mask» y «CRYSTAL COLLAGEN MASK».
  - C015: añadió «FIRMS, REJUVENATES…» y «ACTIVATES YOUTHFUL» al sobre rosado. Ahora ya no están.
  - C016: escribió tres líneas pequeñas en la etiqueta de la canasta. Ahora solo quedan el logo DANJIA y
    «Fruit MASK», que es lo que se lee en la real.
  - C017: escribió líneas pequeñas bajo cada sabor, que en la real no se leen. Ahora quedan lisas.
  - C028: escribió «Elasticity Serum» en el lateral de la caja y la etiqueta del frasco de la ventana.
    Ahora los dos quedan lisos.
  - C039: completó la caja con «CELL ENERGY» y «TIGHTEN SKIN SERUM», que en la real queda tapada. Ahora
    la caja solo dice «Kiss Bèauty» y «CAPTURE TOTALE».
  - C068: escribió caracteres en la franja azul de la caja, cuya línea está cortada en la real. Ahora la
    franja queda lisa.
  - C137: escribió dos líneas bajo la naranja de la caja, que en la real no se leen. Ahora quedan lisas.
- En los montajes publicitarios (C011, C034) solo se dejó el producto, sin las narices ni la modelo.
- Ninguna descartada ni directa.

Conteo al cerrar la tanda 6: 156 aprobadas, 44 directas, 6 descartadas y 447 pendientes de 653.

## Correcciones de la revisión de las tandas 5 y 6

Al revisar a tamaño completo salieron tres fotos que no cumplían las reglas. Pasan a descartadas y
vuelve la foto real:

- P009 (pestañina Karité, tanda 5): el texto quedó igual, pero el envase cambió de color. En la real el
  cuerpo y la tapa son de un rosa empolvado cálido, casi oro rosa, y la de estudio salió rosa pastel,
  más frío y más claro. Medido en la tapa: tono 5° y valor 0,81 en la real, 356° y 0,95 en la de
  estudio.
- S052 (sombra Dream More, tanda 5): las ocho sombras estaban en su orden, pero la tapa transparente
  trae un letrero grande y nítido que en la real casi no se ve tras el reflejo. Es texto que la real no
  deja leer, y el reintento no se pudo hacer: la extensión de Chrome quedó desconectada tras el
  reinicio de la app.
- C061 (desmaquillador de leche hidrolizada, tanda 6): ChatGPT volvió azul claro un tubo que en la real
  es blanco azulado (saturación de 0,04 a 0,15 en la real y de 0,18 a 0,21 en la de estudio). La foto
  de la marca en una tienda, de un diseño más nuevo, confirma el tubo blanco.

R064 (base Karité, tanda 6) se revisó y sigue aprobada. Tiene cuatro frascos en la real y cuatro en la
de estudio; la referencia se vende por unidad y los cuatro son la vitrina de la foto. Medido contra la
banda lila del cuello, el líquido tiene el mismo tono en las dos (luz 1,01 y 1,08, tono 34° y 30°): la
de estudio solo tiene más luz.

Desde la tanda 7 se revisa también que ChatGPT no cambie el color del envase ni añada tapas, cajas o
caras que la real no muestra, y se cuentan las piezas (sombras por paleta, unidades por set) en la
nota de cada foto.

Conteo tras las correcciones: 153 aprobadas, 44 directas, 9 descartadas y 447 pendientes de 653.

## Tanda 7 · prioridad 2 (cuidado de la piel, brochas y accesorios)

Hoja: [tanda-07.jpg](tanda-07.jpg).

ChatGPT llegó al tope diario de imágenes del plan de Steven después de las tres primeras. Steven
autorizó entonces Codex (imagegen integrado, en modo edición sobre la foto real), con el mismo prompt,
las mismas reglas y la misma revisión contra la real. Las 22 restantes salieron con Codex.

- **25 aprobadas**, ninguna descartada:
  - C141, C142 y C143 (ChatGPT, montajes publicitarios de Onix): solo el frasco, sin la franja de
    color ni el texto de la pieza. C141 salió a la primera; C142 usó el reintento porque escribió
    entera, y con errores, la lista de ingredientes que en la real no se lee; C143 lo usó porque
    completó con «a la piel.» una línea que en la real queda cortada.
  - B009 y B012 (Codex, como reintento de la candidata de ChatGPT): B009 con las 2 brochas enteras,
    que ChatGPT había cortado en el borde; B012 con las 6 brochas sin la mano.
  - Sets de brochas, todos con las piezas contadas contra la real y en el mismo orden: B020 (12 puntas
    y el cepillo de cejas), B021 (5), B027 (10: 5 gruesas y 5 delgadas, con los mismos colores de mango
    y virola), B029 (8, la última con cepillo), B030 (10, la primera en abanico), B037 (10), B041 (7),
    B042 (6) y B044 (4 sirenas).
  - B014: el estuche Sweetbeauty con sus 5 piezas y el panel de los tres personajes; el texto del
    fondo queda tapado por los mangos igual que en la real.
  - Una sola pieza: B023, B026, A011 (sin las brochas ni la marca @ykcosmetics01), A012, A013, A018
    y A024 (el espejo HAPPY, con el agujero del mango que también tiene la real).
  - A015 y A016 con su caja, porque la real la muestra: lo impreso se lee igual (Kiss Lovely, MASCARA
    BAFFLE, Lash & Dash EYELASH CURLER; Eyelash curler, COLORS, 0491). La foto de la mujer de A015 está
    impresa en la caja.
  - A019: las 4 cosmetiqueras en el mismo orden, cada una con su parche PARIS; la correa dorada de la
    plateada también está en la real. Sin la etiqueta de papel.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la real no muestra.

Conteo al cerrar la tanda 7: 178 aprobadas, 44 directas, 9 descartadas y 422 pendientes de 653, que
salen en 17 tandas.

## Tanda 8 · prioridad 2 (accesorios)

Hoja: [tanda-08.jpg](tanda-08.jpg).

Toda con Codex, porque ChatGPT seguía en su tope diario; mismo prompt, mismas reglas y misma revisión
contra la real.

- **24 aprobadas**, 19 a la primera y 5 con el único reintento:
  - A037: la primera puso corazones y un agujero en la parte del mango que en la real queda tapada;
    ahora el mango es liso.
  - A070: a la primera le faltaba el dije lila pequeño de la tercera pinza; ahora están los 17 dijes
    en sus sitios (4, 5, 4 y 4).
  - A077: la primera escribió «THE BEST HAIRBUSH» en el sello del mango, que en la real no se lee;
    ahora el sello lleva solo el sol y las olas.
  - A082: la primera reacomodó las dos líneas pequeñas que en la real tapan las herramientas; ahora
    esa zona queda lisa.
  - A085: la primera cambió el modelo a «NHC-5540» y escribió letra menuda que en la real no se lee;
    ahora dice NHC-5300 y solo lo legible (Fast Heating, Wall Hanger, Diameter 19mm).
- Piezas contadas contra la real: A040 (2 cepillos en su soporte), A049 (4 piezas en la caja), A050
  (8 herramientas), A052 (2 limas), A059 (5 borlas en la bolsa y 1 fuera), A072 (5 balacas), A077
  (2), A079 y A080 (2 cortaúñas cada uno), A081 (3), A082 (2 herramientas), A085 (rizadora y caja) y
  A092 (2 balacas). En A054 la foto real es de 302 px y no deja contar los aplicadores con exactitud
  (entre 10 y 12 por fila); la de estudio muestra 11.
- Cajas y empaques solo donde la real los muestra (A045, A049, A054, A059, A082, A085), con lo impreso
  igual. A079 queda sin la cadenita de bolitas que cuelga en la foto.
- **1 directa:** A104, el pijama puesto en la modelo. Para sacarlo sin ella habría que inventar la
  forma de la prenda, así que se queda la foto real.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la real no muestra.

Conteo al cerrar la tanda 8: 202 aprobadas, 45 directas, 9 descartadas y 397 pendientes de 653, que
salen en 16 tandas.

## Tanda 9 · prioridades 2 y 3 (accesorios, niñas y sombras)

Hoja: [tanda-09.jpg](tanda-09.jpg).

Toda con Codex. La cola pasa a las paletas de sombras, así que cada candidata se revisó fila por fila
contra la real: número de sombras, colores, acabados (mate, satinado, glitter) y orden.

- **20 aprobadas**, 16 a la primera y 4 con el único reintento:
  - S012: la primera pintó azul el costado de la caja y lo llenó de letra menuda inventada; ahora es
    gris y liso, como en la real.
  - S013: la primera escribió «LOVE» bajo la sombra café oscura, cuyo nombre la real no deja leer;
    ahora ese sitio queda liso. La S invertida de «ROSE QUARTZ» es la del logo real.
  - S015: a la primera le faltaban «La Calebra» en la tapa y la foto de los ojos impresa en la caja.
  - S021: la primera inventó «10 SOMBRAS EN TONOS DE VERANO» y «Palette» en la tapa; ahora lleva solo
    lo que se lee en la real.
- Piezas contadas contra la real: A106 (2 candongas), S010 (3 polveras de 2 glitters), S012 (caja,
  frasco y aplicador), S013 (18), S015 (14), S016 (16), S017 (18), S020 (15), S021 (10), S022 (19,
  5 de ellas grandes), S023 (6 y el aplicador), S027 (3 cajas), S032 (48), S033 (36 + 18 + 8), S035
  (12 + 5 + 12 sombras y rubores, 8 labiales, esponja y 2 aplicadores), S040 (9 + 24, 2 aplicadores y
  la brochita), S043 (6 + 22), S044 (63) y S046 (2 paletas de 13).
- **2 descartadas**, se queda la real:
  - S026: la primera inventó nombres de sombras («Cabbage», «Lambeer», «Melting»); el reintento dejó
    las 35 en su sitio, pero puso «Pretty» y «Natural» bajo sombras que en la real dicen Party y
    Hollywood.
  - S051: las 58 sombras quedaron bien, pero en los dos intentos la chica de la ilustración salió con
    otra cara (ojos abiertos donde la real los tiene entrecerrados).
- **3 directas**, se queda la real:
  - S019: la foto mide 529 px y corta la mitad de la paleta.
  - S029: la foto ya es de producto sobre fondo blanco.
  - S047: la foto corta la página izquierda, que también lleva sombras.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la real no muestra; las cajas
  ilustradas, las latas y las segundas unidades que se colaban en la foto quedaron fuera.

Conteo al cerrar la tanda 9: 222 aprobadas, 48 directas, 11 descartadas y 372 pendientes de 653, que
salen en 15 tandas.

## Tanda 10 · prioridad 3 (ojos: pestañas, pegantes, primers y cejas)

Hoja: [tanda-10.jpg](tanda-10.jpg).

Toda con Codex. Son empaques llenos de letra menuda, así que cada candidata se leyó ampliada contra
la real, línea por línea, además de contar piezas.

- **20 aprobadas**, 17 a la primera y 3 con el único reintento:
  - P044: la primera cambió «INFINITE CHARM / VOLUME MASCARA» por «ULTIMATE CHARM / THICKENING
    MASCARA» y añadió un corazón tras «eyes».
  - P051: la primera inventó «BOURJOIS BEAUTY», «You're the lovely god» y «POLLIÉE»; ahora lleva
    «BOUTIQUE SERIES», «Let Your Eyes Have God» y «POLILIKE», y la línea de caracteres asiáticos, que
    no se lee, queda lisa.
  - P064: la primera inventó los dígitos del código de barras; ahora la etiqueta trae solo las barras,
    «DARK BROWN» y la muestra.
- Piezas contadas contra la real: P046 (4), P047 (2 tarjetas), P049 (tarjeta y protector), P050
  (1 pinza), P051 (3 aplicadores), P052 (2 cajas y 2 delineadores), P054 (caja y bandeja con un par),
  P055 (3 pares), P056 (5 pares: 24, 30, D18, M31 y 232), P058 (1 par), P060 y P061 (caja y tubo),
  P063 (torre de 6 y 6 frascos abiertos con la tapa suelta), P064 (2 frascos y caja), P065 (2 frascos,
  2 pinceles y caja), P069 (estuche, tubo y lápiz), P070 (6 pestañinas al frente) y P072 (4 polvos,
  plantilla, pinza y cepillo doble).
- Las caras impresas de P051, P054 y P065 conservan pose, peinado y maquillaje. En P052 las tapitas de
  los delineadores, sueltas en la real, no salen. En P072 se quitó el «# 2» que la foto lleva encima.
- **2 descartadas**, se queda la real:
  - P066: la caja sale bien, pero el delineador no: la primera escribió «WAYEERPOOOF» y «EYELNER», y el
    reintento deformó la R de «EYELINER».
  - P067: la línea pequeña del tubo salió «MACCIARA» y luego «MASOꓤRA», donde la caja dice
    «WATERPROOF MASCARA».
- **3 directas**, se queda la real:
  - P038: recorte que corta los dos lápices por el borde.
  - P040: recorte en la mano que corta los lápices y la caja.
  - P048: la foto mide 473 px y no deja leer el texto.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la real no muestra.

Conteo al cerrar la tanda 10: 242 aprobadas, 51 directas, 13 descartadas y 347 pendientes de 653,
que salen en 14 tandas.

## Verificación de las tandas 9 y 10 (tapas, cajas y espejos)

Hoja: [verificacion-t09-t10.jpg](verificacion-t09-t10.jpg), con la foto original completa, el recorte
sin fondo que usa el sitio y la de estudio.

Al revisar las hojas se marcaron seis fotos de estudio que parecían agregar piezas. La columna «real»
de esas hojas era el recorte sin fondo del sitio, y ese recorte borró partes que sí están en la foto
original. Comprobadas a tamaño completo, las seis se sostienen y se quedan:

- S013: la tapa transparente con «ROSE QUARTZ» está abierta arriba en la foto original.
- S015: la tapa transparente «Dreamer» y la caja «La Calebra Dreamer» están las dos; el estudio solo
  deja fuera la lata plateada del fondo.
- S017: la tapa transparente con las flores impresas y la etiqueta «BIGGERBOWIE» está abierta arriba.
- P063: torre de 6 frascos y 6 frascos abiertos con la tapa suelta en las dos, con los mismos seis
  colores. La tarjeta con la cara de la modelo y el collage es un impreso de exhibición y la canasta
  dorada es utilería: lo que se vende son los frascos.
- P069: el estuche plateado «Glow» abierto, con su tapa, ocupa media foto original.
- P072: la tapa con espejo está abierta arriba a la izquierda, reflejando los polvos.

Desde ahora las hojas de contacto comparan contra la foto original completa; las de las tandas 9 y 10
se regeneraron así.

## Tanda 11 · prioridad 3 (ojos: delineadores, cejas y pestañinas; labios)

Hoja: [tanda-11.jpg](tanda-11.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas.

- **19 aprobadas**, 18 a la primera y 1 con el único reintento:
  - P093: la primera copió los caracteres asiáticos diminutos del corazón «NEW», que la foto no deja
    leer; en el reintento el corazón lleva solo «NEW».
- Piezas contadas contra la original: P074 (tubo y varita), P076 (tarjeta, sobre y pincel), P081 (caja,
  frasco de copa y pincel), P082 (caja, compacto con espejo, frasco de crema, pincel y frasco de cuello
  largo), P083 (frasco y aplicador), P084 (1 delineador), P087 (6 frascos), P088 (exhibidora con 8
  colores al frente), P090 (lata y cepillo), P091 y P092 (caja, lata con tapa y cepillo), P093 (1 lata),
  P097 (2 tubos), L009 (6 labiales y 2 tapas), L011 (6 labiales y 6 tapas), L012 (6 labiales y 1 tapa),
  L016 (5 bálsamos), L019 (5 labiales y 2 tapas) y L020 (3 cajas y 3 tubos).
- Las caras impresas de P076 y los personajes de P090 y P093 conservan pose y dibujo. En L012 y L020
  la letra que el giro del envase corta («CHANLEEVI», «Star CHARM LIP GLOSS») queda a medias como en
  la original.
- **1 descartada**, se queda la real:
  - P085: la caja sale bien, pero el lápiz no: la primera deformó «Engol» y «collections», y en el
    reintento la quinta letra de «WATERPROOF» parece una P.
- **5 directas**, se queda la real:
  - P073: montaje publicitario de 498 px con dos fotos de ojos.
  - P075: foto borrosa que corta el delineador y deja el texto a medias.
  - P096: la foto mide 385 px.
  - L014: 506 px y marca de agua encima.
  - L015: 537 px, con caritas dibujadas demasiado pequeñas para copiarlas sin inventar.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 11: 261 aprobadas, 56 directas, 14 descartadas y 322 pendientes de 653,
que salen en 13 tandas.

## Tanda 12 · prioridad 3 (labios: tintes, brillos, bálsamos y voluminizadores)

Hoja: [tanda-12.jpg](tanda-12.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas.

- **17 aprobadas**, 14 a la primera y 3 con el único reintento:
  - L024: la primera escribió «proissional» en la línea pequeña; esa línea y los ingredientes, que la
    foto no deja leer, se quitan y quedan «Engol®», «Hi-tech Lip gloss» y «NET:5ml».
  - L030: la primera llenó los tubos de letras que no se leen; la impresión tenue de la original,
    ilegible, se deja fuera y los tubos quedan lisos.
  - L036: la primera cambió «collections» de la etiqueta por un garabato; ahora dice «Collections».
- Piezas contadas contra la original: L022 (4 tintes), L024 (5 brillos), L026 (1 brillo), L027
  (exhibidora con 6 columnas de color), L028 (5 tubos), L030 y L031 (6 brillos), L033 (caja llena y 1
  brillo al frente), L036 (2 bálsamos y la tapa suelta del rosado), L037 (12 lápices: 5 y 7), L038
  (exhibidora, caja y producto al frente), L040 (caja y frasco), L041 (bolsa y 2 frascos), L047 (3
  tintes), L049 (1 tetero), L052 (3 tintes) y L053 (1 tinte).
- Las caras impresas de la exhibidora L027 conservan pose y peinado. En L052 la letra que se ve a
  través del tubo («ELAYA», «BELLEZA», «TINTA», «zen») queda como en la original.
- **0 descartadas**.
- **8 directas**, se queda la real:
  - L023: en la mano, con la fila de atrás cortada por arriba y los dedos sobre el envase del frente.
  - L029: primer plano en la mano, con el envase girado y tapado por los dedos.
  - L032: en la mano, con los dos del frente montados sobre los de atrás.
  - L034: en la mano y de cerca; las figuras del fondo salen cortadas.
  - L042: la foto mide 529 px y la mano tapa el envase.
  - L043: la foto mide 552 px y no deja leer el texto.
  - L048: la foto mide 431 px y no deja leer el texto.
  - L054: en la mano, con las botellas de atrás tapadas por la del frente.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 12: 278 aprobadas, 64 directas, 14 descartadas y 297 pendientes de 653,
que salen en 12 tandas.

## Recuento de L012 y L024 (tanda 11 y 12)

Hoja: [verificacion-l012-l024.jpg](verificacion-l012-l024.jpg), con la foto original, el recorte del
sitio y la de estudio de cada una.

Las dos se volvieron a contar a tamaño completo sobre la foto original, incluidos los bordes:

- L012 Labial Chanleevi Negro: seis labiales en la original (el último, bajo una tapa de cúpula
  transparente) y seis en la de estudio.
- L024 Brillo Engol: cinco tubos en la original (cinco tapas, nada más allá de los bordes) y cinco en
  la de estudio.

Las dos conservan sus piezas y se quedan con la de estudio, sin reintento.

## Tanda 13 · prioridad 3 (labios: labiales, sets y brillos)

Hoja: [tanda-13.jpg](tanda-13.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas.

- **19 aprobadas**, 14 a la primera y 5 con el único reintento:
  - L059: la primera deformó el «MATTE» del recuadro y el «long lasting» manuscrito de las tapas;
    esa letra menuda, que la original apenas deja leer, se quita y quedan «OROF®», «LIP» y «STICK».
  - L069: la primera cambió el «collections» pequeño de los tubos por «cotcctins»; los tubos quedan
    con «Engol®» y «LIP GLOSS». La tapa dice «Engol collections» como en la original, pero se lee al
    derecho, como vista de frente, donde la original la muestra al revés a través del plástico.
  - L073: la primera escribió «LIPCLOSS» con C en los seis tubos; ahora dice «LIPGLOSS».
  - L077: la primera dejó el lazo del mismo rojo que la base; ahora es rojo frambuesa como en la
    original, más rosado que la base.
  - L082: la primera escribió «Paffer» donde la original dice «Super»; la línea de arriba de cada
    frasco, cortada por la curva en la original, se deja fuera.
- Piezas contadas contra la original: L057 (6 tubos), L058 (1 tapa suelta, 2 labiales abiertos y 1
  cerrado), L059 (6 labiales y 2 tapas), L061 (exhibidora con 6 columnas), L062, L063, L066 y L067
  (6 tubos cada uno), L064 (exhibidora, 6 labiales abiertos y 1 tapa), L068 (estuche y 6 minis),
  L069 (estuche y 6 brillos), L071 (caja, 6 labiales y 6 tapas), L073 y L075 (6 brillos), L076 (6
  botellitas), L077 (1 bálsamo), L079 (10 brillos), L080 (7 brillos) y L082 (1 brillo cerrado, 1
  frasco abierto y 1 tapa con aplicador).
- La cara impresa de la exhibidora L061 y la de Hello Kitty en L077 conservan pose y rasgos. En L068
  y L069 sale el estuche sin la mano que lo sostiene; en L058 y L068 se quita lo que la foto corta por
  el borde (la exhibidora del fondo y el segundo estuche).
- **1 descartada**, se queda la real:
  - L065: Codex deformó dos veces la ® de «CHANLEEVI® LIPSTICK» en las tapas (salió como una K o una
    X dentro de un círculo).
- **5 directas**, se queda la real:
  - L055: en la mano, con los dedos sobre la parte de abajo de la etiqueta.
  - L056: la foto mide 544 px y la mano sostiene los tubos.
  - L070: los tubos salen cortados por los bordes derecho e inferior.
  - L072: en la mano, con el segundo estuche borroso y cortado.
  - R010: en la mano, con los dedos sobre el estuche abierto; las caras dibujadas no se arriesgan.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 13: 297 aprobadas, 69 directas, 15 descartadas y 272 pendientes de 653,
que salen en 11 tandas.

## Tanda 14 · prioridad 3 (rostro: rubores, correctores y polvos)

Hoja: [tanda-14.jpg](tanda-14.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas.

- **16 aprobadas**, 14 a la primera y 2 con el único reintento:
  - R014: la primera puso filas de tubos detrás de la primera, que la foto no muestra, y deformó la
    línea menuda de los tubos; ahora sale una sola fila de seis tubos en los mismos tonos y orden (el
    cuarto más naranja) y esa línea, que la original no deja leer, se quita.
  - R029: la primera escribió «LOOSE POWDER» en los corazones de las tapas, donde la original tiene
    una línea que no se lee; ahora llevan solo «Rimocoo» y los muñequitos.
- Piezas contadas contra la original: R013 (2 paletas, 5 rubores cada una), R014 (exhibidora con 6
  tubos), R019 (caja y frasco), R025 (4 tubos), R026 (2 frascos cerrados, 1 abierto y 1 tapa), R027
  (3 frascos, 1 borla y 1 tapa), R028 (2 polveras), R029 (2 frascos y 1 tapa), R031 (caja y frasco),
  R033 (1 polvera), R034 (2 frascos y 1 tapa con espejo), R035 (1 frasco y 1 tapa), R037 (2 frascos y
  1 tapa), R039 (frasco y caja), R041 (5 correctores) y R042 (paleta y caja).
- Las erratas del envase se respetan: «plovo de hadas» en R037 y «CONCELER» en R039. La mujer de la
  cabecera de R014 y los osos de R026 conservan pose y rasgos. En R026 se quita la borla cortada por el
  borde; en R042, la esquina de la caja que el batidor tapa sale completa con sus donas dibujadas. Los
  códigos de barras de R041 quedan como barras lisas y sus etiquetas de ingredientes, que no se leen,
  en blanco.
- **1 descartada**, se queda la real:
  - R017: la primera inventó un sello «Beauty» con estrellas y un número de referencia que la foto no
    deja leer; la segunda los quita, pero borra el «Lasting» que la original sí muestra en el corrector
    del frente.
- **8 directas**, se queda la real:
  - R011: la foto mide 600×563 y las dos polveras de arriba salen cortadas por el borde.
  - R015: en la mano, con los dedos sobre la paleta y una segunda paleta cortada abajo.
  - R020: en la mano, con la exhibidora del fondo borrosa y cortada.
  - R021: en la mano, con la paleta cortada por la derecha y otra cortada abajo.
  - R024: en la mano, con los dedos sobre el tubo y la caja del fondo cortada.
  - R030: en la mano y de cerca; la polvera sale cortada por los bordes.
  - R036: en la mano, con el frasco cortado por arriba y otro borroso detrás.
  - R038: en la mano, con los dedos sobre el tubo y las cajas del fondo cortadas.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 14: 313 aprobadas, 77 directas, 16 descartadas y 247 pendientes de 653,
que salen en 10 tandas.

## Tanda 15 · prioridad 3 (rostro: bases, primers, iluminadores y contornos)

Hoja: [tanda-15.jpg](tanda-15.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas.

- **14 aprobadas**, todas a la primera.
- Piezas contadas contra la original: R046 (caja y frasco), R051 (caja y frasco), R052 (3 frascos),
  R053 (2 frascos y 1 tapa con aplicador), R055 (estuche y caja), R058 (frasco y caja), R060 (frasco
  y caja), R061 (caja y frasco), R062 (caja y frasco), R063 (2 polveras), R068 (6 barras con sus 6
  dijes), R072 (2 tarros, 1 tapa con borla, 1 caja y la tarjeta de corazón), R073 (3 tubos) y C012
  (1 sobre).
- Lo impreso se respeta como viene: «La Catelrra» en R055 y la «BB» de R052 con la segunda B al
  revés. La niña de la caja de R058 y la mujer de la caja de R072 conservan pose y rasgos. Lo que la
  original no deja leer se quita en vez de inventarse: la línea del peso en el frasco de R058, la
  impresión trasera que se transparenta al revés en R052 y R060, la etiquetita del costado en R053,
  el borde cortado de la tapa abierta en R063 y las etiquetas de ingredientes de R073, que quedan
  blancas. En R068 la esponjita de la punta de abajo, que la original muestra en la primera y la
  tercera barra y en las demás apenas se adivina, sale en las seis.
- **1 descartada**, se queda la real:
  - R057: la primera escribió «Color Castlor» en la marca cursiva de los seis tubos; el reintento
    escribe «Color Castler» o «Castilex» según el tubo, en lugar de «Color Castle».
- **10 directas**, se queda la real:
  - R045: en la mano, con los dedos sobre el frasco y dos frascos cortados detrás.
  - R048: en la mano, con la caja del fondo cortada por el borde.
  - R049: en la mano, con las cajas del fondo cortadas por el borde.
  - R054: en la mano, con los dedos sobre la polvera y otra cortada detrás.
  - R059: en la mano, con la exhibidora del fondo cortada por el borde.
  - R065: en la mano, con los dedos sobre la polvera y la caja del fondo cortada.
  - R066: en la mano, con el cartel del fondo cortado por el borde.
  - R067: en la mano, con la paleta cortada por la izquierda y otra caja cortada detrás.
  - R070: la foto mide 265×330 y el tubo está en la mano.
  - C013: ya está limpia: el sobre entero, plano y de frente sobre blanco.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 15: 327 aprobadas, 87 directas, 17 descartadas y 222 pendientes de 653,
que salen en 9 tandas.

## Tanda 16 · prioridad 3 (cuidado de la piel: mascarillas, sérums y limpiadores)

Hoja: [tanda-16.jpg](tanda-16.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas.

- **11 aprobadas**, 9 a la primera y 2 con el único reintento:
  - C032: la primera llenó de letras inventadas la línea menuda entre «karité» y «ACID» de la
    ampolla, que la original no deja leer; ahora esa franja queda lisa.
  - C046: la primera escribió «reparis»; ahora dice «Soothes and repairs the skin» como el tubo.
- Piezas contadas contra la original: C014 (2 sobres), C018 (tubo y caja), C020 (caja y tubo), C022
  (caja y tubo), C025 (tarro abierto, tapa, caja y espátula), C027 (caja y frasco), C032 (caja y
  ampolla), C036 (caja y frasco), C037 (frasco y caja), C040 (caja y frasco) y C046 (1 tubo en su
  platito de arroz).
- Las erratas del envase se respetan: «Chacocal» en C020, «MOISTURING» en C022 y «VITMINA» en C040.
  El chino de C014 y C036 sale tal cual. La mujer de C018, la mujer de cómic de C020 y el panda de
  C025 conservan rasgos y pose. Lo que la original no deja leer se quita: los grabados de los
  lingotes de C022, la línea bajo «Eye Mask» en C025 y la palabra de las ampolletas dibujadas en
  C037. En C025 la espátula transparente, que la original muestra cortada por el borde, sale
  entera; en C046 se quitan el espejo y el arroz suelto, y el platito con el arroz se queda porque
  tapa la punta del tubo.
- **1 descartada**, se queda la real:
  - C024: la primera deformó el primer carácter y cambió el último del sello «芦荟精华»; el
    reintento voltea las letras de «ALOE» y vuelve a deformar el primer carácter.
- **13 directas**, se queda la real:
  - C019: la foto mide 703×560, el frasco sale cortado por el borde y lleva encima el sello
    «Cositas Deliciosas».
  - C021: borrosa, con un marco rojo y la caja del fondo cortada por el borde.
  - C023: la foto mide 507×559 y los tubos van dentro de una canasta de alambre.
  - C026: en la mano, con los dedos sobre el frasco y la caja del fondo cortada.
  - C030: en la mano, con la caja del fondo cortada por el borde.
  - C031: la foto mide 370×393 y es un montaje sobre fondo de color.
  - C035: en la mano, con los dedos sobre el frasco y la caja cortada por el borde.
  - C038: ya está limpia: la caja y el frasco enteros sobre blanco.
  - C041: la foto mide 501×652.
  - C042: la foto mide 318×379.
  - C043: la foto mide 485×765 y la caja sale cortada por el borde.
  - C045: la foto mide 370×438 y es un montaje con cerezas.
  - C047: en la mano, con los dedos sobre el tubo y la caja cortada por el borde.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 16: 338 aprobadas, 100 directas, 18 descartadas y 197 pendientes de 653,
que salen en 8 tandas.

## Tanda 17 · prioridad 3 (cuidado de la piel: limpiadores, desmaquillantes y cremas)

Hoja: [tanda-17.jpg](tanda-17.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas. A mitad
de la tanda Codex llegó al tope de uso de la cuenta y se retomó cuando se liberó, a las 13:57.

- **15 aprobadas**, 9 a la primera y 6 con el único reintento:
  - C048: la primera inventó la línea de abajo del tubo y un código en el pliegue; ahora la línea
    dice «BIOAQUA为注册商标，无具体含义», como el tubo, y el pliegue queda liso.
  - C049: la primera cambió 晳 por 哲 en «维生素C晳润洁面乳»; el reintento lo corrige.
  - C050: la primera escribió «CLEANSER» en el sello redondo de la caja; ahora dice «ROSE
    HYALURONIC ACID EXTRACT».
  - C059: la primera inventó «PROFESSIONAL» en la etiqueta menuda bajo «MECOW»; ahora queda lisa.
  - C066: la primera cambió 婵 por 媛 en la marca «韩婵®» y el texto del sello de la caja; el
    reintento copia los dos.
  - C077: la primera cambió dos de las cuatro líneas menudas de los tarros; ahora dicen
    «HYDRATION LOCK WATER», «ANTI-OXIDATION», «ANTI-AGING» y «SHRINK PORES».
- Piezas contadas contra la original: C048 (1 tubo), C049 (caja y tubo), C050 (caja y tubo), C051
  (frasco y caja), C054 (frasco y caja), C055 (frasco y tapa), C056 (2 frascos), C057 (1 frasco),
  C059 (1 frasco), C062 (1 tubo), C065 (caja y tubo), C066 (tarro y caja), C075 (1 tubo), C076
  (tarro y caja) y C077 (2 tarros, uno abierto y otro con su tapa).
- El chino de C048, C049, C051, C062 y C066 sale tal cual. La niña del gorro de fresa y el osito de
  C059 conservan rasgos y pose. Lo que la original no deja leer se quita: las dos líneas menudas y la
  impresión del hombro del frasco de C051, la letra menuda de las insignias de C056 y la etiqueta
  bajo «MECOW» en C059. En C066 el tarro, que en la original va inclinado, queda derecho sobre la
  caja.
- **2 descartadas**, se queda la real:
  - C060: la primera escribió «CLEANSING» en vez de «CLEANING», como dice el tarro, e inventó la
    línea en chino; el reintento corrige el texto, pero borra la mancha verde de detrás de
    «AVOCADO CLEANING CREAM» y el punto de «3.52FL.OZ».
  - C067: la primera y el reintento enredan la línea vertical del costado de la caja,
    «BIOAQUA为注册商标，7为设计元素，无具体含义»; el reintento escribe «BIOAOUA» y cambia tres
    caracteres por otros.
- **8 directas**, se queda la real:
  - C052: la foto mide 451×551.
  - C058: la foto mide 537×522.
  - C064: la foto mide 575×544.
  - C069: en la mano, con los dedos sobre el tubo.
  - C070: la foto mide 619×534.
  - C072: la foto mide 415×447.
  - C073: la foto mide 392×620 y el tubo va en la mano.
  - C074: en la mano, con los dedos sobre el tubo.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 17: 353 aprobadas, 108 directas, 20 descartadas y 172 pendientes de 653,
que salen en 7 tandas.

## Tanda 18 · prioridad 3 (cuidado de la piel: sérums, contornos de ojos, espumas y cremas)

Hoja: [tanda-18.jpg](tanda-18.jpg), contra la foto original completa.

Toda con Codex, cada candidata leída ampliada contra la original, con las piezas contadas. Codex
volvió a llegar al tope de uso de imágenes con los reintentos: el de C097 no se pudo generar y esa
referencia sigue pendiente, con la parada anotada en el plan.

- **12 aprobadas**, 11 a la primera y 1 con el único reintento:
  - C083: la primera inventó la línea china del roll-on, que la original no deja leer; en el
    reintento queda lisa.
- Piezas contadas contra la original: C079 (frasco y caja), C083 (caja, roll-on y tapa), C086 (caja,
  rodillo y tapa), C089 (caja, tubo y tapa), C091 (1 frasco), C092 (caja, frasco y tapa), C093 (caja
  y frasco), C094 (frasco y tapa), C096 (frasco y tapa), C098 (tarro y caja), C101 (tarro y caja) y
  C102 (caja y frasco).
- Las erratas del envase se respetan: «glossyd» en C086. El chino de C102 sale tal cual. El conejito de C096 conserva rasgos y pose. Lo que la
  original no deja leer se quita: la etiqueta rosa de C091. En C089 se quita la crema que salía de
  la boquilla; en C086 la tapa, que en la original está acostada, queda de pie. El tarro dibujado en
  la caja de C098 lleva el texto del tarro real, que en la original apenas se ve.
- **3 descartadas**, se queda la real:
  - C082: la primera cambió 皙润 por 保湿 y la línea «细致眼周 弹润嫩滑»; el reintento corrige las
    dos, pero vuelve a llenar la columna de letra menuda del costado con un texto distinto del de la
    caja en vez de dejarla lisa.
  - C087: la primera cambió la línea china del tubo y la línea vertical de la caja; el reintento
    corrige el tubo, pero la línea vertical sale con caracteres que no existen.
  - C100: la primera escribió «Weler Tender» en el tubo; el reintento empeora: «Jlao Enbollitsh» y
    «Weier Tender».
- **1 pendiente**: C097. La primera cambió 滢 por 莹, 护 por 拍 y enredó la línea de abajo de la
  caja; el reintento no se pudo generar porque Codex llegó al tope. Sigue con su foto real hasta que
  se haga.
- **9 directas**, se queda la real:
  - C078: la caja acostada del fondo, con el frasco encima, sale cortada por el borde derecho.
  - C080: la foto mide 529×529.
  - C081: la foto mide 514×514.
  - C084: la foto mide 310×477.
  - C085: la caja sale cortada por el borde izquierdo, con la marca «wonder» partida.
  - C088: la foto mide 274×501.
  - C090: en la mano, con los dedos sobre el tubo.
  - C095: es un montaje publicitario con íconos, textos y espuma.
  - C099: en la mano, con los dedos sobre los tubos.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 18: 365 aprobadas, 117 directas, 23 descartadas y 148 pendientes de 653,
que salen en 6 tandas.

## Tanda 19 · prioridad 3 (cuidado de la piel: sérums, toallitas, protectores solares y tónicos)

Hoja: [tanda-19.jpg](tanda-19.jpg), contra la foto original completa.

Toda con Gemini (Nano Banana) en el Chrome de Steven, un chat nuevo por producto, porque Codex y
ChatGPT comparten el tope de uso de imágenes y estaban parados hasta la noche. C097, que se había
quedado pendiente en la tanda 18, tuvo su reintento aquí. Cada candidata se leyó ampliada contra la
original, con las piezas contadas, y el registro anota qué herramienta hizo cada una.

- **12 aprobadas**, 9 a la primera y 3 con el único reintento:
  - C106: la primera cambió «修» por «傪» y «底» por «庡» en la línea china del frasco; en el
    reintento, con los nueve caracteres pedidos uno a uno, se lee «水嫩修护肌底精华液».
  - C110: la primera revolvió «补水滋润 莹润焕颜» en la caja; en el reintento se lee bien en la caja
    y en el frasco.
  - C118: la primera puso el tubo sobre una tapa cilíndrica plana; en el reintento lleva la tapa
    rosada redonda de la original.
- Piezas contadas contra la original: C105 (caja y frasco), C106 (caja y frasco), C107 (2 paquetes),
  C108 (1 paquete), C110 (frasco y caja), C114 (caja y frasco), C115 (3 cajas y 1 tubo), C116 (caja
  y tubo), C117 (caja y frasco), C118 (caja y tubo), C120 (caja y tubo) y C121 (caja y frasco).
- Las erratas del envase se respetan: «TENDER SKIN E LASTIC» en C105, «MOISTURIZ» cortado en C106 y
  «Suns creen» partido en C116. Las caras dibujadas conservan rasgos y pose: la chica de C108, las
  cuatro de C115, los dos tigres de C116, las dos chicas de C118 y las dos que guiñan en C120. Lo que
  la original no deja leer se quita: el costado de la caja de C105 y la línea borrosa de la caja de
  C106. C117 es el mismo archivo que C114, así que lleva la misma foto de estudio.
- **7 descartadas**, se queda la real:
  - C097: Codex cambió 滢 por 莹 y 护 por 拍; el reintento con Gemini corrige el frasco y la línea de
    arriba, pero el frasco dibujado en la caja lleva «泊泉雅» revuelto y la línea de abajo sale
    trocada en vez de «BIOAQUA为注册商标，无具体含义».
  - C103: el sello pequeño del frasco salió revuelto («NATURAL E3TRACTION») y en el reintento siguió
    revuelto y además escribió «dry fine linne».
  - C123: el sello redondo de la caja, que en la original se lee «ROSE HYALURONIC ACID» y «EXTRACT»,
    salió con letras revueltas en la primera y en el reintento.
  - C124, C125, C126 y C127, las aguas de Athos: Gemini no logra escribir bien la etiqueta dorada ni
    pidiéndola letra por letra. El sello «Fórmula Mejorada» sale como «Fgamwo Mejotade», «Dómula
    Mejórada», «Fórmule Mejərada», «Fórniuls Mejorsña» o «Fermele Majarade»; el año 1956 sale como
    «10o6», «1990» o revuelto; y en C125 aparecen «Vitamine», «Fredición», «Tonifice» y «Reafirms».
    C124 se había dado por buena a la primera; al revisar el sello de cerca volvió a la cola, tuvo
    su reintento y se descartó.
- **6 directas**, se queda la real:
  - C104: la foto mide 520×582.
  - C111: la caja sale cortada por el borde izquierdo y desenfocada, detrás de las flores.
  - C112: la caja sale cortada por el borde de arriba, con «BIOAQUA» partido.
  - C113: en la mano, con los dedos sobre el frasco.
  - C119: en la mano, con los dedos sobre el frasco.
  - C122: ya es una foto publicitaria de estudio, con las rosas de fondo.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 19: 377 aprobadas, 123 directas, 30 descartadas y 123 pendientes de 653,
que salen en 5 tandas.

## Tanda 20 · prioridad 3 (sets y cuidado de la piel)

Hoja: [tanda-20.jpg](tanda-20.jpg), contra la foto original completa.

Casi toda con Gemini (Nano Banana) en el Chrome de Steven, un chat nuevo por producto, con las mismas
reglas: un solo reintento, piezas contadas y cada candidata leída ampliada contra la original. Gemini
llegó a su tope de imágenes hacia las 17:35 («Límite alcanzado. Restablecimiento: 21:08»), y C158,
C159, C160 y C162 quedaron pendientes con la parada anotada en `data/fotos-plan.json`. Desde las
22:21 se cerraron con Codex, que desde ahora hace los sets y kits de 4 piezas o más; Gemini sigue con
los productos sueltos y de 2 o 3 piezas.

- **9 aprobadas**, 7 a la primera y 2 con el único reintento:
  - C132: la primera dejó borrosa la línea china pequeña del frasco, con «精» y «华» deformados; en
    el reintento, con los diez caracteres pedidos uno a uno, se lee «泊泉雅祛痘嫩肤精华液».
  - C158, con Codex: la primera de Gemini escribió «SERAM» en vez de «CREAM» y al quitar el fondo se
    perdió la caja blanca; el reintento con Codex deja la caja abierta con su bandeja y las seis
    piezas Rice Raw Pulp con sus textos, y las líneas menudas que la real no deja leer quedan lisas.
  - C160, con Codex a la primera: las cinco piezas Senana Marina con sus textos en inglés y chino.
- Piezas contadas contra la original: C132 (caja y frasco), C134 (2 tubos), C138 (3 frascos), C139
  (caja y frasco), C144 (1 frasco), C145 (1 botella), C146 (caja y frasco), C158 (caja y 6 piezas) y
  C160 (5 piezas).
- Las erratas del envase se respetan: «TENDER SKIN E LASTIC» en C138 y «CLENASING» en C160. Lo que
  la original no deja leer se quita: la línea china enmarcada de letra menuda de C134 y el párrafo y
  la línea roja que dan la vuelta al frasco de C144.
- **13 descartadas**, se queda la real. Gemini no sostiene la letra pequeña de los sets: aunque se
  le pidan las palabras letra por letra, en el reintento aparecen otras erratas.
  - C159: la primera de Gemini trocó el contorno de ojos y el tarro; el reintento con Codex copia
    bien el set Paulis, pero el sérum dice 10 ml ℮0.33 y la real dice 15 ml ℮0.53.
  - C162, con Codex en los dos intentos: el tubo pequeño sale con letra trocada; la primera inventa
    un código en la tapa y escribe «ACNES EMOHNS», y el reintento escribe «泊泉雅祛细细滑嫩肤霜»,
    «ACNRE REOYING» y «COSSPARING CREAM».
  - C128 y C129, los aceites corporales de Athos: como las aguas de la tanda 19, el sello y la
    etiqueta dorada salen con erratas en la primera y en el reintento («Fármula Mejoraes», «Fòrmule
    Mejorads», «Desde 1556», «Rebjjante», «Aqticelulitis»).
  - C131: la primera puso «珀莱雅», que es otra marca, en vez de «泊泉雅»; el reintento lo corrige,
    pero la línea de abajo sale «BIOAQUA为注朋商标，无具休含义».
  - C133: la primera corrigió la errata impresa «ACNER EMOVING»; el reintento la copia en la caja,
    pero trueca las letras pequeñas del tubo.
  - C140: el borde vertical de la caja salió escrito con caracteres deformados; el reintento lo deja
    liso, pero escribe «Lip 'Maak» y cambia «唇» por «盾».
  - C148: la primera trocó el pie de la caja y escribió «Crystal Mugcle»; el reintento deja el pie
    liso, pero el frasco dice «Cryaal Muscle».
  - C151: los cuatro renglones del frasco salieron trocados; el reintento escribe «SAUGYLIC ACID»,
    «CEGOLATE OIL SECRETION» y «NET:25ml» en vez de 35 ml.
  - C152: «ANTIOXIDANT MSISTURNIZ» y «Noutishing» en la primera; «ANTIOKIDANT», «Sea fenual
    extrast» y «Anti-Wrmkle Nousishing» en el reintento.
  - C155: la primera cambió 30 ml por 50 ml en el frasco; el reintento escribe «Elasticity
    Motaturtslog» y «Arecado Babade Motalurtsing», con las líneas chinas trocadas.
  - C156: «HIEN CONCENTNATIEN VE SATBACT» y «18X ANTIOXIDANT» en la primera; «MOISTURIZING LOOK
    WATER», «FIRM ELARTIC AND PLAWLESS» y «BROSNTEN FACE SERUM» en el reintento.
  - C157: «ANTLOSIDATION» y «ANTI-DAIGATION» en la primera; «BEBPCY CLEANS PORES», «SHRONA PORES» y
    «ANTI-ANDRATION» en el reintento, y el tubo de ojos sigue con letras inventadas.
- **3 directas**, se queda la real:
  - C135: ya es la foto de catálogo sobre blanco, y mide 630×800.
  - C136: la foto mide 482×716.
  - C154: el tubo de contorno de ojos sale cortado por el borde derecho, con «BIOAQ» partido.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 20: 386 aprobadas, 126 directas, 43 descartadas y 98 pendientes de 653,
que salen en 4 tandas.

## Tanda 21 · prioridad 3 (sets de cuidado de la piel y brochas)

Hoja: [tanda-21.jpg](tanda-21.jpg), contra la foto original completa.

Desde aquí, por indicación del orquestador, los productos sueltos y de 2 o 3 piezas se hacen con Gemini
(Nano Banana) en el Chrome de Steven, un chat nuevo por producto, y los sets y kits de 4 piezas o más
con Codex. Mismas reglas: un solo reintento, piezas contadas y cada candidata leída ampliada contra la
original. Ninguna herramienta llegó a su tope en esta tanda.

- **10 aprobadas**, 9 con Codex a la primera y 1 con Gemini en el reintento:
  - B028, con Gemini: en la primera la banda pequeña bajo el título de la caja salió «vniabing»; en el
    reintento queda lisa, con «BRUSH DRYING/STORAGE RACK» y sus cuatro líneas cortas.
  - C164: el código en relieve del pliegue del tubo copia el de la real.
  - B033: el personaje impreso en el estuche conserva sus rasgos, como en la real.
- Piezas contadas contra la original: C164 (5), C165 (8: caja y frasco del sérum, limpiador, agua
  esencia, cajita, sobre, tarro y caja de la crema), B013 (7 brochas y la caja), B019 (5 en el
  blíster), B022 (8 brochas en el blíster), B025 (7 brochas), B028 (soporte y caja), B033 (5 brochas,
  encrespador y esponja), B034 (12 piezas) y B036 (estuche y 24 herramientas, en el mismo orden).
- Lo que la original no deja leer se quita, y lo que el producto tapa en la real no se escribe:
  «Sweet beauty» queda tapado por las brochas en B013, como en la real.
- **1 descartada**, se queda la real:
  - C163, con Codex: la primera cambió «ANTI-AGING» por «BALANCE OIL» en los frascos; el reintento lo
    corrige en el tónico y la loción, pero el gotero dice «ANTI-OBIDATION» y «ANTI-GGING» y el tarro
    «ROSE HYALDRONIC ACID».
- **10 directas**, se queda la real:
  - B011, B016, B017, B018, B024 y B031: la foto mide menos de 530 px de lado (de 408×378 a 522×507).
  - B010, B032 y B035: las brochas salen en la mano, con los mangos cortados por un borde.
  - B015: las 15 brochas negras salen sueltas y cortadas por los bordes izquierdo, derecho e inferior.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 21: 396 aprobadas, 136 directas, 44 descartadas y 77 pendientes de 653,
que salen en 4 tandas.

## Tanda 22 · prioridad 3 (brochas, esponjas, espejos y accesorios)

Hoja: [tanda-22.jpg](tanda-22.jpg), contra la foto original completa.

Con el mismo reparto: los productos sueltos y de 2 o 3 piezas con Gemini (Nano Banana) en el Chrome de
Steven, un chat nuevo por producto, y los sets de 4 piezas o más con Codex. Mismas reglas: un solo
reintento, piezas contadas y cada candidata leída ampliada contra la original. Ninguna herramienta
llegó a su tope en esta tanda.

- **16 aprobadas**, todas a la primera: 10 con Gemini (B039, A010, A021, A026, A028, A030, A031,
  A035, A044 y A048) y 6 con Codex (B038, A009, A025, A038, A039 y A043).
  - A025: los cinco espejos conservan sus dibujos y textos, con «Cute girl, Lovely girl, girl.» en los
    dos «Girl Lover's Club», como en la real; las niñas y el gato conservan sus rasgos.
  - A038: los siete espejos con sus textos («Bu~», «LOVE~», «Princess», «finger heart» y «Love mom»)
    y sus marcos rosado, turquesa y durazno.
  - B039: «TRENDY BY CAMILA ORREGO» se escribe porque en la real se lee.
- Piezas contadas contra la original: B038 (3 portabrochas y 5 brochas), B039 (frasco y caja), A009
  (caja y 4 esponjas), A010 (2 borlas), A021 (1 neceser), A025 (5 espejos), A026 (2 esmaltes), A028
  (3 diademas, en el mismo orden), A030 (1 diadema, con el moño de lunares 3, 1 y 3), A031 (3
  diademas), A035 (2 brochas de silicona), A038 (7 espejos), A039 (4 cepillos en su bolsa), A043
  (caja con 2 borlas y 3 sueltas), A044 (esponja y borla) y A048 (tijeras en su cartón).
- Lo que la original no deja leer se quita: las líneas pequeñas del cartón de A035 y de A048 y la
  letra menuda de la caja de A043. Lo que el producto tapa en la real no se escribe: «Eyebrow
  Scissors» queda tapado por las tijeras en A048.
- **Ninguna descartada.**
- **9 directas**, se queda la real:
  - B040, A014, A023 y A047: ya son la foto de catálogo sobre blanco.
  - A022, A027, A041 y A042: la foto mide menos de 600 px de lado (de 370×359 a 563×581).
  - B043: los pinceles salen en la mano, con los mangos cortados por el borde inferior.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 22: 412 aprobadas, 145 directas, 44 descartadas y 52 pendientes de 653,
que salen en 3 tandas.

## Tanda 23 · prioridad 3 (esponjas, cosmetiqueras, cepillos y herramientas)

Hoja: [tanda-23.jpg](tanda-23.jpg), contra la foto original completa.

Con el mismo reparto: los productos sueltos y de 2 o 3 piezas con Gemini (Nano Banana) en el Chrome de
Steven, un chat nuevo por producto, y los sets de 4 piezas o más con Codex. Mismas reglas: un solo
reintento, piezas contadas y cada candidata leída ampliada contra la original. Ninguna herramienta
llegó a su tope en esta tanda.

- **19 aprobadas**, 17 a la primera y 2 con el único reintento: 11 con Gemini (A053, A060, A061,
  A062, A064, A066, A067, A068, A078, A086 y A087) y 8 con Codex (A055, A056, A057, A058, A069, A075,
  A083 y A084).
  - A061: la primera inventó la línea gris menuda de la caja Malian; en el reintento queda lisa y el
    resto se lee como en la real, con «不易起球 / 柔润细腻 / 吸水性好», «全包裹净角质化妆棉» y «120片».
  - A078: la primera inventó letra menuda y el recorte se comió el borde de la caja; el reintento,
    sobre fondo gris carbón, deja la caja RubyFace entera con su colgador y sin el código de barras.
  - A056 y A084: la muchacha dibujada en la caja conserva sus rasgos; A069: los cinco antifaces de
    peluche conservan sus caras bordadas.
  - A075: se quita la etiqueta de precio pegada en la caja.
  - A086: la real muestra dos joyeros iguales y queda uno.
- Piezas contadas contra la original: A053 (2 cartones de pinzas), A055 (frasco y 5 esponjas sueltas),
  A056 (caja y 4 borlas sueltas), A057 (caja y 4 esponjas sueltas), A058 (2 cajas y 3 esponjas
  sueltas), A060 (1 piedra), A061 (1 caja), A062 (bolsa y 2 discos), A064 (neceser y estuche), A066,
  A067 y A068 (1 cosmetiquera cada una), A069 (5 antifaces y la bolsa de gel), A075 (exhibidor con los
  cepillos de zorro, conejo y los dos osos en sus filas), A078 (caja con 2 cepillos), A083
  (limpiador, 3 boquillas de repuesto, cable y bandeja),
  A084 (estuche con 6 agujas), A086 (1 joyero) y A087 (1 lámina).
- Lo que el producto tapa en la real no se escribe: «Eyebrow Tweezers» queda tapado por la pinza en
  A053 y el distintivo de 50 por el disco en A062.
- **2 descartadas**, se queda la real:
  - A051: la primera añadió una línea en español y otra ilegible bajo «CONTÉM»; el reintento deja los
    textos bien, pero cambia el agujero de colgar y pone dos flores donde la franja morada lleva puntos.
  - A065: las tres líneas menudas de la etiqueta salen deformadas en los dos intentos («EXPLOIHVG
    GITTERENT», luego «MUIAWS» y «PIEFERENT»).
- **4 directas**, se queda la real:
  - A063: los discos salen en la mano y el paquete cortado por el borde derecho.
  - A071: las colas de los 4 moños salen cortadas por los bordes izquierdo y derecho.
  - A073: la foto mide 500×500.
  - A076: ya es la composición de catálogo sobre blanco.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 23: 431 aprobadas, 149 directas, 46 descartadas y 27 pendientes de 653,
que salen en 2 tandas.

## Tanda 24 · prioridad 3 (accesorios, bisutería, espejos y cosmetiqueras)

Hoja: [tanda-24.jpg](tanda-24.jpg), contra la foto original completa.

Con el mismo reparto: los productos sueltos y de 2 o 3 piezas con Gemini (Nano Banana) en el Chrome de
Steven, un chat nuevo por producto, y los sets de 4 piezas o más con Codex. Mismas reglas: un solo
reintento, piezas contadas y cada candidata leída ampliada contra la original. Ninguna herramienta
llegó a su tope en esta tanda.

- **19 aprobadas**, 17 a la primera y 2 con el único reintento: 16 con Gemini (A089, A091, A095,
  A100, A105, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116 y N009) y 3 con Codex (A090,
  A093 y A099).
  - A105 y A110: en la primera el recorte se comió la tarjeta blanca de los topos y las bolsitas
    perladas de las argollas; el reintento, sobre fondo oscuro, las conserva enteras.
  - A090: el nombre de la marca, que la diadema tapa en la real, no se escribe; el elefante rosado
    conserva su dibujo.
  - A100: «WAHSBAG» se deja con la grafía que trae impresa.
  - A112 y N009: los conejos y la cara de gato conservan sus rasgos.
  - A116: el mango, que la foto corta, se completa liso y negro; completar una pieza cortada no es
    inventarla.
- Piezas contadas contra la original: A089 (1 lámina), A090 (3 cajas y la diadema suelta), A091
  (balaca, esponja y cepillo), A093 (5 diademas), A095 (3 neceseres), A099 (bolsa, 3 neceseres y 3
  monederos), A100 (3 neceseres), A105 (tarjeta con 6 topos), A107 (tarjeta y 2 pares), A108 (2
  pares), A109 (tarjeta con 3 pares), A110 (3 bolsas con su par), A111 (1 par), A112 (2 espejos),
  A113, A114 y A115 (1 espejo cada uno), A116 (1 separador) y N009 (1 morral).
- **2 descartadas**, se queda la real:
  - A088: en los dos intentos el retrato impreso de la modelo sale con otra cara; una cara cambiada
    en el empaque no se acepta.
  - A102, con Codex: la primera escribió «no te das por vencido» en el termo pequeño; el reintento lo
    corrige, pero en los dos intentos el dije rosado, que en la real es una galleta con dos ojos, sale
    como una flor, y las uvas lilas como una florecita.
- **4 directas**, se queda la real:
  - A096: el estampado reproduce una marca registrada ajena y no se regenera.
  - A097 y A098: ya son la foto de catálogo sobre blanco.
  - A103: es una persona modelando la pijama; no se recrea a una persona ni se inventa la prenda.
- Ninguna cambió el color del envase ni añadió tapas, cajas o caras que la original no muestra.

Conteo al cerrar la tanda 24: 450 aprobadas, 153 directas, 48 descartadas y 2 pendientes de 653,
que salen en 1 tanda.

## Tanda 25 · prioridad 3 (niñas), cierre de R8-A

Hoja: [tanda-25.jpg](tanda-25.jpg), contra la foto original completa.

Las dos últimas referencias del plan. N010 es un set de cuatro piezas y se hizo con Codex.

- **1 descartada**, se queda la real:
  - N010, con Codex: la primera escribió «Kiss Béauty» con tilde aguda, y la real dice «Kiss
    Bèauty»; el reintento pone bien la tilde, pero quita el ® que la real lleva impreso en los tres
    labiales. Las dos niñas dibujadas sí conservaban sus rasgos.
- **1 directa**, se queda la real:
  - N011: el bolso reproduce un personaje de una marca ajena y no se regenera.

Conteo final de R8-A: 450 aprobadas, 154 directas, 49 descartadas y ninguna pendiente de 653. Las
aprobadas se montan primero en la ficha; las directas y las descartadas siguen con la foto real.
