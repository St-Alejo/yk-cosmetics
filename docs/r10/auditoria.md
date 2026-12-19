# R10.0 · Auditoría móvil (390 y 360 px)

Encargo de Steven, sobre una captura de «Todo empieza con un beso» en el celular: «en cel se ve
horrible esta parte, mejora el diseño totalmente en celular».

## Cómo se hizo

- **Build:** la build de producción (main `594217a`), servida en local.
- **Navegador:** Chrome como un Pixel 7: táctil, DPR 2, 390 × 800 y 360 × 800.
- **Recorrido:** cada página se bajó entera para que entraran las secciones y las fotos. Después se
  capturó pantalla por pantalla, en pasos de 640 px.
- **Bolsa:** se cargó la misma de siempre (C001 × 6, C029 × 3, P034 × 2).
- **Hoja:** `auditoria-movil.jpg`, con las pantallas del estado actual y la propuesta de cada página.

## Alto de cada página a 390 px

| Página | Alto | Pantallas de 800 px | Lo que mide el pie |
|---|---|---|---|
| Portada | 10.096 px | 12,6 | 1.307 px (13 %) |
| /labios | 7.045 px | 8,8 | 19 % |
| Ficha (P034) | 4.422 px | 5,5 | 30 % |
| Bolsa | 3.083 px | 3,9 | 42 % |
| /kits | 28.378 px | 35,5 | 5 % |
| /mayoristas | 7.860 px | 9,8 | 17 % |
| /buscar?q=labial | 13.574 px | 17,0 | 10 % |

## Lo que se ve pobre y lo que se propone

### Portada

- **«Todo empieza con un beso» (R10.1).** Mide 1.115 px.
  - Hoy son tres cajas rosadas altas con el texto al lado, el logo suelto y un botón.
  - Se lee como bloques vacíos y repite las cifras que ya están arriba.
  - Propuesta: un solo bloque de una pantalla, rosa a sangre. El labial se destapa solo: es el mismo
    render de Cycles de escritorio, que avanza por tiempo y no por scroll. Debajo, las tres cifras
    rotan al ritmo del labial.
  - Lleva botón de pausa. Con «reducir movimiento» o ahorro de datos queda quieto.
- **Fila de cifras del primer pantallazo** (653 / $150.000 / Barrio Obrero).
  - Va en cifras finas y pequeñas, con unos 200 px de vacío debajo.
  - En el celular sale de ahí: las cifras pasan al beso.
- **Ritmo.** Entre secciones quedan de 100 a 330 px vacíos. Se propone una separación uniforme en el
  celular.
- **«Compra por mayor».** Mide 2.178 px (2,7 pantallas). Se propone en el celular:
  - quitar la foto de la mascarilla;
  - juntar «los precios por mayor se ven sin registrarte» con el bloque de $150.000;
  - apretar los pasos.
- **Pie.** Mide 1.307 px en todas las páginas, y el beso del logo ocupa casi una pantalla. Se
  propone un logo mediano y listas compactas.

### Categoría

- La rejilla está bien.
- Antes de la primera foto hay 640 px. Se propone apretar esa cabecera para que asome la primera
  fila de productos en la primera pantalla.

### Ficha

- **Primera pantalla.** Muestra solo la foto: el nombre y el precio quedan bajo la barra de compra.
  Se propone una foto algo más baja y migas más juntas.
- **Arreglo a 360 px.** La columna de compra se sale del margen derecho y queda a 2 px del borde.
  La causa es la fila cantidad + «Agregar a la bolsa», que no se encoge.

### Bolsa

- **Arreglo a 360 px.** La página se desborda 2 px hacia el lado.
- Casi la mitad de lo que se recorre es el pie.

### Kits

- **«Kits del catálogo».** Muestra los 93 de una vez (19.557 px), con un «Incluye» largo en cada
  tarjeta. Se propone mostrarlos en tandas de 24 con «Ver más», como el catálogo, e «Incluye» en tres
  líneas.
- **Arreglo a 360 px.** Las tablas de los surtidos desbordan 7 px.
- **Kits por presupuesto.** Se propone una foto más baja en el celular.

### Por mayor

- **«Preguntas de mayoristas».** Son 1.750 px de texto corrido. Se propone un acordeón
  (details/summary).
- **«Los mínimos».** Son tres cajas grandes apiladas. Se propone apretarlas.

### Buscar

- Los 66 resultados de «labial» llegan de una vez. Se propone mostrarlos en tandas de 24.

### General

- Los titulares de sección van en Fraunces de 30 px, casi del mismo tamaño que los títulos de
  tarjeta (26 px). Se propone más contraste de tamaño en el celular.
