# YK Cosmetics · Plan R9 «Vitrina»: recambio de diseño de la interfaz

Fecha: 18-dic-2026. Lo pidió Steven al cerrar R8: una interfaz «más bonita, llamativa, rápida, que venda y
que parezca premium en sus animaciones y detalles». Es **solo el plan**: no se toca el sitio hasta que lo
apruebe.

No cambian el catálogo, los precios, el pedido por WhatsApp, el `noindex` ni las reglas de privacidad. Cambian:

- cómo se ven los productos,
- la jerarquía de cada pantalla,
- lo que pasa al agregar a la bolsa,
- el acabado del movimiento.

## 0. Resumen

R1–R6 le dieron movimiento a la tienda y R8 le dio fotos de estudio a 450 de sus 653 referencias. Pero cada
foto sigue pegada sobre un rosa distinto, a un tamaño distinto y sin suelo. Por eso la tienda se ve como un
catálogo recortado y no como una sesión de fotos. R9 junta las piezas en una vitrina.

> En YK, **el brillo del glitter del logo** se vuelve **la luz de la vitrina**. Cada producto se ve como en
> la misma foto de estudio. La luz lo recorre cuando lo miras. Y al agregarlo, la bolsa te dice cuánto te
> falta para el precio por mayor.

Prueba del competidor: Aruma o Cromantic no tienen un beso de glitter por logo ni un precio por mayor desde
$150.000 en la misma tienda; la frase no les sirve.

Maqueta estática (`research/r9/maqueta/`, HTML aparte con fotos reales del catálogo; no es el sitio).
Sus capturas, en `docs/r9/`:

| Hoja | Qué muestra |
|---|---|
| `portada-1440.jpg` | Portada de hoy y propuesta, escritorio |
| `portada-390.jpg` | Lo mismo en el celular, y la rejilla al bajar |
| `baldosas-1440.jpg` | Baldosas de hoy y propuesta, con una baldosa bajo el puntero |
| `cajon-1440.jpg` | El cajón que se abre al agregar a la bolsa |

La maqueta omite en el celular el interruptor «Precios: Para mí / Para vender» del primer pantallazo. En R9
**se queda** donde lo puso R8-C.

## 1. Punto de partida

Medido en la URL pública (R6, 16-dic, y capturas del 18-dic en `docs/r9/`):

| Medida | Hoy |
|---|---|
| Lighthouse móvil | 98–100 en rendimiento; 100 en accesibilidad y en buenas prácticas; CLS 0 |
| JS de primera carga | 127–132 KB br por ruta |
| Pruebas | 59 unitarias; Playwright 215 + 37 omitidas a 390/768/1440; axe sin hallazgos serios |
| Fotos | 450 de estudio con fondo transparente; 197 recortes de la foto real; 6 fotos reales a sangre |

Lo que frena lo premium y la venta, visto en las capturas:

1. **Fotos sin escena común.** Cada baldosa cambia de rosa según la referencia, el producto no tiene sombra
   y la escala salta: el brillo L001 llena su baldosa y el labial L010 queda chico. Se ve pegado.
2. **Portada sin foco.** «Ver el catálogo» queda arriba a la derecha, lejos del titular. El arco de productos
   es pequeño frente al campo rosa.
3. **Cabecera de dos pisos** (136 px en escritorio): buscador ancho, interruptor de dos botones, teléfono y
   fila de categorías. Compite con el contenido.
4. **Titular grueso en todo.** Fraunces en negrita a cualquier tamaño se lee amable y de libro, no de belleza.
   La única diferencia entre jerarquías es el peso.
5. **Baldosa plana.** El precio al detal y el de mayor pesan casi igual; al pasar el puntero solo aparece el
   «+». No hay foto real para comparar ni ahorro visible.
6. **El momento de agregar se desperdicia.** El producto vuela a la bolsa y la cifra late. Pero nadie le dice
   a la clienta cuánto le falta para el precio por mayor, ni qué podría sumar.
7. **Todo en el mismo rosa.** Las secciones de la portada repiten campos pastel de la misma intensidad;
   ninguna domina. En «Elige por presupuesto», los productos del kit quedan diminutos dentro de baldosas
   grandes y casi vacías.

## 2. Dirección: «Vitrina de estudio»

Evoluciona la dirección de R1 («catálogo de especímenes»): cada producto sigue siendo un espécimen solo, con
su nombre claro. Ahora todos están fotografiados en el mismo estudio: mismo fondo, misma luz, misma sombra
de contacto y la misma caja de escala.

**Proporciones del color:**

- 70 % porcelana: el fondo y la escena de las baldosas.
- 20 % tinta: la barra de anuncios, las barras de acción y una franja fuerte por página.
- 10 % beso: acciones y ofertas.
- Una pizca de oro rosa, solo para «por mayor».

El rosa pastel queda como campo editorial, uno por página (por ejemplo, la escena del labial). Deja de ser el
fondo de cada producto.

### 2.1 Fotografía: la pieza que más cambia

Un script nuevo, `scripts/vitrina.py` (prototipo probado: `research/r9/hornear.py`, con el que se hizo la maqueta), toma
cada recorte con fondo transparente y hace lo siguiente:

1. **Normaliza.** Recorta al contorno del producto y lo hace caber en una caja de 64 % de ancho por 66 % de
   alto de la baldosa 4:5, apoyado al 84 % del alto. Así, todos los productos «se paran» en el mismo suelo.
2. **Hornea la sombra de contacto.** Usa la franja de abajo del producto, aplastada, en dos capas: penumbra
   suave y contacto firme, en tinta al 30–42 %. Va dentro del WebP, así que en la página no cuesta nada y
   no es una sombra de CSS.
3. **Exporta** 400 y 800 px en WebP y, si ahorra 25 % o más, también en AVIF con respaldo WebP. Peso
   medido en la prueba: 32–92 KB a 800 px.

A qué fotos se aplica:

- **Las 450 de estudio y los 197 recortes de la foto real.** Todas van sobre un único tono de escena
  (`--color-escena`, #f5ecea).
- **Las 6 fotos reales a sangre** se quedan como están.
- **La segunda foto de cada baldosa pasa a ser la foto real del catálogo**, con el rótulo «Ver foto real».
  Si la principal es la de estudio, la clienta puede comparar en un gesto, y eso da confianza. La carga
  diferida de hoy (`SegundaFoto`) se conserva.

### 2.2 Color

Tokens nuevos. Los demás de `globals.css` se conservan.

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--color-escena` | #f5ecea (hoy `fondo-hondo`) | Fondo único de baldosas, ficha y cajón | — |
| `--color-oro` | #95593f | Precio y ahorro por mayor | 5,4:1 sobre porcelana, 4,8:1 sobre escena |

- Se retira la rotación `BALDOSAS` (rosa claro / rosa / hueso por referencia) en los productos.
- El beso (#d81445) se queda en botones y ofertas. Sobre la escena no se usa en texto pequeño: da 4,4:1.

### 2.3 Tipografía

**Titulares.** El mismo Fraunces (ya carga con los ejes `opsz` y `SOFT`, sin archivos nuevos), pero:

- peso 380 en lugar de negrita;
- `opsz` 144: trazo fino y alto contraste, como de revista de belleza;
- `SOFT` 0 y tracking −0,018em.

**Texto, precios y botones.** Figtree, con cifras tabulares y el precio en 650.

**Escala de cinco tamaños:**

- Escritorio: 80 / 56 / 24 / 20 / 16 px.
- Celular: 36 / 32 / 20 / 17 / 15 px.

**Titulares en dos líneas o menos a todo ancho**, como hoy.

### 2.4 Forma

- Esquinas rectas.
- Botones planos de 56–58 px.
- Sin líneas finas, sin degradados en reposo y sin sombras en reposo.
- Solo flotan, con sombra, el cajón, los menús y el visor.
- El brillo (sección 4) es luz en movimiento: en reposo no deja rastro.

## 3. Lo que vende, sin inventar nada

| Palanca | Qué es | Dónde |
|---|---|---|
| **Cajón al agregar** | Muestra el producto agregado, el total, la barra hacia los $150.000 con lo que falta, «Pedir por WhatsApp», «Ver la bolsa» y «Complétalo con»: tres sugerencias que se agregan en un toque | Escritorio: panel lateral. Celular: hoja corta abajo |
| **Ahorro por mayor a la vista** | «Por mayor $2.300 (−34 %)», calculado con los dos precios del catálogo. En modo «Para vender» se invierte el orden | Baldosa, ficha, cajón |
| **Agregar sin entrar a la ficha** | Barra «Agregar a la bolsa» que sube al pasar el puntero; en el celular, el «+» de siempre | Rejillas |
| **Foto real** | «Ver foto real» en baldosa y ficha | Rejillas y ficha |
| **Menú de categorías desplegable** | Subcategorías con su conteo, dos productos elegidos y «Ver las N» | Cabecera de escritorio |
| **Buscador con foto** | El buscador que ya sugiere al escribir suma la foto de vitrina y el precio. Vacío, muestra atajos a categorías y marcas reales | Cabecera, barra del celular |
| **Barra de anuncios** | Datos reales que rotan: por mayor desde $150.000; domicilio en Pasto desde $6.000; pedido por WhatsApp; recoger en Barrio Obrero | Arriba, en todas las páginas |
| **Vistos hace poco** | Los últimos 8 productos abiertos (`localStorage`, como la bolsa) | Ficha, bolsa vacía |
| **Kits como foto de grupo** | Los productos de cada kit por presupuesto compuestos sobre un mismo suelo, en lugar de piezas diminutas en baldosas vacías | Portada, `/kits` |

«Complétalo con» y las sugerencias usan reglas sobre el catálogo real:

- misma subcategoría o misma marca;
- que no esté ya en la bolsa;
- en modo mayor, de precio cercano.

Nunca se dice «lo más vendido»: no hay datos de ventas. Por eso la maqueta dice «Elegidos en labios».

## 4. Movimiento: acabado premium

**Tokens:**

| Uso | Duración |
|---|---|
| Toque | 120 ms |
| Puntero y menús | 240 ms |
| Cajón y cambios | 400 ms |
| Cámara y entradas | 640 ms |

**Curvas:** `--ease-expo` para entrar y `--ease-cruce` para salir; ya existen.

**Reglas:**

- Solo `transform` y `opacity`.
- La respuesta empieza antes de 100 ms.
- Entradas escalonadas cada 60 ms.
- Sin rebotes.
- Con «reducir movimiento» se ve la composición terminada.

| Momento | Qué pasa | Sin movimiento |
|---|---|---|
| **Brillo (la firma)** | Una franja de luz cruza la silueta del producto: una máscara con la misma imagen, ya en caché, y `background-position` en 900 ms. Pasa una vez al entrar el puntero en la baldosa, al cambiar la composición de la portada y en la miniatura del cajón al agregar | Nada |
| Zoom de cámara | La foto crece a 1,055 desde el punto donde toca el suelo (600 ms): el producto no flota, la cámara se acerca | Quieta |
| Barra «Agregar» | Sube desde el pie de la escena (240 ms); «Ver foto real» baja desde arriba | Visibles con el foco |
| Cajón | Entra desde la derecha (400 ms) sobre un velo de 240 ms. La barra del mínimo se llena desde el valor anterior y el total rueda (ya existen) | Aparece abierto |
| Menú de categorías | Fundido y 8 px de recorrido (200 ms); las columnas escalonadas cada 30 ms | Aparece |
| Barra de anuncios | Cada 6 s, el dato sube y entra el siguiente (400 ms). Se pausa con el puntero o el foco y tiene flechas | No rota; flechas manuales |
| Portada «Tocador» | Cuatro composiciones: cuidado facial, labios, ojos y niñas. Cambian cada 7 s con fundido de 800 ms; los productos de la nueva suben 12 px, escalonados, y el brillo cruza la principal. Pausa con el puntero, el foco o la pestaña oculta | La primera composición, quieta |
| Cabecera | Se encoge de 76 a 60 px al bajar, con una línea de tiempo de scroll de CSS (0 KB de JS) | Fija |
| Botones | Al presionar, escala a 0,97 (120 ms); al pasar el puntero, el beso se oscurece al beso hondo (240 ms) | Cambio directo |
| Ficha | Escritorio: lupa 2× que sigue el puntero. Celular: doble toque o pellizco abren el visor a pantalla completa | Visor sin animar |

Se conserva de R1–R6:

- el morph de baldosa a ficha y el fundido entre páginas;
- titulares por líneas y baldosas por filas;
- precios que ruedan al cambiar de modo;
- el vuelo a la bolsa (ahora termina en el cajón);
- el labial de Cycles, la cosmetiquera y Lenis en escritorio.

## 5. Rápida: límites que no se negocian

| Medida | Hoy | Límite R9 |
|---|---|---|
| Lighthouse móvil, rendimiento | 98–100 | ≥ 95 en `/`, categoría, ficha, `/kits` y `/bolsa` |
| Accesibilidad y buenas prácticas | 100 | 100 |
| LCP móvil / CLS / TBT | 1,5 s / 0 / 40–63 ms | ≤ 2,0 s / ≤ 0,02 / ≤ 150 ms |
| JS de primera carga | 127–132 KB br | ≤ 140 KB br por ruta |
| Respuesta al clic (INP, CPU 4× más lenta) | < 200 ms | Agregar ≤ 100 ms; abrir el cajón ≤ 120 ms |
| Imágenes de la portada | 1,4 MB (medido en R1) | ≤ 1,4 MB |

Cómo se protegen:

- **Diferidos.** El cajón y el visor se piden en reposo después de hidratar, así el primer «Agregar» ya
  los encuentra.
- **Menú sin JS para abrir.** El menú desplegable es HTML y CSS; el JS solo maneja el teclado.
- **Lupa** solo en la ficha y en escritorio.
- **Nada nuevo que instalar.** Se usan `<dialog>` y la API `popover` del navegador; GSAP y Lenis siguen
  diferidos como hoy.
- **Escena constante.** Como el fondo de la escena es siempre el mismo, no hace falta un marcador de color
  por producto: la foto entra con un fundido al decodificarse y nada se mueve (CLS 0).
- **Fotos del primer pantallazo** con `fetchPriority="high"`. AVIF solo si la medición confirma el ahorro.
- **`content-visibility: auto`** en filas lejanas, con `contain-intrinsic-size` y la prueba de «ir a la
  ficha y volver» para no romper la restauración del scroll (lección de la fase 6).
- Antes de escribir código se lee la guía de Next 16 en `node_modules/next/dist/docs/` para el prefetch, las
  imágenes y las View Transitions, como pide `AGENTS.md`.

## 6. Página por página

| Página | Qué cambia |
|---|---|
| Global | Barra de anuncios; cabecera de una fila (logo · categorías · buscar · modo · bolsa) con menú desplegable; el teléfono pasa al anuncio, al pie y a la barra del celular; tokens nuevos |
| Portada | Titular fino con el botón debajo; a la derecha (abajo en el celular), el «Tocador»: cinco recortes de estudio sobre un mismo suelo, con rótulo de espécimen (nombre, precio y referencia). Debajo, «653 referencias · $150.000 · Barrio Obrero». Siguen la escena del labial, las zonas con baldosa de vitrina, los kits como foto de grupo, la franja mayorista en tinta, las ofertas en rejilla, las marcas y la visita |
| Categoría y subcategoría | Rejilla de vitrina; la cabecera de la página con el título y el conteo en una sola franja; filtros iguales, con la misma piel |
| Ficha | Galería grande en la escena; estudio / foto real; lupa y visor; caja de compra fija al bajar en escritorio; ahorro por mayor; «Complétalo con»; «Vistos hace poco» |
| Bolsa y pedido rápido | Filas con miniatura de vitrina; barra al mínimo arriba; bolsa vacía con «Vistos hace poco» y atajos |
| Kits | Cada kit como foto de grupo; la cosmetiquera se queda |
| Ofertas | Rejilla de vitrina con la etiqueta «−N %» en beso y el tachado de siempre |
| Mayoristas y servicio | Tipografía y tokens nuevos; sin cambios de contenido |

## 7. Fases

Cada fase cierra con lo mismo que R1–R8:

- build;
- `npm test`;
- Playwright a 390/768/1440 en el puerto 3110;
- axe sin hallazgos serios;
- inspector con 0 FAIL;
- Lighthouse dentro de la sección 5;
- capturas revisadas;
- chequeo de privacidad en 0;
- commit en español sin atribución, push y `noindex` verificado.

| Fase | Qué entra | Listo cuando |
|---|---|---|
| R9.1 · Vitrina de fotos | `scripts/vitrina.py`, 647 baldosas rehorneadas, escena única, la foto real como segunda foto, AVIF si conviene | Hoja de contacto de las 647; peso por categoría ≤ hoy; Lighthouse igual o mejor |
| R9.2 · Sistema y cabecera | Tokens de color, tipo y movimiento; titulares finos; botones; barra de anuncios; cabecera de una fila que se encoge; menú desplegable | Teclado completo en el menú (flechas, Esc, foco que vuelve); inspector 0 FAIL en 13 páginas |
| R9.3 · Baldosa y ficha | Zoom de cámara, brillo, «Agregar» rápido, foto real, ahorro por mayor; lupa, visor, caja fija, «Complétalo con», «Vistos hace poco» | Pruebas e2e de agregar desde la rejilla, foto real, lupa y visor; INP dentro del límite |
| R9.4 · Cajón y bolsa | Cajón / hoja inferior con foco atrapado y anuncio para lectores de pantalla; sugerencias; bolsa vacía | Agregar → cajón → WhatsApp con el mensaje correcto, en los 3 anchos; sin JS, la bolsa funciona como hoy |
| R9.5 · Portada y kits | Tocador con 4 composiciones; kits como foto de grupo; secciones de la portada rehechas; buscador con foto | Portada a 0/50/100 % de su recorrido en escritorio, celular y movimiento reducido |
| R9.6 · Cierre | Análisis de paquetes, Lighthouse local y en la URL pública, hojas antes/después en `docs/r9/`, README, notas | Todos los límites de la sección 5 en la URL pública |

## 8. Riesgos

| Riesgo | Cómo se controla |
|---|---|
| La escena única vuelve monótona la rejilla | El color vive en el producto y en una franja editorial por página; si la hoja de R9.1 se ve plana, se prueba un segundo tono por categoría |
| Algún recorte sale mal normalizado (piezas muy anchas o con soporte) | La hoja de contacto de las 647 se revisa en R9.1; las excepciones van en una lista con su caja propia |
| El cajón interrumpe a quien agrega varios seguidos | Se cierra con Esc, con el velo o con «Seguir comprando»; los siguientes «Agregar» de la misma visita actualizan el cajón abierto en lugar de reabrirlo |
| La lupa o el visor pesan en el celular | El visor se pide en reposo y la lupa nunca llega al celular |
| Cabecera que se encoge + Lenis + escenas fijas | Línea de tiempo de CSS, sin JS; prueba de «ir a la ficha y volver» en cada fase |
| Rotación de la portada que distrae | Pausa con puntero, foco y pestaña oculta; sin rotación con «reducir movimiento» |

## 9. Lo que no se hace

- Reseñas, estrellas o cifras de ventas inventadas.
- «Quedan 3», relojes de cuenta regresiva o ventanas de descuento.
- Preloader, cursor propio, scroll secuestrado, rebotes o texto que se descifra.
- 3D en el celular.
- Tonos de color inventados (el catálogo solo trae letras de variante).
- Fotos de terceros publicadas.
- Higgsfield.

El `noindex` sigue hasta que la dueña apruebe, y los datos privados del PDF siguen fuera del sitio y del repo.

## 10. Decisiones para Steven (con recomendación)

1. **Escena única de porcelana para todas las baldosas.** Recomiendo sí. La otra opción es mantener los tres
   pasteles por referencia de hoy.
2. **Titulares finos de alto contraste** (como en la maqueta). Recomiendo sí. La otra opción es el Fraunces en
   negrita de hoy, con lo demás de R9 igual.
3. **Cajón al agregar.** Recomiendo cajón en escritorio y hoja corta en el celular. La otra opción es solo el
   vuelo y la cifra de hoy.
4. **«Ver foto real» en baldosa y ficha.** Recomiendo sí.
5. **Portada «Tocador» con 4 composiciones que rotan, con pausa.** Recomiendo sí. La otra opción es una sola
   composición fija.
6. **Orden y ritmo.** Recomiendo R9.1 → R9.6 en orden, con un commit por fase, sin pedir permiso entre fases
   una vez aprobado el plan, y con las paradas de siempre si algo falla.
