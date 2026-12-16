# PLAN · YK Cosmetics — propuesta web navegable

Estado: **esperando aprobación de Steven**. No se construye nada hasta su visto bueno.
Fecha: 15-12-2026. Todo el sitio es simulado (sin pagos ni pedidos reales); el único canal real es el enlace a WhatsApp.

## 0. Resumen

Una tienda en Next.js para una distribuidora de maquillaje de Pasto con dos públicos: la clienta que compra para ella (detal) y la emprendedora que surte su negocio (mayorista). El catálogo real de abril (653 referencias) ya está extraído. La idea de diseño sale de lo que solo YK tiene: **el código de referencia** (S001, P074…) con el que sus clientas ya piden por WhatsApp, y **el beso de glitter** del logo.

> En este sitio, cada referencia del catálogo se vuelve un «espécimen»: el producto solo, sobre una baldosa de color tornasol, con su código a la vista. Y la lista que hoy se escribe a mano en WhatsApp se vuelve la bolsa del sitio.

## 1. Lo investigado

### 1.1 Catálogo (`data/productos.json`, `scripts/extraer_catalogo.py`)

| Categoría (prefijo) | Productos | Precio mayor mín. / mediana / máx. |
|---|---:|---|
| Sombras (S) | 60 | $3.100 / $12.550 / $39.900 |
| Ojos (P) | 97 | $900 / $4.700 / $21.900 |
| Labios (L) | 82 | $2.000 / $3.300 / $20.500 |
| Rostro (R) | 73 | $2.800 / $5.200 / $15.900 |
| Cuidado facial (C) | 165 | $900 / $7.500 / $47.300 |
| Brochas (B) | 44 | $2.300 / $9.300 / $21.900 |
| Accesorios y cuidado capilar (A) | 116 | $1.000 / $5.500 / $106.300 |
| Niñas (N) | 12 | $1.200 / $15.650 / $47.500 |
| Ofertas (T, con «antes / ahora») | 4 | $2.100 / $3.150 / $6.500 |
| **Total** | **653** | 989 fotos (244 productos con más de una) |

- Cada registro lleva: referencia, nombre, slug, categoría, precio por mayor, precio anterior (ofertas), página del PDF, fotos y notas del catálogo (tonos, medidas, promociones por cantidad).
- Sin referencias repetidas y sin saltos en la numeración de ninguna serie.
- Revisión a mano: 36 productos al azar contra el PDF y los 11 con fotos giradas; todos coinciden en nombre, precio y foto.
- Las fotos se sacaron del objeto original del PDF, sin el marco rosado del catálogo.

**Datos dudosos** (detalle en `data/extraccion-dudas.txt`):
- R013 «Rubor Grande Paulis»: el PDF dice «S 10.500» (falta el signo $). Se tomó $10.500.
- S010 «Glitter Meis x 2»: la foto no es un objeto separable del PDF; se recortó de la página (revisar encuadre).
- P072 «Kit cejas MyK»: la etiqueta está encima de las fotos; quedó bien asignada por una regla de rescate, pero es el tipo de página donde puede haber otra foto mal repartida. En la fase 1 se revisa una hoja de contacto por categoría completa.
- 142 productos traen notas sueltas (descripciones, «#1 #2», «disponible en rosa, lila…», «lleva 10 por $17.000»). Hoy son texto; convertirlas en variantes y precios por cantidad es trabajo de la fase 1 y necesita revisión humana.
- El catálogo **no trae**: precio al detal, existencias, marca como campo, ni tonos estructurados.
- Varias referencias usan nombres de personajes o marcas ajenas (Sanrio, Hello Kitty, Kuromi, Mickey, «Victoria's Secret»). Se muestran tal como las nombra el catálogo, salvo que Steven o la dueña prefieran nombres genéricos (decisión 6).

**Privacidad:** la cuenta bancaria, la cédula y el nombre de la titular (pág. 2) no están en ningún archivo del repo. `research/fuentes/` queda fuera de git. En el sitio los pagos se muestran como «Transferencia Bancolombia · Nequi · Contra entrega en Pasto», y los datos de pago «se envían por WhatsApp al confirmar el pedido».

### 1.2 Marca (logo del PDF + Instagram @ykcosmetics01, visto sin iniciar sesión)

- Logo: beso de glitter rosa-rojo con «yk» en brush script negro y «Cosmetics» en script, dentro de un óvalo blanco sobre fondo tornasol pastel. En Instagram usa una variante magenta con «yk» en oro rosa. Guardado en `research/logo-yk-catalogo.png` (720 px; habrá que vectorizarlo).
- Perfil: 4.246 seguidores, 1.164 publicaciones. Bio: «Maquillaje y cuidado facial al por mayor y detal · Entregas inmediatas · Envíos nacionales».
- Destacadas: Lindas clientas, Últimas unidades, Conócenos, Mayoristas, Sorteo. Ya son las secciones de prueba social del sitio.
- Publicaciones: fondos rosa chicle y malva, titulares en serif gruesa, producto en mano o en fila sobre rosa, mucho kawaii, promos de «toda la tienda al por mayor con compra mínima de $30.000».
- Tono: cercano, de vecina que asesora, con signos de exclamación; habla de «lindas clientas» y «emprendedoras».
- Pendiente: el TikTok que Steven va a pasar (para videos de aplicación y prueba social).

### 1.3 Referentes (`research/referentes.md`, 215 líneas con fuentes)

| Patrón | De quién | Cómo se adapta a YK |
|---|---|---|
| Precio por escalón según el total del pedido surtido, con «tu precio actual» | Dumashe | Dos precios por producto (detal / mayor); el mayor se activa al llegar al mínimo |
| Referencia dentro del nombre y de la URL | LC Beauty | `/producto/pestanina-sky-high-p034`; el código se puede buscar y copiar |
| Mínimo visible junto al total del carrito | LC Beauty, Kroma Space | Barra «te faltan $X para precio mayorista» ($150.000 primera compra, $120.000 recompra) |
| Botón «Quiero ser mayorista» que abre WhatsApp con mensaje listo | Kroma Space | Igual, más el pedido completo exportado con referencias y cantidades |
| Título de búsqueda local «Maquillaje al por mayor en Bogotá» | Kroma Space | «Maquillaje al por mayor en Pasto» en portada y en `/mayoristas` |
| Tres imágenes por tono: envase, aplicado, muestra | Rare Beauty | Donde el catálogo ya trae swatches (bases, labiales), se muestran en la ficha |
| Navegación por zona del rostro | Tower 28, guía Aruma | Rostro, ojos, labios, sombras como primer nivel |
| Kits con escalera de precios y nombre por resultado | Rhode, Glossier | «Kit para empezar a vender $150.000», «Rutina de piel $30.000» |
| Dos umbrales alcanzables | e.l.f. | Mínimo mayorista + aviso de envío (sin prometer envío gratis) |
| Sección «más buscados» y viral de TikTok | Aruma | «Lo que más se llevan las mayoristas» + videos cuando llegue el TikTok |
| Preguntas frecuentes sobre mínimos en la portada mayorista | Kroma Space | ¿Cuál es el mínimo? ¿Puedo surtir? ¿Cómo pago? ¿Cuándo llega? |

Límites del informe: lo visual de los referentes no se pudo verificar por scraping (solo texto y metadatos) y las palabras clave no tienen volumen medido. Oportunidad local: para «maquillaje al por mayor Pasto» casi todo lo que aparece son perfiles de Instagram y TikTok; solo se encontró una tienda con web propia.

Qué evitar: aspecto de plantilla, registro obligatorio, reglas escondidas, urgencia falsa, reseñas inventadas, afirmaciones sin respaldo («original», Invima) y prometer envío gratis.

## 2. Público doble

Un interruptor fijo en la cabecera: **«Compro para mí» / «Compro para vender»**. Se guarda en el navegador; no hay cuenta real.

**Detal**
- Portada por zona del rostro, «elige por presupuesto» (hasta $10.000, $20.000, $40.000) y kits.
- Ficha con fotos, tonos cuando existen, precio al detal y «pídelo por WhatsApp».
- Precio al detal calculado con la regla de la decisión 1, marcado en la propuesta como supuesto.

**Mayorista**
- Ve el precio por mayor en cada tarjeta y ficha, con el detal tachado al lado como «precio sugerido de venta» y la ganancia estimada por unidad.
- **Pedido rápido por referencia** (`/mayoristas/pedido-rapido`): escribe `P034 x 6`, o pega una lista completa como la que hoy manda por WhatsApp, y el sitio la convierte en bolsa. Referencias que no existen se marcan sin borrar el resto.
- **Barra de progreso** hacia $150.000 (primera compra) o $120.000 (recompra, con un selector «ya soy clienta»). Antes del mínimo dice cuánto falta; al cruzarlo confirma «ya tienes precio mayorista».
- **Exportar a WhatsApp**: mensaje con referencia, nombre, cantidad, subtotal, ciudad y forma de entrega, igual al formato actual. Después: «YK te confirma con foto del pedido».
- Página «Cómo comprar al por mayor» con los cuatro pasos reales y preguntas frecuentes.

Esta bolsa con su barra es **la cosa viva** del sitio: funciona con el pulgar y, sin JavaScript, queda el enlace directo a WhatsApp.

## 3. Mapa del sitio y URLs

| Ruta | Contenido |
|---|---|
| `/` | Portada (ver 3.1) |
| `/sombras`, `/ojos`, `/labios`, `/rostro`, `/cuidado-facial`, `/brochas`, `/accesorios`, `/ninas` | Categoría con filtros: subcategoría, marca, precio, «tiene tonos», «es kit»; orden por precio, novedad y referencia |
| `/ojos/pestaninas`, `/labios/tintas`, `/rostro/bases`… | Subcategorías (se derivan del nombre en la fase 1; unas 30) |
| `/producto/[nombre]-[ref]` | Ficha: galería, tonos o variantes, ambos precios, referencia copiable, notas del catálogo, complementos de la misma zona, «pedir por WhatsApp» |
| `/buscar?q=` | Buscador con sinónimos: rímel = pestañina = máscara; labial = pintalabios = lipstick; rubor = blush; brillo = gloss; corrector = concealer; base = foundation; mascarilla = velo; también por referencia exacta |
| `/kits` | Kits del catálogo (41 referencias con «kit» o «set») y kits armados por presupuesto, con el contenido y el ahorro a la vista |
| `/ofertas` | Las 4 referencias «antes / ahora» y las promociones por cantidad («lleva 10 por $17.000») |
| `/pedido` | Bolsa: miniatura, referencia, tono escrito, cantidad, subtotal; envío por ciudad (Pasto cercano $6.000, Pasto periférico $7.000, recogida con cita $0, resto del país «a cargo del comprador, se cotiza con Envía o Interrapidísimo»); barra del mínimo; exportar a WhatsApp |
| `/mayoristas` | Cómo comprar al por mayor, mínimos, preguntas frecuentes |
| `/mayoristas/pedido-rapido` | Pedido por referencia y cantidad |
| `/envios-y-pagos` | Medios de pago genéricos, envíos, recogida, confirmación con foto |
| `/tienda-pasto` | Local (Cr 23 # 8-04 esquina) y bodega (Cr 23 # 8-16, Barrio Obrero), mapa, cita previa |
| `/contacto` | WhatsApp 315 293 6008, Instagram, Facebook |
| `/sitemap.xml`, `/robots.txt`, imagen Open Graph | SEO |

### 3.1 Portada, de arriba abajo
1. Cabecera: logo, buscador siempre visible, interruptor detal / mayorista, bolsa.
2. Primer pantallazo: titular «Maquillaje en Pasto, al detal y por mayor», una frase, un botón («Ver el catálogo» o «Armar mi pedido mayorista» según el modo) y un arco de 5 a 7 productos recortados sobre baldosas tornasol.
3. Zonas: rostro, ojos, labios, sombras, piel, brochas, accesorios, niñas.
4. «Lo que más se llevan» en fila arrastrable.
5. Kits por presupuesto.
6. Franja mayorista: los cuatro pasos del pedido con la barra de $150.000 en demostración.
7. Ofertas de la semana.
8. Prueba social: «Lindas clientas» (fotos reales de Instagram cuando las autoricen; mientras tanto el bloque queda preparado y vacío de testimonios inventados).
9. Local y bodega con mapa, envíos y pagos.
10. Pie: el beso del logo en grande, contacto y enlaces de servicio.

## 4. Dirección visual

Dirección sorteada con la skill de diseño: **«catálogo de especímenes»** (hoja completa en `research/direccion-arte-sorteo.md`). Se eligió porque su manera de componer aprovecha lo que YK tiene de sobra: cientos de objetos pequeños y coloridos, y un código por cada uno.

**Paleta (medida del logo y del fondo del catálogo)**

| Papel | Color | Uso |
|---|---|---|
| Fondo | `#FFFBFA` blanco cálido | Página |
| Tinta | `#1C1014` negro ciruela (el del brush del logo) | Todo el texto |
| Acento «beso» | `#D81445` frambuesa | Botón principal, precio de oferta, barra de progreso |
| Beso claro | `#EF8FAA` | Estados y detalles, nunca texto |
| Baldosas tornasol | rosa `#F6D7E0`, lila `#E7D9F6`, menta `#E4F7E3`, cielo `#DAE8F5`, crema `#F5EAE4` | Fondo plano de cada producto, en rotación fija por categoría |
| Rosa etiqueta | `#D9989A` (el de las etiquetas del catálogo) | Sello de referencia |

- Sin degradados: el «tornasol» se consigue rotando baldosas planas, no fundiendo colores.
- Contraste: tinta sobre fondo y sobre todas las baldosas supera AAA; blanco sobre frambuesa da 5,1:1 (AA). Se mide con axe en la fase 6, no se confía en esta tabla.
- El glitter aparece una sola vez por pantalla, como textura real recortada del logo (el beso), no como efecto.

**Tipografía**
- Titulares: **Fraunces** en peso alto, la serif gruesa y blanda que ya usan sus piezas de Instagram.
- Texto e interfaz: **Figtree**, 16 px o más, con cifras tabulares para precios y referencias.
- El brush script queda solo en el logo. Dos familias en total.

**Composición**
- Cada producto, solo y a la misma escala aparente, sobre su baldosa 4:5; nombre y precio debajo, alineados al borde. Una baldosa de cada seis o siete va a doble tamaño.
- La referencia es parte del diseño: un sello pequeño en cada tarjeta, grande en la ficha.
- Secciones con composiciones distintas entre sí; sin tarjetas con icono, sin sombras en reposo, sin líneas finas.
- Móvil primero: dos columnas, buscador a la vista, filtros en panel y barra del pedido fija abajo.
- Movimiento: fila arrastrable, entrada escalonada de baldosas, el beso que «sella» al añadir a la bolsa, barra que se llena. Todo con alternativa para `prefers-reduced-motion`.

## 5. Tratamiento de fotos

Las fotos son caseras: en mano, sobre mármol o tela, con luz y fondos distintos. Plan en tres niveles, siempre **sin alterar el producto** (empaque, color y texto quedan como en la foto original):

1. **Todas (989):** recorte automático del fondo con `rembg` en local (gratis), corrección de blancos y nitidez, sombra de contacto suave y montaje sobre la baldosa de su categoría. Se generan tamaños de 400 y 800 px en WebP/AVIF.
2. **Donde el recorte falla** (mano que tapa el producto, varias piezas mezcladas, swatches sobre piel): se conserva la foto real, encuadrada a 4:5 y con el mismo ajuste de color, en un marco limpio. Las fotos de tono sobre piel no se recortan nunca: son la prueba del color.
3. **Unas 40 fotos protagonistas** (portada, cabeceras de categoría, kits): se rehacen como foto de estudio con Codex imagegen (gratis), usando la original como referencia, y se comparan una por una contra el producto real antes de aceptarlas. Si el empaque cambia, se descarta y se usa el nivel 1.

- Higgsfield no se usa salvo que Steven lo autorice.
- Control de calidad: hoja de contacto por categoría con el antes y el después.
- En el repo las fotos procesadas pesarán unos 30 MB; las originales del PDF no se versionan.

## 6. SEO

- **Metadatos** por página con la API de metadatos de Next: título «Tipo + nombre + Ref. | YK Cosmetics Pasto», descripción con precio y ciudad, canónica, Open Graph con la foto del producto.
- **Datos estructurados:** `Product` + `Offer` (precio, COP, disponibilidad, SKU = referencia) en cada ficha; `LocalBusiness` / `Store` con dirección, teléfono, zona de envío y horario (pendiente de confirmar) en portada y `/tienda-pasto`; `BreadcrumbList` en categorías y fichas; `FAQPage` en `/mayoristas`.
- **URLs** legibles y estables: categoría, subcategoría y `nombre-ref`.
- **SEO local:** «maquillaje al por mayor en Pasto», «distribuidora de maquillaje Nariño», «tienda de maquillaje Pasto Barrio Obrero», «pestañina por mayor», «tintas de labios por mayor», «kit de maquillaje para emprender». Textos propios por categoría, nombre, dirección y teléfono idénticos en todo el sitio, mapa embebido y recomendación de ficha de Google Business (fuera del alcance de la propuesta).
- `sitemap.xml` con las ~700 URLs, `robots.txt`, imágenes con `alt` descriptivo y tamaños declarados.
- Como es una propuesta simulada, el despliegue de muestra lleva `noindex` hasta que la dueña apruebe (decisión 8).

## 7. Stack

- **Next.js 16 (App Router)**, TypeScript, Tailwind 4. Antes de escribir código se lee la guía de la versión instalada en `node_modules/next/dist/docs/`. (Aprendido en Cénit: con Next 16, Tailwind 4 necesita la regla de Turbopack para CSS.)
- **Datos estáticos:** `data/productos.json` enriquecido (subcategoría, marca, variantes, precio detal, etiquetas de búsqueda). Todas las páginas se generan en el build (`generateStaticParams`).
- **Carrito local:** estado en `localStorage`, sin servidor. Buscador en el cliente con un índice propio y diccionario de sinónimos.
- **Idioma:** español de Colombia, precios en COP con punto de miles.
- **Imágenes:** variantes pregeneradas con `sharp` para no depender de la cuota de optimización de Vercel.
- **Sin backend, sin pagos, sin cuentas.** Lo único que sale del sitio es el enlace `wa.me` con el pedido.

## 8. Fases y criterios de aceptación

| Fase | Entregable | Se acepta cuando |
|---|---|---|
| 0. Investigación | Este plan, catálogo extraído, referentes | Steven aprueba el plan y las decisiones de la sección 10 |
| 1. Base y datos | Repo, Next 16, tokens, logo vectorizado, datos enriquecidos, fotos procesadas | Los 653 productos tienen precio, subcategoría y al menos una foto tratada; hoja de contacto revisada por categoría; build sin errores |
| 2. Catálogo | Categorías con filtros, ficha, buscador | Buscar «rímel» trae pestañinas; buscar «P034» abre esa ficha; filtrar y volver de la ficha conserva filtros y posición |
| 3. Portada, kits y ofertas | Portada completa, `/kits`, `/ofertas` | El primer pantallazo dice qué es, dónde y qué hacer en 5 segundos; cada kit muestra contenido y ahorro que suma bien |
| 4. Pedido | Bolsa, modo mayorista, barra, pedido rápido, WhatsApp, envío por ciudad | Probado por debajo, justo en y por encima de $150.000 y $120.000; pegar una lista de 10 referencias arma la bolsa; el mensaje de WhatsApp coincide con la bolsa |
| 5. Servicio y SEO | Mayoristas, envíos y pagos, tienda, contacto, metadatos, schema, sitemap | Validador de datos estructurados sin errores; ninguna página muestra datos bancarios |
| 6. Pulido y pruebas | Movimiento, accesibilidad, rendimiento | **Playwright** en verde a **390, 768 y 1440 px**; **Lighthouse móvil: rendimiento ≥ 85, accesibilidad, buenas prácticas y SEO ≥ 95**; axe sin fallos graves; inspector de la skill de diseño con 0 fallos |
| 7. Publicación | Repo público `St-Alejo/yk-cosmetics`, despliegue en Vercel, README | Sitio en vivo revisado en móvil real; Lighthouse repetido sobre la URL pública |

Un commit por cambio coherente y al cierre de cada fase, con las pruebas en verde.

## 9. Publicación y reglas de git

- Repo público `St-Alejo/yk-cosmetics`, proyecto en Vercel con despliegue por cada push a `main`.
- Autor siempre Steven; sin atribución a asistentes; nunca `--no-verify`; Conventional Commits en español; hook `commit-msg` copiado de `~/.git-template`.
- `.gitignore`: `research/fuentes/` (PDF de 97 MB con datos personales), `node_modules`, `.next`, `.env*`.
- Como el repo es público, se revisa antes del primer push que ningún archivo contenga la cuenta, la cédula ni el nombre de la titular.

## 10. Decisiones

Steven aprobó el plan con las recomendaciones (15-dic-2026). Quedan así:

1. **Precio al detal:** mayor × 1,45, redondeado hacia arriba al múltiplo de $500, marcado como supuesto en la propuesta.
2. **Precios por mayor visibles para todos**, con el interruptor «Compro para mí / Compro para vender» guardado en el navegador.
3. **Fotos en tres niveles** (sección 5). Las ~40 protagonistas se rehacen con Codex imagegen en la fase 3. Higgsfield no se usa sin preguntar.
4. **Las 653 referencias.**
5. **Envío al resto del país:** «se cotiza por WhatsApp».
6. **Nombres de personajes y marcas:** tal como vienen en el catálogo (con tildes y mayúsculas corregidas; el nombre original se guarda en `nombreCatalogo`).
7. **Promoción de Instagram ($30.000):** banner configurable, apagado por defecto; rigen los mínimos de $150.000 y $120.000.
8. **Despliegue de muestra con `noindex`** hasta que la dueña apruebe.
9. **Pendientes de Steven o de la dueña:** el TikTok, el horario del local, fotos autorizadas de clientas y, si existe, el logo en alta o vectorial.

Supuestos añadidos al construir (se señalan en la propuesta):

- Bajo el mínimo mayorista la bolsa cobra precio al detal y dice cuánto falta para el precio por mayor («tu precio actual», como Dumashe).
- Las promociones por cantidad del catálogo (p. ej. «10 mascarillas surtidas por $17.000») se aplican por bloques completos; al detal el precio del bloque sigue la misma regla de 1,45.
