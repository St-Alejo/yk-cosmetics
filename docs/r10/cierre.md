# R10 · Cierre «Celular»

Encargo de Steven, sobre una captura de la escena del beso en el celular: «en cel se ve horrible esta
parte, mejora el diseño totalmente en celular». Todo va en la rama `r10-celular`, que sale de main
`594217a`. No se publica: Steven aprueba y el orquestador hace el merge.

| Fase | Commit | Qué |
|---|---|---|
| R10.0 | `b76c0d8` | Auditoría a 390 y 360 px (`auditoria.md`, `auditoria-movil.jpg`) |
| R10.1 | `b76c0d8` | El beso corto: una pantalla, el labial que se destapa solo, las cifras rotando |
| R10.2 | `252ffcb` | Pulido del resto: ritmo, pie, tandas, acordeón, desbordes a 360 px |

## 1. Alto de cada página a 390 px

Las dos builds se midieron igual: Chrome como un Pixel 7 (táctil, DPR 2, 390 × 800), la página
recorrida entera y la misma bolsa (C001 × 6, C029 × 3, P034 × 2). Hojas por página en
`antes-despues/`; el resumen está en `antes-despues/resumen-altos.png`.

| Página | Antes (main) | Después (R10) | Cambio |
|---|---|---|---|
| Portada | 10.096 px · 12,6 pantallas | 8.077 px · 10,1 | −20 % |
| Categoría (/labios) | 7.117 px · 8,9 | 6.492 px · 8,1 | −9 % |
| Ficha (P034) | 4.422 px · 5,5 | 3.699 px · 4,6 | −16 % |
| Bolsa | 3.891 px · 4,9 | 3.325 px · 4,2 | −15 % |
| /kits | 28.450 px · 35,6 | 13.213 px · 16,5 | −54 % |
| /mayoristas | 7.860 px · 9,8 | 5.938 px · 7,4 | −24 % |
| /buscar «labial» | 13.646 px · 17,1 | 5.808 px · 7,3 | −57 % |

A 360 px: portada 8.078, /labios 6.603, ficha 3.672, bolsa 3.372, /kits 13.189, /mayoristas 6.229 y
/buscar 5.958. Ninguna página se sale de la pantalla a 360 px: lo comprueba `e2e/celular.spec.ts` en
las siete rutas.

## 2. El beso en el celular (R10.1)

- **Antes:** tres cajas rosadas altas con el texto al lado, 1.115 px. Las cifras se repetían con las
  del primer pantallazo.
- **Ahora:** un solo bloque de 677 px, rosa a sangre.
  - El labial se destapa solo, por tiempo y no por scroll. Es el mismo render de Cycles de escritorio,
    recortado en un video H.264 de 5,8 s y 99 KB (`public/escenas/beso/corto.mp4`). El póster pesa
    4 KB.
  - Al final de cada vuelta se estampa el logo.
  - Encima rotan las tres frases: «653 referencias», «Al detal y por mayor» y «Tu pedido por
    WhatsApp». Cada vuelta del labial trae una.
  - Las tres rayas de arriba muestran el avance y saltan a una frase; lleva botón de pausa.
  - Sin movimiento («reducir movimiento», ahorro de datos o sin JS): la foto quieta con las tres
    frases, 882 px.
- **Condiciones del orquestador:**
  - pesa menos de 400 KB (99 KB);
  - se pide después del LCP: `preload="none"` hasta estar a una pantalla, y la fuente se pone en
    reposo. Medido en local: LCP a 380 ms y video a 399 ms sin freno; LCP a 1,65 s y video a 4,09 s con
    red y CPU de celular lento;
  - el póster se ve desde el principio.
- **El rosa del video:** H.264 con matriz BT.709 y sus etiquetas. Sin ellas, Chrome pintaba el rosa
  2–3 puntos corrido y se veía la costura contra la sección.
- La fila de cifras del primer pantallazo sale del celular: esas cifras viven ahora en el beso.
- Escritorio (la escena por scroll) y tableta (tres fotos sobre hueso) no cambian.

## 3. El resto (R10.2)

- **Ritmo:** todas las secciones de la portada quedan a 64 px en el celular. Antes iban de 100 a 330 px.
- **Pie:** el logo y el lema van en una fila, el catálogo en línea y hay menos aire. Pasa de 1.307 a
  805 px, en todas las páginas.
- **Compra por mayor:**
  - en el celular salen la foto de la mascarilla y el párrafo rosa;
  - «los precios por mayor se ven sin registrarte» se junta con el bloque de $150.000;
  - la escena del pedido es más corta.
  - Pasa de 2.178 a 1.647 px.
- **Zonas:** la cifra va en la línea del precio («60 productos, desde $4.500»). Antes flotaba a la
  derecha y se leía «60 Ojos».
- **Categoría:** la cabecera está apretada y la primera fila de productos asoma en la primera pantalla.
- **Ficha:**
  - foto cuadrada y títulos a la escala del celular;
  - a 360 px la columna de compra ya no se sale: la columna es `minmax(0,1fr)` y el botón «Agregar a
    la bolsa» se achica bajo 380 px.
- **Bolsa y pedido rápido:** columna `minmax(0,1fr)`. La rejilla con columna implícita crecía al ancho
  mínimo de su contenido y desbordaba 2 px a 360.
- **/buscar y los kits del catálogo:** van de a 24 con «Ver más», igual que el catálogo
  (`components/VerMas.tsx`).
  - La tanda nueva recibe el foco y sube en cascada, con ocho escalones a lo sumo. Las de más abajo
    las recibe la entrada normal al bajar.
  - Sin JS se ven todas.
  - «Incluye» de cada kit ocupa tres líneas a lo sumo; la lista completa está en la ficha.
- **/kits:** la tabla de los surtidos dice «Cant.» bajo 640 px (la palabra entera desbordaba 7 px a
  360). Hay menos aire entre la foto y la tabla.
- **/mayoristas:**
  - las nueve preguntas son un acordeón en el celular, sobre baldosas hueso; desde 768 px se ven todas
    abiertas, como antes;
  - el FAQPage del esquema no cambia;
  - los tres mínimos son más compactos.

## 4. Límites

| Límite | Resultado |
|---|---|
| JS de primera carga ≤ 140 KB (br, etiquetas del HTML) | / 136,0 · /labios 137,7 · ficha 136,0 · /pedido 132,7 · /kits 133,7 · /mayoristas 127,6 · /buscar 134,9 · /bolsa 123,6 |
| Lighthouse móvil local, mediana de 3 | rendimiento: portada 99, /labios 100, ficha 99, /kits 99, /pedido 100; accesibilidad 100; buenas prácticas 100; CLS 0 |
| SEO | 69 en local: solo falla `is-crawlable`, por el noindex que la propuesta mantiene |
| Pruebas unitarias | 69/69 |
| Playwright (3 proyectos) | 307 pasan, 70 omitidas. Una prueba distinta falló en cada corrida completa y pasa sola, 5 de 5 (ver abajo) |
| INP (rendimiento.spec.ts, aparte) | abrir el cajón 80 ms, agregar en el cajón 32 ms |
| Privacidad | 0 coincidencias |
| noindex | etiqueta `robots` y cabecera `X-Robots-Tag` intactas |

- **Fallos sueltos en la suite completa:**
  - `vitrina.spec.ts:43` (el brillo de la baldosa en escritorio): con 380 pruebas en paralelo, el
    brillo a veces ya terminó cuando se mide. Pasa sola 5 de 5.
  - `escena.spec.ts` en escritorio falló una vez con carga y pasa sola.
- **`cifras.spec.ts`:** ahora espera a que la página quede libre antes de bajar. Las cifras arrancan
  en `cuandoLibre`, y una cifra ya visible al empezar no rueda: en la tableta fallaba 1 de 4.

## 5. Video

`docs/r10/celular-390.mp4`, grabado sobre la build local: 780 × 1688, 77 s, 11,1 MB. El recorrido:
- portada con el beso corto (y un toque en la tercera raya) y el resto de la portada;
- categoría desde la hoja y la ficha;
- «Ver 24 más» en /kits;
- los mínimos y una pregunta abierta en /mayoristas.

No aparecen datos de pago, cédula ni titular.
