# R8 · Celular primero

Bloque aprobado el 16-dic-2026 (PLAN-R8.md): B colorimetría y C celular primero, revisados a 390 px.

## Commits

| Bloque | Commit | Qué |
|---|---|---|
| B | `af8a2d7` | Paleta del logo con una sola familia rosa: frambuesa `#D81445`, negro ciruela y rosa, rosa claro y hueso; fuera lila, menta, cielo y crema. Botones principales en frambuesa. Investigación en `research/colorimetria.md` |
| C | (este) | Cabecera de una fila, barra al pulgar, interruptor de precios en el contenido, portada con el botón a la vista, carruseles, hoja de filtros, ficha y bolsa con compra fija |

Hojas: `hoja-colores-390.jpg` (antes de R8 / después de B) y `hoja-celular-390.jpg` (después de B /
después de C). Las capturas son de pantalla completa hasta tres pantallas: las barras fijas quedan
dibujadas al pie de la primera.

## Qué cambió en el celular (menos de 768 px)

**Cabecera (`Cabecera.tsx`, `BotonBuscar.tsx`, `lib/buscador-movil.ts`).** Una fila fija de 56 px:
logo, lupa y bolsa. La lupa despliega el buscador bajo la fila con el foco en el campo; se cierra al
buscar, al cambiar de página, con Escape o tocando fuera. Sin JavaScript el buscador queda abierto
como segunda fila y la lupa no se muestra.

**Fila de categorías (`NavCategorias.tsx`).** Pegada bajo la cabecera, se desliza de lado. Al bajar
más de 160 px se esconde detrás de la cabecera y vuelve al subir (`html[data-bajando]`, umbral de
8 px contra el temblor del dedo). Se mueve con `translate`: no empuja el contenido.

**Barra al pulgar (`BarraMovil.tsx`).** Inicio · Categorías · Buscar · Bolsa (con contador) ·
WhatsApp, de 56 px más la zona del gesto del iPhone (`viewport-fit=cover` y
`env(safe-area-inset-bottom)`). «Categorías» abre una hoja que sube desde abajo con las ocho zonas y
sus cantidades, el interruptor de precios y los atajos de compra; sin JavaScript lleva a las zonas de
la portada. «Buscar» abre la lupa. La barra de pedido de R7 y las barras de compra se apilan encima.

**Interruptor «Para mí / Para vender».** Sale de la cabecera y va bajo el botón de la portada, junto
al título de cada sección, junto al precio de la ficha y en la hoja. Cada copia tiene su propio grupo
de radios (`grupo`), o el navegador los trataría como uno solo.

**Portada.** Titular a 9,2vw (36 px a 390, dos líneas medidas), botón frambuesa e interruptor en la
primera pantalla (el botón termina a 397 px de 788 visibles). La foto del centro del arco pasa de 50
a 72 % del ancho y las de los lados asoman. Zonas, kits y ofertas son carruseles con imán; los kits
siguen creciendo con el presupuesto (cada baldosa se apoya abajo en una fila de 62vw). Los carruseles
llevan `contain: inline-size`: sin eso su ancho mínimo ensanchaba la rejilla de las zonas y el
celular alejaba la página entera (1071 px de ancho, barra fija fuera de la vista).

**Rejilla.** Ya venía de R7 con 2 columnas, nombre en 2 líneas, precio destacado y «+» de 44 px. El
panel «Filtrar» sube ahora como hoja inferior (88 % de alto) con «Ver n productos» en frambuesa.

**Ficha.** Puntos bajo la galería (cada uno con 44 px de blanco), tonos en botones de 48 px y una barra
fija con el precio y «Agregar» (o «Elegir tono» si falta) mientras la fila de compra no se ve.

**Bolsa.** El total y «Enviar por WhatsApp» quedan fijos abajo mientras el botón del resumen no se
ve; envían el mismo mensaje.

**Áreas táctiles.** 44 px en logo, interruptor, migas, enlaces del pie, filtros puestos y enlaces de
fila. La pastilla de la referencia ya medía 44 px con su `::before`. La tabla de surtidos de `/kits`
desbordaba 21 px a 390: sus celdas del medio van con 8 px de respiro en el celular.

## Medidas

**Revisión a 390 px** (Pixel 7, `revisar-c.mjs` en el scratchpad): `/`, `/labios`, ficha,
`/mayoristas`, `/kits`, `/ofertas`, `/buscar?q=rimel` y `/pedido` sin desplazamiento horizontal
(medido con `clientWidth`, no con `innerWidth`, que crece cuando el celular aleja la página),
cabecera de 56 px, barra de 56 px, texto base de 17 px y ningún control de menos de 44 px fuera de
los enlaces dentro de una frase.

**Recorrido** buscar → agregar 3 → enviar: barra al pulgar «Buscar» → «pestañina» → Enter → tres «+»
en los resultados → la barra cuenta 3 → «Bolsa» → «Enviar por WhatsApp» fijo abajo, a `wa.me`, con
las tres líneas, subtotal, entrega y total ($44.500).

**JS de primera carga** (brotli, hasta `load`): `/` 136 KB, `/ojos` 137 KB, `/cuidado-facial`
137 KB, `/buscar?q=rimel` 134 KB, ficha 132 KB, `/pedido` 132 KB (R7: 130–136). Límite 185 KB.

**CLS** (celular, CPU ×4): 0 en `/`, `/labios`, `/cuidado-facial`, ficha, `/buscar?q=rimel`,
`/mayoristas`, `/kits` y `/pedido` (vacía y llena). `/pedido` con la bolsa vacía saltaba 0,361: el
HTML dice «Abriendo tu bolsa…» y el pie bajaba al llegar el contenido; con una pantalla de alto
como mínimo, como `/buscar` en R7, queda en 0.

**Lighthouse móvil** (local, `YK_INDEXAR=1`, mediana de 3 rondas; la máquina estaba más libre que
en R7, índice 3500–3700 contra 1660–2600, así que estas cifras no se comparan con las de R7):

| Página | Rendimiento | LCP | TBT | CLS | Accesibilidad / Prácticas / SEO |
|---|---|---|---|---|---|
| Portada | 97 | 2,41 s | 94 ms | 0 | 100 / 100 / 100 |
| `/ojos` | 99 | 1,51 s | 100 ms | 0 | 100 / 100 / 100 |
| `/cuidado-facial` | 99 | 1,58 s | 128 ms | 0 | 100 / 100 / 100 |
| Ficha P034 | 99 | 2,03 s | 38 ms | 0 | 100 / 100 / 100 |
| `/pedido` (vacía) | 91 | 3,46 s | 59 ms | 0 | 100 / 100 / 69 (noindex a propósito) |

**Pruebas:** `npm test` 59/59; Playwright en 1440, 768 y 390 con axe: 215 pasan, 37 se saltan por
diseño. Las pruebas de búsqueda abren la lupa en el celular y las del interruptor usan el que se ve.
axe espera ahora a que terminen las animaciones de reloj antes de medir: con el selector de tono
abierto medía las baldosas a mitad de su entrada (opacidad baja) y daba un contraste falso; ya
terminadas, el contraste pasa (comprobado aparte, 0 nodos).
