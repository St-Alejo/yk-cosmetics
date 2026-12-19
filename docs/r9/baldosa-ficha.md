# R9.3 · Baldosa y ficha

La tercera fase de R9 «Vitrina» (PLAN-R9.md §7). Toca la baldosa del catálogo, la ficha del
producto y lo que hace falta para que agregar responda rápido.

## Baldosa (`components/TarjetaProducto.tsx`, `components/Vitrina.tsx`, `lib/brillo.ts`)

- **Cámara.** Con ratón, la foto se acerca a 1,055 desde el piso de la escena (origen 50 % 84 %)
  en 600 ms. Va en una capa `[data-camara]` dentro de la foto, así el marco no se mueve.
- **Brillo.** Una franja de luz cruza la silueta del producto una vez, en 900 ms, al entrar el
  puntero desde fuera de la baldosa. La silueta es la misma foto que ya se ve, usada de máscara
  (`mask-image`): no pide nada nuevo. Solo en fotos recortadas (nivel 1), y nunca con «reducir
  movimiento». Fuera del cruce la capa está en `display: none`, así la fusión y la máscara no se
  calculan en cada baldosa de la página.
- **Agregar.** Con ratón, el «+» es una barra «Agregar a la bolsa» que sube desde el borde de la
  foto al pasar el puntero o al llegar con el teclado. Si el producto tiene tonos, dice «Elegir
  tono». En pantallas táctiles sigue el «+» a la vista. Ya en la bolsa, queda el «− n +».
- **Ver foto real.** Una pastilla baja desde fuera del borde de arriba. Mientras el puntero o el
  foco del teclado están en ella, muestra la foto real del catálogo en lugar de la de estudio. Si
  no hay foto de estudio dice «Ver otra foto». Pasar por la foto pide la segunda foto pero no la
  cambia.
- **Por mayor.** Bajo el precio, en oro: «Por mayor $X (−N %)». En «Para vender» se invierte:
  «Ganas $X c/u».
- Un solo oyente global (`Vitrina.tsx`, montado en el layout) maneja la segunda foto, el brillo y
  la pastilla de todas las baldosas del sitio. Reemplaza a `SegundaFoto.tsx`, que solo estaba
  en las rejillas: las filas de productos nunca cargaban la segunda foto.

## Ficha (`app/producto/[slug]/page.tsx`)

- **Precio primero.** El precio va antes de la referencia, porque es lo que se busca. Con eso
  sube de forma natural en el celular, como pidió la revisión de R9.2.
- **Tres zonas.** Galería, compra y detalle. En el celular van en una columna. Desde 768 px, la
  galería va a la izquierda con la compra y el detalle a la derecha. Desde 1024 px el detalle baja
  bajo la galería y la caja de compra (precio, referencia, promoción y «Agregar») queda fija al
  bajar. En escritorio no hay barra de compra abajo: taparía texto a 1440 y 768 px.
- **Galería** (`components/Galeria.tsx`):
  - «Ver foto real» y «Ver foto de estudio» para pasar de una a otra.
  - Lupa 2× que sigue al puntero, solo con ratón y desde 1024 px.
  - «Ampliar» abre el visor en todos los anchos.
- **Visor** (`components/VisorFotos.tsx`):
  - Pantalla completa en un `<dialog>`: Esc cierra y el foco vuelve a «Ampliar».
  - Se carga en reposo después de hidratar, así el primer «Ampliar» ya lo encuentra.
  - En el celular se abre con doble toque o pellizco; acerca hasta 4× con el pellizco y 2,5×
    con doble toque o doble clic en el punto tocado.
  - Las flechas del teclado cambian de foto, y al cerrar la galería queda en la foto que se miraba.
- **«Complétalo con»** (`components/Completalo.tsx`): tres productos con foto.
  - Hasta dos son de la misma marca en otra sección (lo que acompaña); el resto, de la misma
    sección por precio cercano.
  - Quita los que ya están en la bolsa y, en «Para vender», ordena por precio por mayor cercano.
  - Lo que se agrega desde ahí se queda a la vista con su «− n +».
- **«Vistos hace poco»** (`components/VistosHacePoco.tsx`, `lib/vistos.ts`): las últimas 8
  fichas abiertas en este navegador, la más reciente primero, sin la ficha actual. Se guardan
  solo las referencias; el nombre, la foto y el precio salen del índice del catálogo.

## Rendimiento: INP de «Agregar»

Medido con la CPU 4× más lenta, en `/ojos/cejas` (84 productos), con 8 mediciones:

- Antes, en producción y sin R9: 64 a 104 ms.
- Ahora: 32 a 80 ms.

Lo que se cambió:

- **La rejilla no se vuelve a pintar entera.** Cada baldosa lee solo la cantidad de su referencia
  (`useUnidadesDe`, `lib/bolsa.ts`), y el catálogo lee solo qué referencias hay
  (`useRefsEnBolsa`). La rejilla depende de la bolsa solo con «Ya en mi bolsa» marcado, y en
  `VistaCatalogo` va memorizada.
- **El índice se prepara en reposo** (`lib/indice-cliente.ts`). El primer «Agregar» muestra la
  barra del pedido, que pide el índice. Normalizar sus 653 nombres costaba unos 25 ms antes del
  siguiente pintado; ahora corre después.

La prueba (`e2e/rendimiento.spec.ts`) es su propio proyecto de Playwright. Corre al final y sola,
para que otros navegadores no le quiten CPU. Toma la mediana de tres mediciones, como Lighthouse.
En la última corrida completa dio 96, 56 y 88 ms (mediana 88; en otras, 64, 56 y 32). El cajón al
agregar es de R9.4: su límite (≤ 120 ms) se mide allí.

## Rendimiento: Lighthouse y JS

Lighthouse móvil, mediana de 3, alternando en la misma máquina R9.2 (puerto 3111) y R9.3
(puerto 3110). Una corrida suelta de R9.3 dio TBT de 161 ms en la portada; en la misma build hubo
corridas de 31 a 235 ms, así que se comparó alternando para que el ruido cayera parejo.

| Página | Rendimiento | LCP | TBT | CLS |
| --- | --- | --- | --- | --- |
| Portada | 100 → 100 | 1,44 → 1,43 s | 71 → 62 ms | 0 |
| Labios | 99 → 100 | 1,21 → 1,21 s | 110 → 90 ms | 0 |
| Ficha (P034) | 99 → 99 | 1,66 → 1,66 s | 33 → 73 ms | 0 |
| Kits | 98 → 99 | 1,28 → 1,28 s | 149 → 144 ms | 0 |
| Pedido | 90 → 89 | 3,61 → 3,76 s | 38 → 57 ms | 0 |

Accesibilidad y buenas prácticas, 100 en todas. SEO 100, salvo `/pedido` (69 por el `noindex`).
`/pedido` ya estaba bajo 95 desde antes de R9: queda para R9.4, que rehace la bolsa.

JS de primera carga (br): `/` 139 KB, `/labios` 139,9 KB, fichas 139 KB, `/kits` 136 KB y
`/pedido` 134 KB. Cumple el límite de 140 KB, pero `/labios` queda con 0,1 KB de margen. R9.4
tiene que pedir el cajón en reposo y bajar algo de la primera carga del catálogo antes de sumar
nada.

## Inspector

En las 13 páginas, a 768 px no hay ningún FAIL. A 1440 y 390 px quedan 6, en 4 páginas. Los
defiendo todos; los de 1440 px son de una clase nueva y esperan la aceptación del orquestador:

- **A 390 px, `covered-text` bajo la barra del pulgar.** Es la misma causa que los casos aceptados
  en R9.2 (`docs/r9/cabecera.md`), y ahora son 3 en vez de 4:
  - mayoristas «+45 %», igual que antes;
  - ficha «También en ojos» y ficha recortada «También en labios»: el título de la fila cae en el
    borde de la pantalla 3. El precio ya no queda tapado.
  - La portada («Elige por presupuesto») ya no aparece.
- **A 1440 px, `edge-text` en la baldosa cortada de las filas.** Pasa en la portada y en las dos
  fichas. La fila se sale por la derecha a propósito (la firma de movimiento de R1): la sexta
  baldosa se corta en el borde de la pantalla. Su nombre y su línea «Por mayor» ya se cortaban.
  El nuevo «al detal» de R9.3 (el de la maqueta aprobada) es corto y termina 11 px antes del
  borde en vez de cortarse. El inspector mide la caja del texto, no el recorte. No se cambió el
  ancho de las baldosas solo para esquivarlo: a otros anchos de pantalla el mismo texto queda en
  otro lugar. Si no se acepta, la salida honesta es quitar «al detal» de las filas (no de la
  rejilla), donde el modo ya se ve en la cabecera.

Se arregló un FAIL nuevo de esta fase: en ofertas, con «reducir movimiento», la pastilla «Ver foto
real» contaba como texto oculto porque estaba en opacidad 0. Ahora baja desde arriba, como pide el
plan (§4), y en reposo queda fuera del borde de la escena, recortada.

## Pruebas

- `tests/vitrina.test.ts`: el ahorro por mayor y la lista de vistos (lectura defensiva, orden,
  tope de 8).
- `e2e/vitrina.spec.ts`:
  - la cámara, el brillo y la barra con ratón, y el «+» en pantallas táctiles;
  - «Ver foto real» en la ficha;
  - la lupa y el visor (flechas, acercar, Esc y el foco de vuelta), y el doble toque en el celular;
  - «Complétalo con» y «Vistos hace poco»;
  - la caja de compra fija en escritorio.
- `e2e/catalogo.spec.ts`: la segunda foto de la baldosa ahora se ve con «Ver foto real».
- `e2e/rejilla.ts`: las pruebas pasan el ratón por la baldosa antes de tocar su botón, como hace
  una persona.
- El doble toque de las pruebas es el de una persona: el punto se mide una vez y se toca dos veces
  seguidas (`dobleToque`). Con dos `tap()` de Playwright, cada uno revisa el elemento antes de
  tocar y, con la máquina cargada, los toques quedaban a más de 320 ms (el visor no los contaba
  como doble).
- Dos pruebas de catálogo (abrir una ficha desde la rejilla) fallaron una vez cada una con las tres
  pruebas en paralelo y pasaron al repetirlas (15 de 15 y 12 de 12). La traza muestra que el clic
  sí navegó: la ficha salió del caché del servidor (`x-nextjs-cache: HIT`) pero tardó 4,4 s, y
  en el mismo momento respuestas de 569 bytes tardaron 5,5 s. Fue la máquina, no el código.
  Midiendo el servidor cada 200 ms durante otra corrida, nunca pasó de 0,25 s.

## Capturas (`baldosa-ficha/`)

- `baldosa-puntero-1440.jpg`: la fila de baldosas con el puntero sobre la segunda.
- `foto-real-1440.jpg`: la pastilla «Ver foto real» mostrando la foto del catálogo.
- `ficha-1440.jpg`: la ficha arriba.
- `lupa-1440.jpg`: la lupa sobre la foto de estudio.
- `ficha-bajando-1440.jpg`: la caja de compra fija con «Complétalo con» al lado.
- `visor-1440.jpg`: el visor a pantalla completa.
- `rejilla-390.jpg`, `ficha-390.jpg`, `visor-390.jpg`: lo mismo en el celular.
