# R9.4 · El cajón al agregar y la bolsa

## El cajón

La primera vez que se agrega algo en una visita, desde la baldosa, la ficha o el selector de
tono, se abre el cajón. En escritorio es un panel que entra por la derecha; en el celular, una
hoja que sube desde abajo. Lleva:

- lo agregado, con su miniatura de vitrina, su referencia, el tono y las unidades;
- el total de la bolsa, que dice si es al detal o por mayor, y la barra hacia el precio por mayor.
  El mínimo se cuenta a precio por mayor, así que la frase dice cuánto se lleva contado así: «Por
  mayor llevas $3.800 de $150.000: te faltan $146.200 para pagar todo a ese precio». Las dos cifras
  suman el mínimo; con «Te faltan» a secas junto al total al detal, la cuenta no le daba a quien la
  hacía;
- «Pedir por WhatsApp», con el mismo mensaje que arma `/pedido`;
- «Ver la bolsa» y «Seguir comprando»;
- «Complétalo con» (`lib/completar.ts`), con la misma regla de la ficha: hasta dos de la misma
  marca en otras secciones, luego de la misma sección y otras marcas, siempre con foto y por
  cercanía de precio.

**Cuándo abre** (`lib/cajon.ts`), para no estorbar a quien agrega varios seguidos (PLAN-R9 §8):

- Abre con la primera «Agregar» de la visita (la marca vive en `sessionStorage`).
- Mientras está abierto, lo que se agrega desde sus sugerencias lo actualiza en vez de reabrirlo.
- Después de cerrarlo, las siguientes «Agregar» de la visita no lo abren: la foto vuela a la bolsa
  de la cabecera, como antes.
- «Llevar a la bolsa» de `/kits` y el pedido rápido conservan su confirmación en línea, porque
  agregan muchas referencias de una vez.

**Cómo se cierra**: Esc, tocando el velo, «Cerrar» o «Seguir comprando». El foco vuelve a donde
estaba; en la baldosa, al «Una más» del «− 1 +» que reemplaza al «Agregar».

**Accesibilidad**:

- Es un diálogo modal (`role="dialog"`, `aria-modal`). Al abrir, el foco entra en «Cerrar» y queda
  dentro con Tab y Mayús+Tab.
- El lector de pantalla lee el título y la línea agregada (`aria-labelledby`,
  `aria-describedby`). Lo que se agrega con el cajón abierto se anuncia en una región `aria-live`.
- Mientras está abierto la página de atrás no se desplaza.

**Movimiento** (PLAN-R9 §4):

- La hoja entra en 400 ms con la curva expo, sobre un velo que aparece en 240 ms, y sale con la
  curva de cruce. Lo anima el navegador (`@starting-style` y `overlay`/`display` discretos).
- La foto tocada vuela hasta la miniatura del cajón. Sale un cuadro después de que el cajón
  aparece, porque medir antes obligaría a armar la página dos veces dentro del toque. Al posarse,
  el brillo cruza la miniatura.
- La barra del mínimo se llena desde donde estaba antes de agregar, y el total rueda.
- Con «reducir movimiento» el cajón aparece abierto y no hay vuelo.

### Por qué es un popover y no un `<dialog>`

La primera versión usaba `<dialog>.showModal()`. Al volver inerte el resto de la página, Chrome
recalcula el estilo de todo el documento (1.549 elementos en `/ojos/cejas`) dentro del toque: el
clic que abría el cajón tardaba 152–200 ms con la CPU 4× más lenta (límite 120). El cajón es ahora
un `popover` a pantalla completa en la capa superior: él mismo es el velo (el `::backdrop` de un
popover no recibe toques, y el velo tiene que cerrarlo) y la hoja va dentro. Lo que el modal
nativo daba (foco atrapado, Esc, foco de vuelta, página quieta) se hace en `CajonPanel.tsx`. La
barra de desplazamiento guarda su hueco siempre (`scrollbar-gutter: stable`), así bloquear la
página no cambia su ancho.

### Carga

El anfitrión (`components/bolsa/Cajon.tsx`, en el layout) pesa poco. El panel es su propio pedazo
de JavaScript y se pide en reposo después de hidratar, solo si el cajón todavía no se mostró en la
visita. Si alguien agrega antes de que llegue, se pide en ese momento y abre al llegar. El
selector de tono (`ElegirTono.tsx`) también se pide en reposo, solo en las páginas con productos
de tonos. El lector de pedido rápido y los ids de entrega salieron de la primera carga del
catálogo (`lib/entrega.ts`; `CANTIDAD_MAXIMA` pasó a `lib/pedido.ts`).

## La página de la bolsa

- **Arriba, cómo funciona el pedido**, en el HTML del servidor: es lo primero que se pinta (antes
  el LCP de `/pedido` era «Tu bolsa está vacía», pintado en el cliente después de hidratar).
- **La barra hacia el precio por mayor va arriba**, a todo el ancho. En el celular ya no queda
  debajo de todas las líneas. «Ya les he comprado antes» quedó en el resumen, junto a la entrega.
- **Con la bolsa vacía**, debajo de los atajos, «Vistos hace poco»: las fichas abiertas en este
  navegador. La fila se pide solo si hay algo que mostrar.
- Las filas de productos con pocas baldosas quedan juntas a la izquierda (antes, con dos «Vistos
  hace poco», la grilla las repartía a todo el ancho; pasaba también en la ficha).

## Rendimiento: INP

Con la CPU 4× más lenta, mediana de 3 toques por prueba, tres rondas (`e2e/rendimiento.spec.ts`):

| Toque | Límite | Medianas |
| --- | --- | --- |
| «Agregar» en la rejilla, con el cajón ya visto | 100 ms | 72, 64, 72 |
| Primera «Agregar», que abre el cajón | 120 ms | 72, 48, 72 |
| Agregar una sugerencia desde el cajón | 100 ms | 40, 32, 64 |

Para descartar que el cajón hubiera hecho más lenta la «Agregar» de siempre, se alternó la misma
prueba contra la build de R9.3 en otro puerto: R9.3 dio 64, 80 y 56 ms, y R9.4 72, 56 y 64.

Las dos pruebas de INP corren ahora una tras otra en un solo worker. Con `fullyParallel` corrían a
la vez y cada una medía con la CPU repartida: abrir el cajón llegaba a 200 ms y agregar a 144.

## Rendimiento: Lighthouse y JS

Lighthouse móvil, mediana de 3, alternando R9.3 y R9.4 en la misma máquina:

| Página | Rendimiento | LCP | TBT |
| --- | --- | --- | --- |
| `/` | 100 → 100 | 1,43 → 1,43 s | 51 → 82 ms |
| `/labios` | 99 → 99 | 1,21 → 1,21 s | 137 → 107 ms |
| ficha | 99 → 99 | 1,66 → 1,66 s | 80 → 75 ms |
| `/kits` | 98 → 99 | 1,29 → 1,28 s | 168 → 120 ms |
| `/pedido` | 90 → 100 | 3,61 → 0,91 s | 62 → 28 ms |

Accesibilidad y buenas prácticas, 100 en todas; CLS 0. El SEO de `/pedido` es 69 en las dos builds
porque la bolsa lleva `robots: { index: false }` a propósito.

JS de primera carga (br), de R9.3 a R9.4:

- `/`: 139 → 137,6 KB;
- `/labios`: 139,9 → 138,9 KB;
- ficha: 139 → 137,5 KB;
- `/kits`: 136 → 134,7 KB;
- `/pedido`: 134 → 134,1 KB.

El cajón (panel y sugerencias) llega después, en reposo.

## Inspector

13 páginas a 1440, 768 y 390 px; la bolsa queda con 0 FAIL. Siguen los 6 ya aceptados en R9.3:

- a 390 px, covered-text bajo la barra del pulgar: «+45 %» en mayoristas, «También en ojos» y
  «También en labios» en las fichas;
- a 1440 px, «al detal» a 11 px del borde en la baldosa que la fila corta a propósito (portada y
  dos fichas).

## Pruebas

- Unitarias: 68 pasan (`tests/completar.test.ts` es nueva: la regla de «Complétalo con» y la de
  las sugerencias del cajón).
- Playwright a 390, 768 y 1440 px: 280 pasan y 53 se omiten. Las dos de INP pasan solas, en orden.
- `e2e/cajon.spec.ts` (nueva), en los tres anchos:
  - el cajón abre con la línea, la barra y una frase cuyas cifras suman el mínimo;
  - el mensaje de WhatsApp es el mismo de `/pedido`;
  - el foco queda dentro;
  - Esc, el velo, «Cerrar» y «Seguir comprando» lo cierran y el foco vuelve a «Una más»;
  - la segunda «Agregar» no lo reabre;
  - lo agregado desde dentro lo actualiza y se anuncia;
  - hay un solo vuelo y no deja restos;
  - con movimiento reducido aparece quieto;
  - sin JavaScript la bolsa explica cómo pedir por WhatsApp y no hay cajón.
- axe sin fallos graves con el cajón abierto.
- Las demás pruebas que agregan arrancan con el cajón ya visto (`sinCajon` en `e2e/rejilla.ts`),
  para seguir probando lo de siempre.

## Capturas (`cajon-bolsa/`)

- `cajon-1440.jpg` y `cajon-390.jpg`: el cajón tras la primera «Agregar».
- `cajon-entrando-1440.jpg` y `cajon-entrando-390.jpg`: a mitad de la entrada, con la foto en vuelo.
- `cajon-sugerencia-1440.jpg` y `cajon-sugerencia-390.jpg`: después de agregar una sugerencia.
- `bolsa-llena-1440.jpg` y `bolsa-llena-390.jpg`: la bolsa con la barra arriba.
- `bolsa-vacia-1440.jpg` y `bolsa-vacia-390.jpg`: la bolsa vacía con «Vistos hace poco».
