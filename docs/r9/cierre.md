# R9.6 · Cierre de R9 «Vitrina»

La sexta y última fase de R9 (PLAN-R9.md §7): análisis de paquetes, Lighthouse en local y en la URL
pública, hojas antes/después, README y notas. Además, cuatro pedidos del cierre: pulir la bolsa del
kit en la portada, cargar el desplegable del buscador al primer foco, revisar la prueba inestable de
`catalogo.spec.ts` y grabar los dos videos finales de la tienda.

El código está en `3064f7b`, en la rama `r9-vitrina`. La URL pública que se midió es su preview de
Vercel, protegido y con `noindex, nofollow`. Producción sigue en R8 (`main`, `93ac73a`).

## La bolsa del kit en la portada (`EscenaPedido.tsx`, `app/globals.css`)

- **Antes.** Detrás de los productos había una franja gris rectangular, la pared de atrás de la
  bolsa (`.pedido-adentro`). Los productos quedaban cortados en seco contra su borde y se veían
  pegados.
- **Ahora.**
  - No hay pared de atrás: los productos salen de la boca de la bolsa directamente sobre la tinta.
  - Cada uno asoma a una altura distinta: 4, 6, 8 y 12 % de la bolsa.
  - Una sombra de contacto (`.pedido-frente::before`) oscurece el tramo de cada producto que entra
    en la bolsa. La sombra va del 62 % de tinta en el borde a nada, en el 16 % de la altura.
  - Sobre el fondo en tinta la sombra no se nota. Sobre el producto, lo hunde en la bolsa.
  - Mientras la bolsa está vacía, al empezar la escena de escritorio, la misma sombra cae sobre el
    pie del asa: el asa entra en la bolsa.
- **Revisada a 390 y a 1440 px**, quieta y en movimiento. Las capturas están en `cierre/`:
  - `bolsa-antes-despues.jpg`: R9.5 frente a R9.6, a los dos anchos;
  - `bolsa-390.jpg`, `bolsa-1440.jpg` y sus versiones `-quieta`;
  - `portada-50-390.jpg` y `portada-50-1440.jpg`, la bolsa dentro de la portada.

## El buscador carga su desplegable al primer foco

- **Las sugerencias son un archivo aparte.** La búsqueda, los atajos del buscador vacío y la lista
  con foto, precio y referencia pasan a `components/SugerenciasBuscador.tsx`, que se pide con
  `import()`.
- **Cuándo se pide:**
  - al pasar el puntero por el buscador, para que en escritorio ya esté al hacer clic;
  - al primer foco;
  - al escribir.

  Es el mismo patrón del cajón.
- **Mientras llega**, el desplegable dice «Cargando el catálogo…», como cuando falta el índice. La
  lista vacía que nombra `aria-controls` existe desde el principio.
- **Flechas y Enter.** La lista le reporta al campo sus destinos y la referencia exacta, y con eso
  funcionan las flechas y Enter. Si Enter llega antes que el pedazo de JS, el buscador va a
  `/buscar?q=…`, que también resuelve una referencia exacta.
- **`lib/buscar.ts` llega por `import()` junto con el índice** (`lib/indice-cliente.ts`) y sale de
  la primera carga.

**Resultado:** el JS de primera carga baja entre 2,2 y 2,5 KB en todas las rutas. /labios pasa de
139,72 a 137,43 KB, con 2,57 KB de holgura bajo el límite de 140 KB.

## Análisis de paquetes (`next analyze`)

Snapshots de la ruta de categoría (`/[categoria]`) en R9.5 y en R9.6.

**Cómo se midió:**

- El analizador da el tamaño comprimido de cada parte por separado, así que la suma pasa del peso
  real del chunk. Las proporciones sí sirven.
- Se descuenta `polyfill-nomodule`: los navegadores actuales no lo bajan.

| Primera carga | R9.5 | R9.6 |
|---|---|---|
| Next y React (incluido el runtime de Turbopack) | 172,5 KB · 84 % | 172,4 KB · 85 % |
| Código propio | 33,1 KB · 16 % | 31,1 KB · 15 % |
| Otras librerías | 0,4 KB | 0,4 KB |
| Diferido (`import()`) | 18,9 KB | 24,9 KB |

- **Lo propio más pesado de la primera carga en R9.6:**
  - `Catalogo.tsx`: 4,72 KB;
  - `Buscador.tsx`: 1,62 KB (antes 2,51);
  - `TarjetaProducto.tsx`: 1,49 KB;
  - `BarraMovil.tsx`: 1,46 KB;
  - `Entradas.tsx`: 1,30 KB;
  - `lib/filtros.ts`: 1,23 KB;
  - `AgregarTarjeta.tsx`: 1,09 KB;
  - `MenuEscritorio.tsx`: 1,03 KB.
- **Pasaron a diferido** `lib/buscar.ts` y `SugerenciasBuscador.tsx`. Ya estaban diferidos Lenis,
  SplitText, el panel del cajón, el selector de tonos, «Complétalo con» y el vuelo a la bolsa.
- **Lo que queda es casi todo Next y React:** el 85 % de la primera carga.
- **La próxima palanca propia, si hiciera falta, es `Catalogo.tsx`**: los paneles de filtros
  podrían llegar al abrirse. Con la holgura actual no hace falta.

## Las precargas de categoría y la prueba inestable

### Las precargas

En R9.5, /labios hizo 22 precargas una vez, frente a las 20 de antes. Se midió alternando las builds
de R9.4 y R9.5 en la misma máquina, contando las peticiones `_rsc` de la página quieta
(`$S/r9/paquetes/precargas-ab.mjs`):

| | R9.4 | R9.5 |
|---|---|---|
| 1440 px, 5 vueltas | 20, 22, 22, 20, 22 | 20, 19, 20, 22, 22 |
| 390 px, 3 vueltas | 17, 20, 20 | 19, 20, 18 |

- **Las rutas precargadas son las mismas en las dos builds.** En escritorio son 16:
  - la portada, /mayoristas y /pedido;
  - las categorías: /sombras, /ojos, /labios, /rostro y /kits;
  - cuatro subcategorías de cuidado facial;
  - los productos C001 a C004.
- **Lo que varía de una vuelta a otra** son los pedidos de segmento `__PAGE__`, según el momento en
  que el enrutador de Next los agrupa.
- **No vienen de R9.5, así que no se tocaron.** La cuenta va de 19 a 22 en las dos builds.

### La prueba inestable (`catalogo.spec.ts:67`, «filtrar, abrir una ficha y volver»)

- **Qué pasaba.** Con tres workers fallaba a veces, porque la ficha tardaba 4,3 s en llegar.
- **La ficha es estática** (○ en la build). En reposo el servidor la entrega en milisegundos, así
  que la demora era la máquina cargada.
- **El cambio.** La prueba comprueba que vuelvan los filtros y la posición, no la velocidad. Ahora
  espera el título de la ficha con el tiempo de una navegación (10 s) y no con el de un cambio en
  pantalla.
- **Resultado.** En la corrida con tres workers de esta fase pasó en los tres anchos.

## Límites de la sección 5, en la URL pública

| Medida | Límite | R9.6 en la URL pública | |
|---|---|---|---|
| Lighthouse móvil, rendimiento | ≥ 95 en `/`, categoría, ficha, `/kits` y la bolsa | 99, 99, 99, 99 y 100 | cumple |
| Accesibilidad y buenas prácticas | 100 | 100 en las cinco | cumple |
| LCP / CLS / TBT | ≤ 2,0 s / ≤ 0,02 / ≤ 150 ms | 1,08–1,83 s / 0 / 35–105 ms (medianas) | cumple |
| JS de primera carga | ≤ 140 KB br por ruta | 127,73–137,56 KB | cumple |
| INP con la CPU 4× más lenta | Agregar ≤ 100 ms; abrir el cajón ≤ 120 ms | Agregar 48–72 ms; abrir el cajón 80–88 ms | cumple (en local) |
| Imágenes de la portada | ≤ 1,4 MB | 0,62 MB en 32 archivos a la carga; 1,53 MB recorriéndola entera en un Pixel 7 | justo (ver abajo) |
| Nada nuevo que instalar | — | `package.json` y el lock sin cambios en toda la rama | cumple |

### Lighthouse en la URL pública

- **Dónde.** El preview de `3064f7b` en Vercel.
- **Cómo:**
  - móvil, mediana de 3 vueltas;
  - con la cookie del enlace para compartir y `x-vercel-skip-toolbar`;
  - las cabeceras se borran de los reportes, así que el token no queda guardado.

| Página | Rendimiento | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|
| Portada | 99 (96, 99, 100) | 1,41 s | 1,74 s | 37 ms (29–40) | 0 |
| /labios | 99 | 1,18 s | 1,53 s | 73 ms (73–135) | 0 |
| Ficha (P034) | 99 | 1,34 s | 1,83 s | 105 ms (84–110) | 0 |
| /kits | 99 | 1,29 s | 1,68 s | 66 ms (54–160) | 0 |
| /pedido | 100 | 1,08 s | 1,08 s | 35 ms (33–73) | 0 |

- **SEO da 61 en el preview** y se explica por dos auditorías:
  - `is-crawlable`: es el `noindex`, a propósito;
  - `robots-txt`: Lighthouse pide `/robots.txt` sin la cookie y el preview protegido le responde con
    la página de acceso de Vercel.

  En producción el robots.txt es público: el README de R8 registra 69 por el `noindex` solo. En
  local, con `YK_INDEXAR=1`, SEO da 100.
- **El TBT más alto, 160 ms**, fue una sola vuelta de /kits; su mediana es 66.

### Lighthouse local, R9.5 → R9.6

- **Cómo:** build local con `YK_INDEXAR=1`. R9.5 corrió en un worktree en el puerto 3111 y R9.6 en
  el 3110, alternados en cada vuelta (`$S/r9/lh/ab.sh`). Mediana de 3 vueltas.

| Página | Rendimiento | LCP | TBT | CLS |
|---|---|---|---|---|
| Portada | 98 → 97 | 1,59 → 1,58 s | 156 → 179 ms | 0 |
| /labios | 99 → 99 | 1,21 → 1,21 s | 146 → 133 ms | 0 |
| Ficha | 99 → 100 | 1,66 → 1,66 s | 69 → 45 ms | 0 |
| /kits | 98 → 100 | 1,28 → 1,28 s | 145 → 77 ms | 0 |
| /pedido | 100 → 100 | 0,91 → 0,91 s | 30 → 30 ms | 0 |

- **Accesibilidad y buenas prácticas:** 100 en todas. SEO 100, salvo /pedido: 69 en las dos builds,
  porque la bolsa lleva su propio `noindex`.
- **El TBT local de la portada salta mucho:** R9.5 dio 91, 164 y 156 ms; R9.6, 183, 70 y 179 ms.
  Se repite igual en las dos builds:
  - una tarea de hidratación de 165 a 231 ms cerca del primer segundo;
  - dos tareas tardías, hacia los 4,8 s simulados, en el chunk de React y Next: el trabajo que llega
    en reposo.
- **No es un cambio de R9.6.** La portada solo cambió en el CSS de la bolsa. En la URL pública su
  TBT da 29 a 40 ms.

### JS de primera carga

- **Cómo se midió:** los `<script src>` del HTML, sin el polyfill `nomodule`, comprimidos con
  brotli (`$S/r9/medir-js-html.mjs`).
- **Por qué esta medida.** Contar lo que llega antes del evento `load` engaña en el preview. Con la
  red más lenta, el panel del cajón (6,6 KB) y el selector de tonos (1,1 KB) se piden en reposo con
  `import()` antes del `load`, y esa cuenta los suma a la primera carga.

| Ruta | Local | URL pública |
|---|---|---|
| Portada | 135,39 KB | 135,51 KB |
| /labios | 137,43 KB | 137,56 KB |
| Ficha (P034) | 135,96 KB | 136,09 KB |
| /kits | 133,04 KB | 133,17 KB |
| /pedido | 132,64 KB | 132,78 KB |
| /buscar | 134,26 KB | 134,40 KB |
| /mayoristas/pedido-rapido | 130,27 KB | 130,40 KB |
| /mayoristas | 127,60 KB | 127,73 KB |
| /ofertas | 130,24 KB | 130,38 KB |

Los 0,13 KB de diferencia salen de la build de Vercel, que publica los chunks en
`/_next/static/immutable/`. Son los mismos 10 o 9 archivos, sin código distinto.

### Imágenes de la portada

R9.6 no tocó fotos. R9.5 y R9.6 dan exactamente lo mismo con las mismas medidas.

| Medida | Bytes de imagen |
|---|---|
| Lighthouse en la URL pública (Moto G, a la carga, sin bajar) | 0,62 MB en 32 archivos; la página entera pesa 1,14 MB |
| Recorrida entera en un Pixel 7 (DPR 2,625, de 400 en 400 px) | 1,46 MiB = 1,53 MB en 48 archivos |
| Recorrida entera a 390 px con DPR 2 | 0,86 MiB = 0,90 MB en 48 archivos |
| Recorrida entera a 1440 px | 1,45 MiB = 1,52 MB en 128 archivos, con los 72 fotogramas de «El beso» |

- **Con la medida de R1 cumple holgado:** la página tal como llega pesa la mitad del límite.
- **Con la medida estricta pasa el límite**, igual que en R9.4 y R9.5. La medida estricta baja la
  página entera en un celular de densidad alta.
- **La causa.** Con DPR 2,625, cada baldosa de 170 px pide unos 446 px de ancho. Como solo hay
  variantes de 400 y 800, el navegador toma la de 800.
- **El arreglo** sería una variante de 600 px. No se hizo en el cierre: son 450 fotos más 197
  recortes, en dos formatos. Queda propuesto aparte.

### INP, con la CPU 4× más lenta (`e2e/rendimiento.spec.ts`)

| Corrida | Agregar desde la rejilla | Abrir el cajón | Agregar desde el cajón |
|---|---|---|---|
| Aislada, 1.ª | 88, 64, 40 → 64 ms | 104, 88, 80 → 88 ms | 48, 40, 24 → 40 ms |
| Aislada, 2.ª | 32, 56, 48 → 48 ms | 88, 112, 80 → 88 ms | 72, 40, 56 → 56 ms |
| Suite completa, tres workers | 200, 104, 80 → 104 ms | 168, 96, 64 → 96 ms | 32, 40, 32 → 32 ms |
| Suite completa, un worker | 120, 48, 72 → 72 ms | 80, 80, 64 → 80 ms | 40, 56, 40 → 40 ms |

En la corrida con tres workers, «Agregar» pasó por 4 ms el límite de 100: fue la última prueba de la
suite, con la máquina cargada. Aislada da 48 a 64 ms, y en la suite con un worker 72 ms, como en R9.5
(72/80/48).

## Inspector

- **Alcance:** 13 páginas a 390, 768 y 1440 px.
- **Resultado:** quedan solo los 6 FAIL aceptados desde R9.3:
  - tres `covered-text` a 390 px bajo la barra del pulgar: mayoristas «+45 %» y «También en…» en
    las dos fichas;
  - «al detal» a 11 px del borde a 1440 px, en la baldosa que la fila corta a propósito (portada y
    dos fichas).

## Pruebas

- **Unitarias:** 69/69.
- **Revisión estática:** tsc y eslint limpios. La build salió sin errores.
- **Privacidad:** 0.
- **Playwright con tres workers:** 292 pasan, 51 omitidas (las de un tamaño en los otros) y 1 falla,
  el INP de «Agregar» con la máquina cargada (ver arriba). Las dos pruebas de rendimiento pasan
  aisladas, dos veces.
- **Playwright con un worker, sobre la build final:** 293 pasan, 51 omitidas y 0 fallan (8,4 min).
- **axe:** sin fallos graves en las 14 páginas de siempre (dentro de la suite).

## Antes y después

- **`antes-despues-1440.jpg` y `antes-despues-390.jpg`:**
  - antes es la URL pública de hoy (R8, `main`); después es R9.6 sobre la build local;
  - muestran la primera pantalla de la portada, /labios, la ficha P034, el momento después de
    «Agregar a la bolsa» en esa ficha, /kits y la bolsa;
  - se tomaron con «reducir movimiento», para que las dos queden en su estado final;
  - la bolsa llevaba la misma carga en las dos: C001 × 6, C029 × 3 y P034 × 2.
- **`vitrina-antes-despues.jpg`** (R9.1): las baldosas de antes y de ahora.
- **`cierre/bolsa-antes-despues.jpg`:** la bolsa de la portada en R9.5 y R9.6.

## Videos

| Archivo | Tamaño | Duración | Peso |
|---|---|---|---|
| `vitrina-final-1440.mp4` | 1440 × 900 | 71 s | 6,1 MB |
| `vitrina-final-390.mp4` | 780 × 1688 (390 px a escala 2) | 67 s | 11,5 MB |

- **Cómo se grabaron.** Sobre la build local (`next start`), no sobre producción. Se usó el
  screencast de Chrome cuadro a cuadro y ffmpeg, en H.264 a 30 fps con `faststart`. Los scripts
  están en `$S/r9/video/`: `grabar.mjs` y `armar.mjs`.
- **Recorrido a 1440:**
  - la portada y un cambio del Tocador;
  - el menú desplegable de Labios y el de Rostro;
  - «Todo empieza con un beso» al bajar;
  - /labios con el puntero sobre las baldosas y «Ver foto real» ida y vuelta;
  - la ficha del Brillo Kitty Pop con la lupa y el visor, pasando a la segunda foto;
  - «Agregar a la bolsa», el cajón y un producto de «Complétalo con»;
  - /pedido hasta el botón de WhatsApp, sin pulsarlo.
- **Recorrido a 390:**
  - la portada con un cambio del Tocador y la bolsa del pedido ya corregida;
  - la hoja «Categorías» de la barra del pulgar;
  - /labios y la rejilla;
  - en la ficha, «Ver foto real», el visor con doble toque y la foto siguiente;
  - agregar, el cajón como hoja corta y un producto de «Complétalo con»;
  - en la bolsa, «Una más» dos veces y el resumen hasta «Enviar el pedido por WhatsApp».
- **Lo que solo existe en la grabación:**
  - un puntero dibujado a 1440 y un círculo en cada toque a 390, para que se vea dónde se actúa (el
    sitio no tiene cursor propio);
  - a 1440, sin la barra de desplazamiento ni su hueco (`scrollbar-gutter`), para usar el ancho
    entero.
- **Nada privado en pantalla.** Los medios de pago salen genéricos («transferencia Bancolombia,
  Nequi o contra entrega»). Solo se ven el teléfono y el barrio del local, que la propuesta puede
  usar. No aparecen cuentas, cédula ni el nombre de la titular. La bolsa empieza vacía.

## Capturas de cierre (`cierre/`)

- **La portada:** `portada-{0,50,100}-{390,1440}.jpg`, a 0, 50 y 100 % del recorrido, más sus
  versiones `-quieto`, con movimiento reducido.
- **La bolsa:** `bolsa-390.jpg` y `bolsa-1440.jpg`, sus versiones `-quieta` y
  `bolsa-antes-despues.jpg`.

## Queda propuesto (no se hizo en R9)

- **Una variante de 600 px para las fotos de producto.** Bajaría la portada recorrida en un celular
  de densidad alta bajo 1,4 MB.
- **Si el TBT local de la portada molesta, repartir el trabajo que llega en reposo** en tareas más
  cortas. En la URL pública ya da 29 a 40 ms.
