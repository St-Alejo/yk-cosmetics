# YK Cosmetics · Plan de rediseño (fase final «Planeación y rediseño»)

Fecha: 16-dic-2026. Parte de la tienda publicada en https://yk-cosmetics.vercel.app (fases 1 a 7 del
`PLAN.md` cerradas). Este plan no cambia el catálogo, los precios, la bolsa ni el pedido por WhatsApp: cambia
cómo se mueve y se siente la tienda, y le suma dos piezas 3D de marca.

## 0. Resumen

La tienda ya vende bien en papel: catálogo completo, dos públicos, pedido por WhatsApp y Lighthouse móvil de
99–100. Le falta lo que hace memorables a las mejores tiendas de cosmética: un objeto que se pueda mirar desde
todos los lados, títulos que llegan como impresos, transiciones que conectan la baldosa con su ficha, y
respuestas pequeñas bajo el dedo.

La idea sale del logo, no de la categoría:

> En YK, **el beso de glitter del logo** se vuelve **el movimiento de la tienda**: un labial YK en 3D que deja
> el beso al bajar, el sello que cierra cada producto que entra a la bolsa y la marca que acompaña de una
> página a otra.

Prueba del competidor: Aruma, Cromantic o Dumashe no tienen un beso de glitter por logo; la frase no les sirve.

## 1. Punto de partida (medido el 16-dic en la URL pública)

| Medida | Hoy |
|---|---|
| Lighthouse móvil | rendimiento 99–100, accesibilidad 100, buenas prácticas 100 (SEO 69 solo por el `noindex` a propósito) |
| JS transferido por ruta | 168 KB (11 archivos) |
| Imágenes de la portada | 1,4 MB en 34 archivos |
| Pruebas | 55 unitarias, 139 de Playwright a 390/768/1440, axe WCAG 2.2 AA sin hallazgos serios |
| Inspector de diseño | 0 FAIL en 12 páginas |
| Movimiento actual | CSS: entradas con máscara al bajar, beso que sella, cifra que late, barra que se llena, tachado, marquesina |

Lo que falta frente a las tiendas de referencia (Rare Beauty, Fenty, Rhode y Glossier, ya en `research/referentes.md`):
ningún objeto en 3D, ningún momento de scroll que se recuerde, los títulos llegan como bloques, el paso de
la lista a la ficha es un corte seco y el cambio detal/mayor no se nota en los precios.

## 2. Límites que no se negocian

**Rendimiento** (se mide en cada fase, en local con `YK_INDEXAR=1` y al final en la URL pública):

| Medida | Mínimo pedido | Objetivo del plan |
|---|---|---|
| Lighthouse móvil, rendimiento | ≥ 80 | ≥ 90 |
| Lighthouse móvil, accesibilidad, buenas prácticas, SEO* | ≥ 90 | 100 |
| Lighthouse escritorio, rendimiento | ≥ 90 | ≥ 95 |
| LCP móvil / CLS / TBT | — | ≤ 2,5 s / ≤ 0,05 / ≤ 200 ms |
| JS en la primera carga | — | ≤ 185 KB (hoy 168): solo un cargador pequeño |
| JS diferido de movimiento (GSAP, ScrollTrigger, SplitText, Flip, Lenis) | — | ≤ 70 KB, después de hidratar y en reposo |
| JS de 3D (three + React Three Fiber) | — | ≤ 260 KB, solo en escritorio y tableta, solo cuando la escena se acerca |
| Modelo GLB | — | ≤ 400 KB con meshopt; texturas WebP de 512 px o menos |
| Secuencia de fotogramas | — | ≤ 2,5 MB en escritorio, carga progresiva a 1,5 pantallas; nada en móvil |

\* El SEO de la URL pública seguirá en 69 por el `noindex` hasta que la dueña apruebe; se mide con `YK_INDEXAR=1`.

Reglas que protegen esos números (Cénit, en este mismo portafolio, perdió puntos de LCP por una secuencia en el
primer pantallazo):

- Ninguna escena 3D ni secuencia es la pieza LCP. El primer pantallazo sigue siendo HTML: titular, frase,
  botón y fotos reales.
- Nada carga three.js en un celular (menos de 768 px), sin WebGL2, con «reducir movimiento» o con ahorro de datos:
  ahí se ve el póster renderizado de la misma escena.
- GSAP y Lenis se importan con `import()` después de hidratar; el titular de la portada llega con CSS, no con
  GSAP, para no depender del script.

**Accesibilidad y uso:**

- `prefers-reduced-motion: reduce` muestra la composición terminada: el mismo contenido, quieto, nada escondido.
- Sin JavaScript todo se ve (lo escondido solo existe bajo `html.js`).
- Sin secuestro del scroll: las escenas fijadas avanzan con la barra, terminan y dicen en qué paso van
  («2 de 4»). Lenis solo en escritorio con rueda; nunca en táctil.
- Sin cursor propio, sin preloader, sin texto que se descifra, sin rebotes.
- axe sin hallazgos serios; foco visible; las escenas tienen título y alternativa de texto.
- La restauración del scroll al volver atrás sigue exacta (lección de la fase 6: nada de `transform` en lo que
  espera; las escenas fijadas se prueban con «ir a la ficha y volver»).

## 3. Herramientas

- **GSAP 3.15** con ScrollTrigger, SplitText y Flip (gratuitos con todos sus plugins desde 2025), **Lenis 1.3**
  para el scroll con peso en escritorio.
- **`<ViewTransition>` de React 19.3**, que Next 16 activa en la navegación con `<Link>` sin configuración
  (`node_modules/next/dist/docs/app/guides/view-transitions.md`). La vuelta con el botón del navegador no anima:
  se acepta.
- **three.js + React Three Fiber 9** para la pieza en tiempo real, con `RoomEnvironment` (luz de estudio sin
  descargar un HDR) y modelo GLB comprimido con meshopt.
- **Blender 5.2 local** (Cycles en la RTX 4070) para modelar por código (`scripts/blender/*.py`), renderizar
  los pósters y la secuencia. **Codex imagegen** solo si hace falta una textura 2D. Nada de Higgsfield.

## 4. Movimiento por página

| Página | Qué se mueve | Alternativa sin movimiento |
|---|---|---|
| Global | Transición entre páginas: la cabecera queda quieta y el contenido cruza en 240 ms; la foto de la baldosa se transforma en la foto de la ficha (mismo `name` por referencia). Botones con etiqueta que rueda al pasar el puntero; enlaces con subrayado que se dibuja. | Corte normal entre páginas |
| Portada | Titular por líneas desde una máscara al cargar (≤ 1,2 s, solo CSS). Arco de productos con deriva lenta en escritorio. **Escena «El beso»** (3D, sección 5.1). **Escena «El pedido se llena»** en la franja mayorista (sección 6). Títulos de sección por líneas al bajar. El beso del pie crece con el scroll. | Composición terminada de cada escena |
| Categoría y subcategoría | Baldosas por filas (ya está). Al filtrar, las baldosas que quedan se reacomodan con Flip y las que entran aparecen. Al pasar el puntero, la segunda foto del producto si existe. | Cambio directo |
| Ficha | Morph desde la baldosa. Galería con cambio de foto en fundido y arrastre en táctil. Al agregar: la miniatura vuela a la bolsa, el beso sella el botón (ya está) y la cifra late (ya está). | Sello y cifra sin vuelo |
| Interruptor detal / mayor | Los precios visibles ruedan de una cifra a la otra (máscara + recorrido de 0,4 s); el resto cambia sin animar. | Cambio directo |
| Kits | **Escena «La cosmetiquera»** (3D en secuencia, sección 5.2) en la cabecera; las cifras del presupuesto ruedan una vez. | Póster abierto con los productos |
| Ofertas | Tachado del precio de antes (ya está); la foto de la promoción respira (ya está). | Tachado puesto |
| Mayoristas y servicio | Títulos por líneas; los pasos llegan en orden; preguntas frecuentes que abren con altura animada. | Abiertas o cerradas sin animar |
| Bolsa y pedido rápido | Filas que entran y salen con Flip; la barra del mínimo se llena (ya está); el total rueda. Pantallas de trabajo: movimiento corto (≤ 250 ms). | Cambio directo |

## 5. Piezas 3D

Son objetos de la marca YK, no productos del catálogo: nunca se presentan como algo que se vende ni con un
precio. El catálogo no trae colores de tono (solo letras de variante), así que no se inventan tonos.

### 5.1 «El labial YK» — escena firma de la portada

> **Cambio en R3:** el labial va como secuencia de Cycles en un `<canvas>` 2D, no en tiempo real. Con
> la misma luz y los mismos materiales, three.js no llegaba a verse como una foto (laca, oro cepillado,
> sombra de contacto): la comparación está en `research/3d/comparacion-labial.jpg`. El texto de abajo es
> el plan original; lo que cambia: no hay GLB en la página ni WebGL (el GLB queda en `scripts/blender`
> para usos futuros), la escena son 72 fotogramas WebP y los pósters son los mismos renders.


- **Modelo:** estuche lacado ciruela `#1C1014` con el beso del logo en relieve y bala frambuesa `#D81445`,
  modelado por código en Blender, exportado a GLB (meshopt, ≤ 400 KB).
- **Escena** (después del primer pantallazo, fijada unas 3 pantallas en escritorio): al bajar, el labial gira,
  se destapa, sube la bala y «besa» la pantalla; el beso de glitter del logo (el SVG real) se estampa con una
  máscara y se convierte en la marca. Tres frases pasan en el texto del cuerpo: «653 referencias», «al detal y
  por mayor», «tu pedido por WhatsApp», y un botón «Ver labios».
- **Carga:** el lienzo se crea solo cuando la sección está a 1,5 pantallas y se libera al salir de la página
  (Next guarda la página anterior oculta: se verifica que no queden contextos WebGL vivos).
- **Móvil, «reducir movimiento», sin WebGL o con ahorro de datos:** tres pósters renderizados en Cycles
  (destapado, bala arriba, beso) que cambian con cada frase, o solo el último si no hay movimiento.

### 5.2 «La cosmetiquera de los kits» — secuencia renderizada, cabecera de /kits

- Un neceser YK se abre al bajar (48 fotogramas WebP de Cycles en escritorio) y de él suben, en capas de HTML,
  los recortes reales de los productos del primer kit, cada uno con su referencia.
- **Móvil y «reducir movimiento»:** póster del neceser abierto con los recortes quietos.

## 6. Escenas de scroll (máximo dos, más el pie)

1. **«El beso»** (sección 5.1).
2. **«El pedido se llena»** (franja mayorista de la portada, fijada 3 pantallas en escritorio): los cuatro pasos
   del pedido por mayor pasan uno a uno mientras la barra se llena de $0 a $150.000 y las baldosas de cuatro
   productos reales caen en la bolsa; en el último paso aparece «Armar mi pedido». En el celular los pasos van
   apilados, cada uno con su tramo de barra.

Entre las dos queda una sección quieta (zonas y «lo que más se llevan»), para que cada una se note.

## 7. Fases de implementación

Cada fase cierra con build, `npm test`, Playwright a 390/768/1440 en verde, axe sin hallazgos serios, inspector
con 0 FAIL, Lighthouse móvil dentro de los límites de la sección 2, capturas a 390/768/1440 revisadas,
chequeo de privacidad, commit en español sin atribución y push (Vercel despliega solo).

| Fase | Qué entra | Listo cuando |
|---|---|---|
| R1 · Cimientos | `lib/movimiento` con carga diferida de GSAP y Lenis; tokens de movimiento; titular por líneas con CSS; títulos por líneas al bajar; Lenis en escritorio; pruebas de «sin JS», «reducir movimiento» y vuelta atrás | Primera carga ≤ 185 KB de JS; Lighthouse móvil ≥ 95 |
| R2 · Transiciones y microinteracciones | `<ViewTransition>` (morph baldosa → ficha y fundido entre páginas), vuelo a la bolsa, precios que ruedan al cambiar de modo, Flip en filtros y bolsa, etiquetas de botón, preguntas que abren | Pruebas e2e del morph, del vuelo y del cambio de modo; INP < 200 ms |
| R3 · Labial YK | Modelo y pósters en Blender, GLB, componente `Escena3D` con detector de capacidad, escena «El beso» en la portada | El lienzo no carga en móvil ni en Lighthouse móvil; escritorio ≥ 90; sin contextos WebGL huérfanos |
| R4 · Portada viva | Escena «El pedido se llena», deriva del arco, beso del pie con el scroll, cifras que ruedan en kits | Las dos escenas probadas a 0/50/100 % en escritorio, celular y movimiento reducido |
| R5 · Cosmetiquera | Secuencia de Cycles y capa de recortes en /kits | Secuencia ≤ 2,5 MB, nada en móvil; /kits ≥ 90 en móvil |
| R6 · Cierre | Análisis de paquetes, ajuste fino, inspector y axe en todas las páginas, Lighthouse local y en la URL pública, README y nota | Todos los límites de la sección 2 en la URL pública |

## 8. Riesgos

| Riesgo | Cómo se controla |
|---|---|
| three.js empuja el LCP o el TBT | Solo se importa cerca de la escena y nunca en móvil; Lighthouse móvil no lo llega a cargar |
| Equipos modestos (la mayoría de clientas compra desde el celular) | En el celular no hay WebGL: pósters y CSS |
| Lenis choca con las escenas fijadas o con la vuelta atrás | Lenis alimenta `ScrollTrigger.update`; se apaga en táctil; prueba de «ir a la ficha y volver» en cada fase |
| Next guarda la página anterior oculta (`<Activity>`) | Las escenas se matan y el lienzo se libera al ocultarse; prueba que cuenta contextos WebGL |
| Safari anima distinto las View Transitions | Sin soporte la navegación funciona igual; se revisa en WebKit de Playwright |
| Render lento en Windows | Subir la prioridad del proceso de Blender (lección de Cénit: EcoQoS) |

## 9. Lo que no se hace

Preloader, cursor propio, scroll secuestrado, texto que se descifra, rebote, 3D en el celular, tonos inventados,
reseñas o cifras de ventas inventadas, degradados o sombras en reposo. El `noindex` sigue hasta que la dueña
apruebe.

## 10. Decisiones para el orquestador (con recomendación)

1. **Dos piezas 3D** (labial en tiempo real + cosmetiquera en secuencia). Recomiendo las dos; si hay que
   recortar, la cosmetiquera (R5) es la que se puede quitar sin romper la idea.
2. **Lenis en escritorio.** Recomiendo sí, con lerp 0,12, apagado en táctil y con movimiento reducido.
3. **Móvil de la escena «El beso».** Recomiendo los tres pósters que cambian con cada frase, en lugar de un
   solo póster quieto.

## 11. Avance

| Fase | Estado | Medido |
|---|---|---|
| R1 · Cimientos | Hecha (16-dic) | JS de primera carga sin cambio (celular `/`: 129 KB br, antes 128); llegan en reposo SplitText 3 KB y Lenis 6 KB (este solo en escritorio). Lighthouse local móvil 99–100 y escritorio 100 en `/`, `/mayoristas`, `/labios` y ficha; CLS 0. Playwright 152 + 4 omitidas (las de escritorio en tableta y celular); inspector 0 FAIL en 7 páginas. |
| R2 · Transiciones y microinteracciones | Hecha (16-dic) | JS de primera carga 126–130 KB br por ruta (R1: 129 en `/`); las transiciones son de React y del navegador, 0 KB de librerías nuevas. Lighthouse local móvil 99–100 y escritorio 100 en las mismas cuatro páginas; CLS 0. Respuesta al clic (Event Timing, CPU 4× más lenta): cambio de modo 56–128 ms, filtro 56–96 ms, abrir ficha 16–64 ms, agregar 40–64 ms; todo < 200 ms. Playwright 165 + 6 omitidas, 13 de ellas nuevas en `e2e/transiciones.spec.ts`; inspector 0 FAIL en 7 páginas, y `/labios` y `/pedido` 0 FAIL como pantallas (`--app`). |
| R3 · Labial YK | Hecha (16-dic) | Secuencia de Cycles en lugar de tiempo real (ver «Cambio en R3» en 5.1). 72 fotogramas WebP 1600×900 = 0,46 MB (límite 2,5 MB) y tres pósters de 4–7 KB; en el celular y en Lighthouse móvil no se pide ni un fotograma. JS de primera carga en `/`: 131 KB br (R2: 129–130). Lighthouse local de `/`: móvil 100/100/100/100 (LCP 1,5 s, TBT 40 ms) y escritorio 100 ×4 (LCP 0,4 s); `/mayoristas`, `/labios` y ficha 99–100; CLS 0. Recorrer la escena con la CPU 4× más lenta: 0 tareas largas, cuadros p50 8 ms y p95 37 ms. Playwright 171 + 15 omitidas, 6 nuevas en `e2e/escena.spec.ts`; inspector 0 FAIL a 390/768/1440. |
| R4 · Portada viva | Hecha (16-dic) | «El pedido se llena» en HTML (0 KB de imágenes nuevas), deriva del arco y beso del pie solo con CSS (líneas de tiempo de scroll), totales de los kits que ruedan una vez. JS de primera carga en `/`: 132 KB br (R3: 131); `/kits` 126. Lighthouse local, mediana de 3 corridas: móvil 99–100 y escritorio 100 en `/`, `/mayoristas`, `/labios`, ficha y `/kits` (los cuatro puntajes 99–100); `/` móvil LCP 1,5 s y TBT 63 ms; CLS 0 en todas. Playwright 183 + 24 omitidas, 12 nuevas (`e2e/pedido.spec.ts` a 0/50/100 %, celular, «reducir movimiento», sin JS y teclado; `e2e/cifras.spec.ts`); `npm test` 56. Inspector de la portada 0 FAIL y 4 WARN (R3: 5). |
| R5 · Cosmetiquera | Hecha (16-dic) | Estuche YK de Cycles que se abre con el scroll en la cabecera de `/kits` y tres recortes del kit «Brillo y mirada» que suben de adentro. Secuencia 0,56 MB (límite 2,5); en celular, tableta, «reducir movimiento», sin JS y con ahorro de datos no se pide nada de ella (foto abierta de 7 KB). Lighthouse local de `/kits`, mediana de 3: móvil 100/100/100/100 (LCP 1,1 s, TBT 35 ms) y escritorio 100/100/100/100 (LCP 0,6 s), CLS 0. JS de primera carga en `/kits`: 129 KB br (R4: 126). Playwright 189 + 33 omitidas (6 nuevas en `e2e/cosmetiquera.spec.ts`); `npm test` 56. Inspector de `/kits` 0 FAIL y 2 WARN (R4: 4). |
| R6 · Cierre | Hecha (16-dic) | Ficha sin el FAIL `focal-point` (la foto ocupa 0,37 de la primera pantalla), subrayado que se separa al pasar el puntero (solo CSS) y medidas de texto en `em` para que los párrafos no cambien de líneas cuando llega la fuente. Lighthouse, mediana de 3 corridas, en local y en la URL pública (sección 12): móvil 98–100 y escritorio 100 en las cinco páginas, accesibilidad y buenas prácticas 100, CLS 0 en las 60 corridas finales. JS de primera carga 127–132 KB br por ruta (antes 125–129; límite 185); en reposo, 15–27 KB en celular y 20–32 KB en escritorio (límite 70). Playwright 189 + 33 omitidas, con axe en 13 rutas; `npm test` 56; inspector 0 FAIL en 13 páginas a 390/768/1440; hoja de capturas en `docs/rediseno/`. |

Notas de R1:

- Los títulos se parten en líneas solo mientras esperan y entran; al terminar vuelven a su texto, así
  React y los lectores de pantalla siguen viendo el título de siempre.
- Las líneas que esperan van también con opacidad 0: desplazadas bajo su máscara, el inspector las
  leía como texto tapado por el párrafo de abajo.
- Los titulares van por frases en cajas en línea; cada frase tiene que caber en una línea a 390 px
  (por eso «Maquillaje al por / mayor en Pasto», el mismo corte que daba `text-wrap: balance`).

Notas de R2:

- Next 16.5 no pasa a React los `transitionTypes` de `<Link>` (su navegación termina fuera del
  `startTransition`), así que el morph no puede depender de un tipo. Solo lleva nombre la baldosa que
  se tocó (`EnlaceBaldosa`); si todas lo llevaran, una subcategoría emparejaría con la categoría de
  la que viene cada baldosa repetida. Las fichas relacionadas de la ficha no hacen morph.
- El fundido entre páginas va en cada `page.tsx` (`<Pagina>`), no en el layout: React anima los
  límites que entran y salen, y el layout no sale nunca. Al saltar desde el pie, la página vieja no
  está a la vista y React cancela su salida; se ve el fundido de la raíz, que basta.
- Filtros: en lugar de GSAP Flip, `<ViewTransition>` por baldosa con el tipo «filtro» (0 KB). La
  casilla cambia en el acto y la rejilla sigue en una transición aparte; con las dos en la misma
  transición la casilla tardaba en marcarse.
- Precios que ruedan: solo los que están en pantalla (`PreciosEnVista`, un IntersectionObserver en
  reposo). Animar los 300 de una categoría duplicaba lo que tarda el clic en pintarse (272 ms).
- Bolsa: las filas que se quitan salen con una animación corta antes de quitarse; el total rueda.
  No hizo falta Flip.
- Preguntas frecuentes: en `/mayoristas` son una lista abierta (`<dl>`), no hay acordeón. La altura
  animada quedó para todo `<details>` (hoy, el detalle del pedido en la bolsa).
- Pendiente del cuadro de la sección 4: el subrayado que se dibuja en los enlaces, la segunda foto
  al pasar el puntero en las baldosas y el fundido entre fotos de la galería. Se miden en R6 contra
  su peso; la galería ya se arrastra en táctil.
- La ficha sigue con el FAIL `focal-point` del inspector (ninguna foto ocupa un tercio de la
  primera pantalla), igual que en la URL pública antes de R2. Ensanchar la galería no lo resuelve;
  queda para R6.

Notas de R3:

- Por qué Cycles: con el mismo modelo, la misma luz de estudio (HDRI de Poly Haven) y materiales PBR
  con laca, oro cepillado anisotrópico y sombra de contacto horneada, three.js seguía viéndose como un
  render de juego; la secuencia de Cycles se ve como una foto. Comparación lado a lado en
  `research/3d/comparacion-labial.jpg`. No hay WebGL en la página, así que tampoco contextos huérfanos.
- `scripts/blender/labial.py` modela el labial por código (estuche lacado ciruela, anillo y funda de oro
  rosa, bala frambuesa con bisel de 52°, el beso del logo en lámina sobre la tapa) y saca la foto de
  comparación, el GLB, la hoja de prueba, la secuencia y los pósters. 72 fotogramas a 160 muestras con
  OptiX: 15 min en la RTX 4070 (prioridad «AboveNormal», como en Cénit); los pósters, 26 s.
- Luz: el HDRI solo entra en reflejos y cámara; lo difuso es un ambiente parejo y solo la luz principal
  da sombra, así el suelo (atrapasombras) muestra solo la de contacto. `scripts/fotogramas.py` compone
  sobre el rosa de la sección, borra motas sueltas del alfa y apaga la sombra hacia los bordes para que
  ninguna foto dibuje su rectángulo.
- La escena corre en pantallas de 1024 px o más y apaisadas (5:4 o más), con movimiento y sin ahorro de
  datos. El lienzo ocupa la columna derecha: el texto nunca queda sobre la imagen. Los fotogramas se piden
  después del evento `load`, en reposo y con la sección a 1,5 pantallas; mientras llegan, el primero hace
  de fondo. Al salir de la portada, la limpieza del efecto suelta las imágenes.
- El beso final es el `yk-logo.svg` en HTML, puesto donde cae la cara en bisel en el último fotograma
  (medida en el render: 62 % y 45 % del cuadro), y se estampa antes de que el labial se desvanezca debajo.
- La pista mide 300svh (dos pantallas fijas). El inspector avisa `long-pin` (el título se ve en tres
  pantallas seguidas): se defiende porque en cada pantalla cambian el fotograma y la frase activa.
  Los otros cuatro avisos de la portada (tamaños de letra, sin video, el arco que se desliza, bordes
  izquierdos) ya estaban en la URL pública antes de R3.

Notas de R4:

- «El pedido se llena» es HTML, sin descargas: una bolsa YK dibujada (asa, boca, frente ciruela con el
  beso rosa recortado del logo) a la que caen los cuatro productos del surtido de cuidado facial
  (`SURTIDO_ESCENA` en `lib/kits.ts`), con sus fotos de estudio recortadas. Cuentas de la misma función
  de la bolsa: $34.000 + $36.000 + $36.600 + $45.000 = $151.600, que pasa el mínimo con el cuarto
  producto. Una prueba unitaria avisa si un cambio de precios rompe ese final.
- Cortes del recorrido: pasos en 0 / 16 / 64 / 82 %; los productos caen entre el 17 y el 63 %. La barra
  avanza cuando el producto entra en la bolsa (no mientras cae) y el total rueda al llegar, así barra y
  cifra dicen lo mismo. «Armar mi pedido» llega con el último paso; con el teclado se ve en cuanto recibe
  el foco.
- En el celular, la tableta en vertical, «reducir movimiento» y sin JS se ve la composición terminada.
  Cambio frente a la sección 6: el celular no reparte la barra por pasos; la bolsa llena con su cuenta
  dice lo mismo en menos alto.
- La franja quedó como escena + mosaico de baldosas distintas (foto, cifra del mínimo ancha, «sin
  registrarte» y la barra para probar lado a lado). Con la columna de tres cajas iguales el inspector
  avisaba `card-rows`.
- Deriva del arco: solo CSS, en escritorio y con movimiento. Se mueven las fotos con `translate` (la
  tira dejaría un hueco a la derecha) sobre una línea de tiempo con nombre de la tira. La sección de la
  portada pasó de `overflow: hidden` a `overflow: clip`: «hidden» la volvía contenedor de scroll y la
  línea de tiempo quedaba quieta.
- Beso del pie: crece de 0,8 a 1 mientras entra (`entry 0%` a `entry 100%`), desde su esquina de arriba.
  Termina en cuanto se ve entero, así en una página corta nunca queda pequeño; desde abajo dejaba una
  franja vacía antes del pie (`blank-gap`).
- Cifras que ruedan: los totales de los kits (portada y `/kits`) ruedan una vez al entrar. Las que ya se
  ven al cargar no se mueven.
- Los cuatro avisos de `/kits` (letra de 15 px, sin video, hueco en la primera pantalla, fila que se
  desliza en el celular) son los mismos en la URL pública antes de R4; quedan para R6.

Notas de R5:

- Pieza: un estuche rígido de maquillaje (cosmetiquera), no un neceser de tela: la tela blanda en Cycles
  pedía simulación y se veía de juguete. Laca ciruela con capa de barniz, filo y herrajes en oro rosa
  cepillado, terciopelo frambuesa con grano por dentro y el beso del logo en oro rosa al frente. Se
  modela y se anima por código (`scripts/blender/cosmetiquera.py`, que reutiliza la luz, el HDRI de
  estudio y los materiales de `labial.py`): 48 fotogramas de 1000 × 1100 a 160 muestras con OptiX,
  AgX, sombra de contacto sobre película transparente; 513 s en la RTX 4070 con el póster.
- Primera prueba: el espejo de la tapa reflejaba el estudio (focos y paredes grises) y la tapa cerrada
  mostraba las tiras del HDRI como bandas. Fuera el espejo (la tapa es terciopelo por dentro, fondo para
  los productos) y la laca con el barniz algo más mate.
- `scripts/fotogramas.py cosmetiquera E7D9F6` compone sobre el lila del campo: 0,56 MB los 48 (límite
  2,5 MB), `poster.webp` (el primer fotograma) y `abierta-480/800.webp` para la versión quieta. El
  fondo queda a 1 unidad del lila de la página, sin borde visible.
- La boca del último fotograma (`assets/render/cosmetiquera/boca.json`, copiada a `lib/cosmetiquera.ts`)
  da el recorte: los productos suben dentro de una capa del tamaño del fotograma pintado (`encaje()` del
  lienzo) recortada por debajo del borde de adelante, así salen del terciopelo y no pasan por delante.
- El CSS decide la escena antes de pintar: pantalla ancha y apaisada, con movimiento, con JS
  (`data-js`) y sin ahorro de datos (`data-ahorro`, del script del `<head>`). Todo lo demás ve la foto
  abierta con los productos arriba; el lienzo y su primer fotograma ni se piden (`display: none` + lazy).
- Recorrido de 2 pantallas: se abre entre el 0 y el 60 %; los tres recortes suben escalonados desde el
  50 % y la línea del kit («Brillo y mirada», hasta $10.000, P010 · L002 · P089) aparece con ellos.
- La capa de los recortes se ubica sobre el fotograma pintado cuando llega el primero; mientras tanto
  queda oculta (`visibility: hidden`). Visible, ese ajuste contaba como CLS 0,011 en escritorio.
- `/kits` quedó con el texto de los kits del catálogo y las cabeceras de tabla a 16 px (el inspector
  medía 15 px de cuerpo). Quedan `no-footage` (no hay un video honesto de la tienda; las dos secuencias
  hacen de imagen en movimiento) y `side-scroll` de la fila de categorías en el celular, para R6.

Notas de R6:

- Línea base justa: el commit anterior a R1 (`0fc36af`) compilado en un worktree aparte y medido en la
  misma máquina, con el mismo script (3 corridas por página y modo, se toma la mediana) que la versión
  final. La tabla de la sección 12 sale de ahí; la medición del 16-dic de la sección 1 era de una sola
  corrida y solo en móvil.
- Ficha: el FAIL `focal-point` venía de que el `<img>` de la galería no llegaba al tercio de la primera
  pantalla (0,27–0,29). La columna de la foto pasó de `min(52%, 68svh)` a `min(56%, 78svh)` y la foto real
  (nivel 2) lleva en la galería un marco de 3,5 % en lugar de 7 %: en una baldosa de 702 px son ~25 px,
  el mismo grosor que el marco de 7 % en las baldosas de la rejilla. Medido: 0,37 con foto de estudio y
  0,33 con foto del catálogo a 1440 × 900; 0,35 y 0,31 a 1280 × 800.
- Lo aplazado del cuadro de la sección 4:
  - Subrayado: sí, solo CSS (0 KB). Al pasar el puntero se separa y engrosa; una línea que se dibuje de
    izquierda a derecha pedía un degradado (fuera de la casa) o un pseudoelemento que rompe los enlaces
    de dos líneas.
  - Segunda foto al pasar el puntero: no. 232 de 653 productos la tienen, pero o se duplican los bytes
    de imagen de cada categoría (un `<img>` oculto igual se descarga) o cada baldosa necesita JS de
    cliente; además la baldosa pasaría a la ficha con una foto distinta de la que se transforma.
  - Fundido entre fotos de la galería: no. La galería es un carrusel con arrastre y imán nativos; el
    fundido pelearía con el gesto.
- Inspector en 13 páginas a 390/768/1440: 0 FAIL. Nueve como página y cuatro como pantalla de trabajo
  (`--app`: categoría con filtros, búsqueda, bolsa y pedido rápido), igual que en R2. Frente a R2 no
  aparece ningún aviso nuevo salvo `long-pin` en la portada (el título de «El beso» se queda mientras
  corre la escena, a propósito); se fueron el FAIL de la ficha, `ragged-edges` de la portada y
  `body-size` y `hero-void` de `/kits`. Quedan, defendidos: `no-footage` (no hay un video honesto de la
  tienda; las secuencias son la imagen en movimiento), `side-scroll` (la fila de categorías se desliza
  en el celular a propósito; partirla en dos sumaría una fila a la cabecera de todas las páginas),
  `size-count`, `card-rows` y `grey-body` de páginas de servicio que ya estaban antes del rediseño.
- Desplazamientos al llegar la fuente: una de seis corridas de escritorio de la portada dio CLS 0,05 en
  el arco. El párrafo de la cabecera medía `38ch`, y el `ch` se calcula con la fuente que esté pintada:
  362 px con la de respaldo y 414 px con Figtree, así que pasaba de 4 a 3 líneas al llegar Figtree y el
  arco subía 27 px. Con la medida en `26rem` son las mismas líneas con las dos fuentes; con la fuente
  retrasada 500 ms el arco ya no se mueve. La URL pública mostró lo mismo en `/mayoristas` (0,012 en una
  de tres corridas), así que las 38 medidas en `ch` del sitio pasaron a `em` con el mismo ancho (1ch de
  Figtree = 0,641em; verificado píxel a píxel en las 12 páginas). Lo que queda si la fuente llega tarde
  es de la fuente misma, no de la medida: el titular de `/mayoristas` a 1440 ocupa 3 líneas con la de
  respaldo y 2 con Fraunces, y en el celular algunos párrafos a lo ancho ganan una línea. Se descartó
  `display: "optional"` (lo que Next recomienda contra esos saltos): si la fuente no llega en 100 ms, en
  una navegación de una sola página la de respaldo se quedaría toda la visita, y la tipografía es parte
  de la propuesta.

## 12. Antes y después

Antes: `0fc36af`, el último commit previo a R1, compilado en un worktree aparte. Después: `3a74350`, el cierre de R6.
Las dos versiones se midieron en la misma máquina y con el mismo script: Lighthouse 13.8 por línea de comandos, 3 corridas
por página y modo, y la corrida del medio por rendimiento. LCP y TBT son la mediana y el CLS es el peor de las tres. En
local se compila con `YK_INDEXAR=1`, así que el SEO da 100; la URL pública mantiene el `noindex` a propósito y por eso
marca 69.

**Móvil** (rendimiento · accesibilidad · buenas prácticas · SEO; mediana de 3 corridas)

| Página | Antes (0fc36af, local) | Después (3a74350, local) | Después (3a74350, URL pública) |
|---|---|---|---|
| Portada `/` | 100 · 100 · 100 · 100<br>LCP 1,51 s · TBT 26 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 1,51 s · TBT 24 ms · CLS 0,000 | 99 · 100 · 100 · 69<br>LCP 1,96 s · TBT 90 ms · CLS 0,000 |
| `/mayoristas` | 100 · 100 · 100 · 100<br>LCP 0,76 s · TBT 30 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 0,91 s · TBT 28 ms · CLS 0,000 | 99 · 100 · 100 · 69<br>LCP 0,99 s · TBT 107 ms · CLS 0,000 |
| `/labios` | 100 · 100 · 100 · 100<br>LCP 1,81 s · TBT 34 ms · CLS 0,000 | 99 · 100 · 100 · 100<br>LCP 1,81 s · TBT 73 ms · CLS 0,000 | 99 · 100 · 100 · 69<br>LCP 1,66 s · TBT 100 ms · CLS 0,000 |
| Ficha `/producto/…-p034` | 99 · 100 · 100 · 100<br>LCP 1,96 s · TBT 38 ms · CLS 0,000 | 99 · 100 · 100 · 100<br>LCP 1,96 s · TBT 81 ms · CLS 0,000 | 99 · 100 · 100 · 69<br>LCP 1,75 s · TBT 95 ms · CLS 0,000 |
| `/kits` | 100 · 100 · 100 · 100<br>LCP 0,91 s · TBT 38 ms · CLS 0,000 | 99 · 100 · 100 · 100<br>LCP 1,13 s · TBT 103 ms · CLS 0,000 | 98 · 100 · 100 · 69<br>LCP 1,54 s · TBT 132 ms · CLS 0,000 |

**Escritorio** (rendimiento · accesibilidad · buenas prácticas · SEO; mediana de 3 corridas)

| Página | Antes (0fc36af, local) | Después (3a74350, local) | Después (3a74350, URL pública) |
|---|---|---|---|
| Portada `/` | 100 · 100 · 100 · 100<br>LCP 0,37 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 0,36 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 69<br>LCP 0,44 s · TBT 0 ms · CLS 0,000 |
| `/mayoristas` | 100 · 100 · 100 · 100<br>LCP 0,21 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 0,41 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 69<br>LCP 0,42 s · TBT 0 ms · CLS 0,000 |
| `/labios` | 100 · 100 · 100 · 100<br>LCP 0,41 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 0,41 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 69<br>LCP 0,44 s · TBT 0 ms · CLS 0,000 |
| Ficha `/producto/…-p034` | 100 · 100 · 100 · 100<br>LCP 0,45 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 0,45 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 69<br>LCP 0,46 s · TBT 0 ms · CLS 0,000 |
| `/kits` | 100 · 100 · 100 · 100<br>LCP 0,25 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 100<br>LCP 0,60 s · TBT 0 ms · CLS 0,000 | 100 · 100 · 100 · 69<br>LCP 0,53 s · TBT 0 ms · CLS 0,000 |

Lectura:

- Ninguna página bajó de 98 en móvil ni de 100 en escritorio, y accesibilidad y buenas prácticas siguen en 100.
- El TBT móvil viene de las mismas tareas largas que antes: estilos y maquetado de la primera pintura, e hidratación
  de React y Next. Ninguna sale de GSAP, de Lenis ni de las escenas. El valor salta mucho entre corridas: en la ficha
  dio 28, 38 y 105 ms antes, y 84, 81 y 26 ms después. La mediana queda en 24–103 ms en local y 90–132 ms en la URL
  pública, bajo el objetivo de 200 ms.
- En `/kits` el LCP dejó de ser el párrafo y pasó a ser la foto del estuche: 1,13 s en móvil y 0,60 s en escritorio,
  donde la pieza es el póster de la secuencia. Ese póster va con `loading="lazy"` para que ni el celular ni la tableta
  lo pidan, aunque en escritorio esté a la vista. En `/mayoristas`, en escritorio, el LCP pasó del titular a una foto
  del surtido (0,41 s). Ninguna escena ni secuencia es la pieza LCP en móvil, que era la regla de la sección 2.
- CLS 0 en las 30 corridas locales y un máximo de 0,00007 en las 30 públicas. Antes de cambiar las medidas a `em`
  había 0,05 en una de seis corridas de la portada y 0,012 en una de tres de `/mayoristas` (ver «Notas de R6»).

JS por ruta, en KB comprimidos con brotli. «Primera carga» es todo lo que llega hasta el evento `load` y es igual en
celular y escritorio. «En reposo» es lo que llega después: SplitText (3 KB), Lenis (6 KB, solo en escritorio) y el
código de las rutas que Next precarga por los enlaces a la vista (bolsa, kits, pedido). Esa precarga ya existía antes y
explica los 10–17 KB de la columna «antes».

| Ruta | Primera carga antes → después | En reposo, escritorio | En reposo, celular |
|---|---|---|---|
| Portada `/` | 128 → 132 KB | 11 → 20 KB | 11 → 15 KB |
| `/mayoristas` | 125 → 127 KB | 17 → 32 KB | 17 → 27 KB |
| `/labios` | 129 → 130 KB | 10 → 22 KB | 10 → 17 KB |
| Ficha `/producto/…-p034` | 127 → 129 KB | 12 → 24 KB | 12 → 18 KB |
| `/kits` | 125 → 129 KB | 14 → 24 KB | 12 → 18 KB |

Hoja de capturas del primer pantallazo de 12 páginas a 1440, 768 y 390 px: `docs/rediseno/hoja-1440.jpg`,
`docs/rediseno/hoja-768.jpg` y `docs/rediseno/hoja-390.jpg`.
