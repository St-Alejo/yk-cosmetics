# R9.5 · Portada «Tocador», kits como foto de grupo y buscador con foto

La quinta fase de R9 «Vitrina» (PLAN-R9.md §7). Rehace la primera pantalla y las secciones de la
portada, compone los kits como una sola foto de grupo y le pone foto, precio y atajos al buscador.

## El Tocador (`components/portada/PortadaTocador.tsx`, `Tocador.tsx`)

- **La primera pantalla.** A la izquierda, el titular fino («Maquillaje en Pasto, al detal y por
  mayor»), la frase con las 653 referencias y el mínimo de $150.000, y el botón del modo: «Ver el
  catálogo» o «Armar mi pedido mayorista». En «Para mí» va al lado «Surtir mi negocio», en el tono
  del fondo; en «Para vender» queda un solo botón. Debajo, la fila de datos: «653 referencias ·
  $150.000 pedido por mayor · Barrio Obrero». A la derecha, a sangre y a toda la altura, el Tocador.
  En el celular va debajo de los botones y del interruptor «Precios: Para mí / Para vender».
- **Cuatro composiciones**, de cinco recortes de estudio sobre el mismo suelo, con productos reales
  del catálogo:
  - cuidado facial: C029, C034, C028, C077 y C048;
  - labios: L046, L010, L039, L016 y L036;
  - ojos: P045, P071, P006, P016 y P044;
  - niñas: N009, N004, N012, N002 y N005.
- **Rótulo de espécimen** de la pieza principal: nombre, precio al detal o por mayor según el modo,
  referencia y «Ver», que abre la ficha. Cada pieza de la composición también abre su ficha.
- **Movimiento** (PLAN-R9 §4):
  - cambia cada 7 s; la composición nueva aparece en 800 ms y la anterior se apaga en 480 ms, así
    a mitad del cruce no se ven las dos enteras una encima de otra;
  - los productos de la nueva suben 12 px escalonados de a 60 ms (640 ms, curva expo);
  - el brillo cruza la pieza principal 360 ms después del cambio;
  - el rótulo anterior sale en 120 ms y el nuevo entra en 400 ms cuando ya se fue: los dos textos
    nunca se cruzan;
  - solo `opacity` y `transform`, sin rebotes.
- **Se detiene** con el puntero encima (solo ratón), con el foco del teclado adentro, con la
  pestaña oculta, cuando el Tocador sale de la vista y con su botón de pausa. Con «reducir
  movimiento» se queda en la primera composición, sin botón de pausa; los puntos siguen sirviendo
  para elegir. Sin JavaScript se ve la primera, sin controles.
- **Accesibilidad.** Es un grupo con `aria-roledescription="carrusel"`. Cada composición es un grupo
  «Cuidado facial, 1 de 4»; las que no están a la vista son `inert` y `visibility: hidden`, fuera
  del orden del teclado y del árbol accesible. Sus rótulos, además, `aria-hidden`: son
  alternativas ocultas, como las diapositivas de un carrusel, y así la página quieta no tiene texto
  invisible. Los puntos llevan el nombre del tema y `aria-current`; el botón de pausa cambia su
  etiqueta («Detener las composiciones» / «Seguir cambiando las composiciones»).
- **Carga.** Solo la primera composición pide sus fotos al cargar, con la principal en
  `fetchPriority="high"`. La siguiente las pide 2 s antes de entrar, y solo si el Tocador sigue
  girando a la vista; al pasar por un punto o elegirlo se piden las de esa composición. Así quien
  baja sin mirarlo no carga composiciones que no va a ver. La primera versión pedía las tres 1,2 s
  después del `load`, y eso subía la portada recorrida entera a 1,7 MB de imágenes (ver
  Rendimiento).

### Cómo se compone un grupo (`lib/grupo.ts`, `data/cajas-fotos.json`)

- `scripts/cajas_fotos.py` mide la caja de cada producto en su primera foto recortada (nivel 1):
  los píxeles con alfa mayor que 200, sin la sombra horneada. Quedan 647 cajas, en fracciones del
  lienzo de 800 × 1000.
- El escenario es un cuadrado de lado `--u = min(100cqw, 140cqh)` apoyado abajo y al centro de la
  caja que lo contiene (`container-type: size`). La misma composición sirve en una baldosa
  apaisada, en una cuadrada y en la columna alta de la portada. Ninguna plantilla sube más de 0,7
  del lado, así que el cuadrado puede ser más alto que la caja.
- Cada pieza es un enlace (o un `span`) del tamaño de la caja del producto, con la foto corrida
  por dentro: el área que responde al puntero es el producto, no el lienzo transparente.
- Plantillas de 1 a 5 piezas. La pieza de mayor área va al centro (si la plantilla lo tiene) y
  las más altas van atrás. El Tocador usa sus propios lugares y anchos por composición
  (`LUGARES_TOCADOR` y `COMPOSICIONES_TOCADOR` en `lib/portada.ts`).

## Kits como foto de grupo (`components/FotoGrupo.tsx`)

- **Portada, «Elige por presupuesto».** Cada kit es una sola foto con sus productos sobre el mismo
  suelo, en lugar de piezas diminutas en baldosas de colores. Al pasar el puntero, la foto se
  acerca a 1,02.
- **/kits.** Los kits por presupuesto y los surtidos para vender, igual. Ahí cada producto de la
  foto abre su ficha. La cosmetiquera se queda.

## Las secciones de la portada

- **Zonas.** La pieza de cada zona está en una baldosa de vitrina, en la escena de siempre, en
  vez del beso de color. En el celular, el carrusel de zonas usa la misma baldosa.
- **Franja mayorista en tinta.** Es la franja fuerte de la página (PLAN-R9 §2: 20 % tinta). La
  bolsa dibujada pasa a porcelana con el beso del logo al frente. Los pasos que no están activos
  van en porcelana al 58 % (6,4:1 sobre la tinta) y el activo en porcelana plena. La barra del
  mínimo corre sobre porcelana al 15 %. La foto del mosaico que sigue va en la escena.
- **Ofertas en rejilla.** La misma baldosa del catálogo: «Oferta −N %» en beso, el precio de antes
  tachado y debajo el ahorro o la promoción por cantidad. Cinco columnas en escritorio, tres en
  tableta y carrusel en el celular, con «Ver las 5 ofertas».
- Siguen igual la escena del labial, «Elegidos de cada zona», las marcas y la visita.

## Buscador con foto (`components/Buscador.tsx`, `lib/buscar.ts`)

- **Sugerencias.** Cada producto trae su miniatura de vitrina (56 px, antes 44), la referencia y
  el precio a la derecha: al detal, o por mayor en «Para vender».
- **Vacío.** Al entrar al campo (o con una sola letra) ofrece atajos: las 8 categorías y las 6
  marcas con más referencias, cada una con su conteo. Las marcas se cuentan en el servidor al
  armar `/indice-busqueda.json` (`marcasPrincipales()` en `lib/indice.ts`), así que no hay marcas
  inventadas y ese código no viaja en el JS de cada página. Funcionan con el ratón y con las
  flechas y Enter. Las categorías llevan a su página; las marcas, a la búsqueda.
- **Lista con scroll.** Con fotos, las sugerencias pasan del alto máximo (576 px). El scroll va
  en la lista misma (`role="listbox"`, la que nombra `aria-controls`), no en su envoltura: así es
  el patrón del combobox y axe no la marca como zona sin teclado. Como el foco se queda en el
  campo (`aria-activedescendant`), la opción activa se trae a la vista al moverse con las
  flechas; la página no se mueve.

## La barra del pulgar y el inspector

En el celular el inspector toma una pantalla cada 844 px y marca el texto grande (24 px o más) que
queda bajo la barra del pulgar en ese momento. Con el Tocador la primera pantalla creció, y dos
textos cayeron justo ahí: el título de la escena del labial («Al detal y por mayor», pantalla 2) y
el «$150.000» de la franja (pantalla 7).

Para no corregir a ciegas, la regla se simuló con las posiciones reales de la build, emulando el
celular como el inspector (táctil, sin hueco de barra de desplazamiento, `scrollTo` más 2 px de
rueda); con la página sin tocar da exactamente sus mismos hallazgos. Se libran los dos con tres
ajustes que solo tocan el celular:

- el Tocador mide `100vw + 2,5rem` de alto (antes `100vw`): más aire entre los controles de arriba
  y los productos;
- «Elige por presupuesto» y la franja mayorista llevan 128 px de margen arriba (antes 112). Para
  la franja sirve cualquier valor entre +8 y +48 px; se eligió +16, en el medio, para que un cambio
  pequeño arriba no lo vuelva a tapar.

Es la misma clase que los tres casos ya aceptados de la ficha y /mayoristas: un texto grande que
pasa bajo una barra fija justo en el borde de una pantalla.

## Rendimiento

Medido sobre la build local (`YK_INDEXAR=1`), con la base R9.4 (0fa7c6c) en un worktree en el
puerto 3111 y las dos builds alternadas en cada vuelta (`$S/r9/lh/ab.sh`).

**Lighthouse móvil**, mediana de 3 vueltas, R9.4 → R9.5:

| Página | Rendimiento | LCP | TBT | CLS |
|---|---|---|---|---|
| Portada | 99 → 98 | 1,44 → 1,58 s | 128 → 145 ms | 0 |
| /labios | 99 → 100 | 1,21 → 1,21 s | 92 → 80 ms | 0 |
| Ficha | 100 → 99 | 1,59 → 1,66 s | 32 → 102 ms | 0 |
| /kits | 98 → 98 | 1,29 → 1,28 s | 176 → 143 ms | 0 |
| /pedido | 100 → 100 | 0,91 → 0,91 s | 26 → 39 ms | 0 |

- Accesibilidad y buenas prácticas, 100 en todas. SEO 100, salvo /pedido (69 en las dos builds:
  la bolsa lleva su propio noindex).
- El TBT de la ficha y de la portada se repitió con 5 vueltas, por ser los más altos: ficha 58 → 77
  ms (rangos 31–122 y 28–131) y portada 163 → 61 ms. Es el ruido de esta máquina, no un cambio:
  la ficha no cambió en esta fase.
- El LCP de la portada sube 0,14 s en las dos tandas: el elemento LCP es ahora la foto principal
  del Tocador. Queda bajo el límite de 2,0 s.
- Lighthouse se midió antes del último arreglo del buscador (la lista con scroll y las marcas
  contadas en el servidor), que solo resta JS.

**JS de primera carga** (brotli), R9.4 → R9.5: portada 137,56 → 137,86 KB, /labios 138,91 →
139,72, ficha 137,46 → 138,27, /kits 134,68 → 135,49, /pedido 134,08 → 134,89. Todas bajo 140.
El buscador nuevo suma unos 0,8 KB en cada ruta; contar las marcas en el servidor devolvió 0,24 KB.
/labios queda a 0,28 KB del límite: el análisis de paquetes de R9.6 tiene que abrir margen ahí
(por ejemplo, cargar el desplegable del buscador al primer foco, como el cajón).

**Imágenes de la portada** (bytes de imagen transferidos, en MiB, misma medida para las dos
builds):

| | A la carga | Recorrida entera |
|---|---|---|
| Celular, R9.4 → R9.5 | 0,13 → 0,14 | 1,40 → 1,43 |
| Escritorio, R9.4 → R9.5 | 0,08 → 0,12 | 1,44 → 1,44 |

- «Recorrida entera» baja la página de 400 en 400 px y espera a que no haya red: cuenta todo lo
  diferido. Es más estricta que la medida de R1 (1,4 MB en 34 archivos), así que R9.4 ya estaba
  en el límite con ella; R9.5 no lo sube.
- La primera versión del Tocador pedía las otras tres composiciones a los 1,2 s del `load` y
  llevaba la portada a 1,72 MiB en celular y 1,66 en escritorio. Ahora cada composición pide sus
  fotos poco antes de entrar (ver «Carga» arriba).

**INP** con la CPU 4× más lenta, tres rondas aisladas: «Agregar» 72/80/48 ms (R9.4: 72/64/72),
abrir el cajón 64/104/72, agregar desde el cajón 40/56/40.

## Inspector

13 páginas a 390, 768 y 1440 px. Quedan solo los 6 FAIL ya aceptados en R9.3: tres covered-text a
390 px bajo la barra del pulgar (mayoristas «+45 %» y «También en…» en las dos fichas) y «al detal»
a 11 px del borde a 1440 px en la baldosa que la fila corta a propósito (portada y dos fichas). La
portada salió de la lista de covered-text (ver «La barra del pulgar»), y su reduced-hidden de los
rótulos ocultos se resolvió con `visibility: hidden` y `aria-hidden`.

## Pruebas

- **Totales:** unitarias 69/69; Playwright 293 pasan y 51 omitidas (las de un tamaño en los otros)
  con `--workers=1`; tsc y eslint limpios; build sin errores; privacidad 0.
- Con 3 workers, «filtrar, abrir una ficha y volver» falla a veces en escritorio. La traza muestra
  el clic y la petición de la ficha al instante, y al servidor tardando 4,3 s en responder una
  página prerenderizada que en reposo sale en 8 ms: es la máquina cargada (lo mismo que se vio en
  R9.3). Contra R9.4 la página de categoría hace las mismas precargas (20 y 22). Con un worker
  pasa, y sola pasa 9 de 9.
- **Unitarias** (`tests/buscar.test.ts`): el buscador vacío ofrece las 8 categorías en el orden del
  catálogo y 6 marcas, cada una con su cuenta real y de mayor a menor.
- **Playwright** (`e2e/portada.spec.ts`), en lugar de las dos pruebas del arco:
  - el Tocador cambia cada 7 s (con el reloj de Playwright), se detiene con el puntero en
    escritorio y con su botón, y sigue al soltarlo;
  - los puntos eligen la composición, las otras tres quedan `inert` y sus productos abren la
    ficha;
  - con «reducir movimiento» no cambia solo en 20 s, no hay botón de pausa y los puntos funcionan.
- **Buscador** (`e2e/catalogo.spec.ts`): vacío ofrece 8 categorías y 6 marcas, y con la flecha
  y Enter abre /sombras.
- **axe con el buscador abierto** (`e2e/accesibilidad.spec.ts`), vacío y con «labial». Es nueva y
  encontró un fallo real: con las filas con foto, la envoltura del desplegable quedaba con scroll y
  sin nada enfocable (`scrollable-region-focusable`). Se arregló pasando el scroll a la lista.
- axe sigue sin fallos graves en las 14 páginas de siempre, la portada y /kits incluidas.

## Capturas (`portada-kits/`)

Tomadas sobre la build local (`YK_INDEXAR=1`, puerto 3110):

- `portada-{0,50,100}-{1440,390}.jpg`: la portada al 0, 50 y 100 % de su recorrido, con movimiento.
  Al 50 % en escritorio la escena del pedido está a mitad de su recorrido (primer paso activo,
  bolsa aún vacía), que es como se ve al bajar.
- `portada-{0,50,100}-{1440,390}-quieto.jpg`: lo mismo con «reducir movimiento»: la página
  terminada, con la bolsa llena y todos los pasos.
- `tocador-{0,50,100}-{1440,390}.jpg`: un cambio de composición (cuidado facial → labios) al 0, 50
  y 100 % del fundido, provocado con el punto «Labios» (el fundido es el mismo que el del cambio
  solo). A mitad del cruce queda un solo rótulo.
- `buscador-vacio-{1440,390}.jpg` y `buscador-labial-{1440,390}.jpg`: el buscador con los atajos
  y con sugerencias con foto y precio.
