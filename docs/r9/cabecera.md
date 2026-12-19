# R9.2 · Sistema y cabecera

La tienda pasa a la cabecera de la vitrina. Arriba va una barra de anuncios con datos reales, y
debajo una sola fila pegada que se encoge al bajar. Desde 1280 px las categorías abren un panel
con sus secciones y dos productos elegidos. Los titulares pasan a Fraunces fino de alto contraste.

## Tokens (`app/globals.css`)

| Token | Valor | Uso |
|---|---|---|
| `--color-oro` | #95593f | Precio y ahorro por mayor (desde R9.3) |
| `--text-titular-1` | 36 → 80 px | Titular de portada |
| `--text-titular-2` | 32 → 56 px | Titular de sección |
| `--text-titular-3` | 20 → 24 px | Rótulos de panel y de bloque |
| `--text-entrada` | 17 → 20 px | Párrafo de entrada |
| `--mov-toque` / `--mov-puntero` / `--mov-cajon` / `--mov-camara` | 120 / 240 / 400 / 640 ms | Tiempos de movimiento |

El texto corrido se queda en 16 px también en el celular: el plan proponía 15, pero 16 es el
mínimo de lectura que mide el inspector.

- **Titulares finos.** `h1`, `h2`, `h3` y `.font-titular` llevan peso 380, `opsz` 144, `SOFT` 0 y
  −0,018em. Los tamaños chicos (`h3`, `text-xl` a `text-3xl`) suben a 420 para no quebrarse. Se
  quitaron `font-semibold`, `font-bold` y el tracking a mano de 62 titulares en 29 archivos.
- **Botones.** Al presionar se hunden a 0,97 en 120 ms. Al pasar el puntero, el beso pasa a beso
  hondo en 240 ms, la duración por defecto.

## Barra de anuncios (`components/BarraAnuncios.tsx`)

Lleva cuatro datos reales y cada uno abre su página:

- «Por mayor desde $150.000», a `/mayoristas`.
- «Domicilio en Pasto desde $6.000», a `/envios-y-pagos`.
- «Pide por WhatsApp al 315 293 6008», a WhatsApp.
- «Recoge sin costo en Barrio Obrero», a `/tienda-pasto`.

Cómo se comporta:

- Rota cada 6 s.
- Se pausa con el puntero encima, con el foco dentro y con la pestaña oculta.
- Las flechas la dejan quieta para siempre y avisan el cambio a los lectores de pantalla
  (`aria-live="polite"`). Mientras rota sola, no anuncia nada.
- Con «reducir movimiento» no rota. Sin JavaScript se queda el primer dato.

El teléfono sale de la cabecera. Queda en este anuncio, en el pie y en la barra del celular.

## Cabecera (`components/Cabecera.tsx`, `app/cabecera.css`)

| Ancho | Fila |
|---|---|
| < 768 px | Logo · lupa · bolsa (56 px). Las categorías van en la fila pegada de R8-C. |
| 768–1279 px | Logo · buscador · «Para mí / Para vender» · bolsa. Las categorías van en la segunda fila, que no queda pegada. |
| 1280–1439 px | Logo · categorías · lupa · modo · bolsa. El buscador se pliega bajo la lupa, como en el celular. |
| ≥ 1440 px | Logo · categorías · buscador de 264 px · modo · bolsa. |

- **Encogido.** Desde 768 px la fila mide 76 px y se pega con `top: -1rem`. Mientras esos 16 px
  se esconden, la fila baja 8 px y el logo se achica al 78 %. Se ven 60 px. Es una línea de tiempo
  de scroll de CSS (0 KB de JavaScript). Sin soporte o con «reducir movimiento», se queda en 76 px.
  `--alto-fijo` dice cuánto se ve y lo usan la barra de filtros de la rejilla y el resumen de la
  bolsa.
- **Trampa del minificador.** `animation: linear both`, sin nombre, sale como `animation: none`.
  Por eso van las propiedades sueltas.

## Menú de categorías (`components/MenuCategorias.tsx`, `MenuEscritorio.tsx`, `lib/menu.ts`)

Cada panel lleva:

- las secciones de la categoría con su conteo;
- «Ver los N de …»;
- dos «Elegidos en …», tomados de las referencias que ya destaca la portada, solo con foto de
  estudio.

No dice nada de ventas.

| Entrada | Qué hace |
|---|---|
| Puntero | Abre tras 120 ms y cierra 120 ms después de salir: cruzar la fila de camino al buscador no enciende paneles. |
| ← → | Pasan de categoría. |
| ↓ / ↑ | Abren el panel y van al primer o al último enlace; dentro, recorren los enlaces. |
| Inicio / Fin | Primer o último enlace del panel. |
| Esc | Cierra y devuelve el foco a la categoría. |
| Tab fuera del panel | Lo cierra. |
| Clic en un enlace | Cierra el panel y navega. |

Cerrado, el panel va con `display: none`, así que sus fotos no se piden hasta abrirlo.

## Ficha en el celular

La barra de anuncios empujaba el nombre del producto bajo la barra de compra fija. Cambios:

- La ruta de migas esconde en el celular el paso actual, que repite el titular.
- Se acortan los márgenes de arriba.
- La barra de compra sale cuando la fila de compra no se ve, pero solo después de que la persona
  empieza a bajar.

La primera pantalla muestra foto, nombre y referencia sin nada encima.

## Otros

- **Restauración del scroll al volver** (`lib/volver.ts`). Al tocar un enlace, el catálogo guarda
  la posición. Si la página se monta otra vez dentro de los 3 s siguientes a un «atrás», la
  devuelve antes de pintar. Arregla `catalogo.spec.ts:198`, que fallaba cuando el navegador
  restauraba antes de que volvieran las 48 baldosas.
- **Fila de productos.** Pasa a 240 px por baldosa desde 1024 px. A 1440 px se ven cinco y media;
  con 256 px asomaba una tira de 48 px con texto pegado al borde.

## Pruebas

`e2e/cabecera.spec.ts` cubre:

- la rotación con reloj simulado, la pausa con el puntero y las flechas;
- «reducir movimiento»;
- el encogido de 76 a 60 px;
- el panel con el puntero;
- el teclado completo;
- la fila de 1280 px con la lupa.

## Inspector: los 4 FAIL de 390 px, defendidos

A 1440 y 768 px las 13 páginas salen con 0 FAIL. A 390 px quedan 4 FAIL `covered-text`. En los
cuatro casos, un texto grande cae justo bajo la barra fija de abajo (la barra al pulgar de R8-C) en el
borde de una pantalla del inspector:

| Página | Texto | Dónde |
|---|---|---|
| Portada | «Elige por presupuesto» | pantalla 4 |
| Mayoristas | «+45 %» | pantalla 2 |
| Ficha | «$8.000» | borde de abajo de la primera pantalla |
| Ficha recortada | «$5.000» | lo mismo |

El inspector no cuenta las barras fijas de arriba, pero sí las de abajo. Con la página quieta, una
barra al pie siempre tapa la franja de abajo; al bajar, el texto sale de debajo. El orquestador
los aceptó como defendidos el 18-dic-2026, con estas condiciones:

- no se esconde la barra al bajar, porque cambiaría la navegación del celular y no está en el plan;
- no se mueve nada solo para esquivar al inspector.

En R9.3 la ficha pone el precio antes de la referencia, porque el precio es lo que se busca. Con
eso, el precio sube de forma natural y los FAIL de «$8.000» y «$5.000» desaparecen. El estado del
inspector después de R9.3 está en `docs/r9/baldosa-ficha.md`.

## Capturas

- `cabecera/cabecera-1440.jpg`: arriba, a 1440 px.
- `cabecera/menu-1440.jpg`: panel de Labios.
- `cabecera/menu-teclado-1280.jpg`: panel de Ojos abierto con el teclado, a 1280 px.
- `cabecera/bajando-1024.jpg`: la fila encogida con la barra de filtros debajo.
- `cabecera/celular-390.jpg`: la portada y la ficha en el celular.
