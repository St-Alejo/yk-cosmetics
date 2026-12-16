# R7 · Rejilla de productos

Bloque aprobado el 16-dic-2026: comprar desde la rejilla sin entrar a la ficha, rejilla pareja, tarjeta
que informa más, filtros en barra, vista de lista, tandas de 24 y fotos de nivel 2 a sangre.

## Commits

| Bloque | Commit | Qué |
|---|---|---|
| 1 | `6704a0f` | «+» sobre la baldosa que pasa a «− n +»; con tonos, selector corto; barra fija con unidades, total, lo que falta para el mínimo y «Ver pedido» |
| 2 + 3 | `6831042` | Rejilla de 2/3/4/5 columnas sin baldosa doble; franja editorial cada 12 (cada 15 con 5 columnas); tarjeta con marca, «Oferta −x %», «Kit», «n tonos», «Ganas $x c/u» al por mayor, referencia que se copia y segunda foto al pasar el ratón |
| 4 | `d681c82` | Filtros en barra pegajosa con desplegables (Precio, Marca, Más filtros) y Ordenar; «Ya en mi bolsa»; orden «Más ganancia» solo al por mayor |
| 5 + 6 | `42d6756` | `?vista=lista` con filas de miniatura, referencia, precio, ganancia y cantidad; rejilla de a 24 con «Ver 24 más (n restantes)» y barra de avance; los enlaces siguen todos en el HTML; al volver de una ficha se conserva la tanda y la posición |
| 7 | `3395f7c` | Fotos de nivel 2 (280 de 969) a sangre con su propio fondo, sobre baldosa clara mientras cargan |
| medida | `6c10437` | Baldosas dormidas: las de tandas sin pedir van sin controles de JavaScript |
| medida | (este cierre) | `/buscar` con una pantalla de alto como mínimo: el pie ya no salta |

## Medidas

**JS de primera carga** (brotli, hasta el evento `load`; igual en celular y escritorio): `/` 135 KB,
`/ojos` 136 KB, `/cuidado-facial` 136 KB, `/buscar?q=rimel` 132 KB, ficha 130 KB, `/pedido` 130 KB.
Límite 185 KB.

**Costo de cargar una sección** (celular, CPU ×4, mediana de 3, R6 y R7 servidos a la vez en la misma
máquina; bloqueo = suma de tareas largas pasadas de 50 ms después del primer pintado):

| Página | R6 (`5e52005`) | R7 antes de las dormidas | R7 final |
|---|---|---|---|
| `/cuidado-facial` (166 productos) | 2972 elementos · 5 botones · bloqueo 59–99 ms | 5686 elementos · 342 botones · 258–275 ms | 4244 elementos · 58 botones · 64–107 ms |
| `/ojos` (97 productos) | 1904 elementos · bloqueo 66–120 ms | 3543 elementos · 204 botones · 61–62 ms | 2786 elementos · 58 botones · 4–71 ms |

La rejilla de R7 casi duplicaba el DOM: cada baldosa trae el «+», la referencia que se copia y la
segunda foto. Las baldosas de las tandas que aún no se piden siguen en el HTML con su enlace, foto,
nombre y precio, pero sin esos controles y con un `<a>` simple; al pedir su tanda se vuelven enteras.

**`/buscar?q=rimel`**: el HTML estático no sabe qué se busca y pintaba un encabezado más bajo que la
pantalla; el pie quedaba a la vista y saltaba dos veces (CLS 0,673, igual en R6). Con la página de una
pantalla de alto como mínimo, el pie empieza fuera de la vista.

**Lighthouse móvil** (local, `YK_INDEXAR=1`, mediana de 3 rondas intercaladas). La máquina estaba cargada
por otras sesiones (índice de referencia 1660–2600, contra 3300–3850 en R4 y R6), así que la base de R6 se
midió a la misma hora con su propio build:

| Página | Rendimiento (3 rondas) | LCP | TBT | CLS | R6 a la misma hora |
|---|---|---|---|---|---|
| `/ojos` | 91 (70, 91, 94) | 1,57 s | 365 ms | 0 | 89 (83, 89, 97) |
| `/cuidado-facial` | 90 (84, 90, 96) | 1,64 s | 406 ms | 0,001 | 79 (79, 79, 88) |
| Ficha P034 | 90 (89, 90, 90) | 1,83 s | 395 ms | 0 | — |
| Portada | 85 (84, 85, 90) | 1,53 s | 604 ms | 0 | — |
| `/buscar?q=rimel` | 67 (51, 67, 72), antes del arreglo del pie | 3,44 s | 228 ms | 0,480 | igual (CLS 0,673) |

Accesibilidad, buenas prácticas y SEO dan 100 en todas (`/buscar` da 69 de SEO a propósito: no se indexa).
La rejilla no es más lenta que la de R6. La portada pierde puntos solo por la carga de la máquina: R7 no
la tocó salvo las fotos de nivel 2 de las ofertas, y dio 99–100 en R4 con la máquina libre. Tras el arreglo,
`/buscar` mide CLS 0,000 con resultados, sin resultados y vacía.

## Recorrido en el navegador

En un celular (390 px), en `/labios` al por mayor: cuatro referencias con su «+» y una con tonos
(«Humectantes Figuritas», tono 1) desde el selector, sin abrir ninguna ficha. La barra dice «5 unidades ·
$16.200 · Faltan $133.800 para el mínimo» y «Ver pedido» abre la bolsa con «5 unidades en 5
referencias». En escritorio, `/cuidado-facial?marca=bioaqua` → ficha del sérum C034 → atrás: mismos
filtros y misma posición (976 px → 976 px).

## Capturas

`hoja-ojos-antes-despues.jpg`: `/ojos` a 1440, 768 y 390 px, primera pantalla y rejilla, antes
(`5e52005`, cierre de R6) y después.

## Notas

- La vista de lista muestra todos los productos (las tandas son solo de la rejilla) y la búsqueda no va
  por tandas: sus resultados son pocos.
- «Ya en mi bolsa» aparece en «Más filtros» solo si la bolsa tiene algo de esa sección.
- Las pruebas de extremo a extremo que buscan una baldosa más allá de la 24 filtran primero o pulsan
  «Ver 24 más».
