# Referentes para la tienda web de YK Cosmetics

Fecha de la investigación: 2026-12-15. Alcance: solo investigación, no se construyó nada.

**Cómo leer este informe**

- **[V]** = verificado hoy leyendo la página (scrape de Firecrawl: texto, metadatos y enlaces).
- **[NV]** = no verificado en esta sesión; viene de conocimiento previo del sitio o de un resultado de búsqueda. Confirmar a ojo antes de tomarlo como hecho.
- Límite importante: el scrape devuelve texto y metadatos, **no la apariencia**. Todo lo que se dice sobre tipografía, color, fotografía y movimiento es [NV] salvo que se indique lo contrario. Conviene abrir cada sitio en el móvil antes de decidir la dirección visual.
- Los precios y umbrales de terceros son los publicados el día de la consulta (temporada navideña) y cambian.
- Se copia la **estrategia**, nunca fotos, textos ni marcas.

---

## 1. Retail colombiano

### Aruma — https://www.aruma.co (portada y listado `/maquillaje` leídos)

- [V] Barra superior con el umbral de envío gratis (desde $120.000, con T&C) visible en todas las páginas: el umbral es parte de la navegación, no un banner de campaña.
- [V] Bloque de "términos más buscados" (Sheglam, kits, Essence, Beauty Creations...) como atajos: la portada enseña lo que la gente ya busca en lugar de adivinar.
- [V] Sección de productos "virales en TikTok" y kits de regalo en portada; botón de WhatsApp y localizador de tiendas físicas siempre a mano.
- [V] SEO: URLs limpias en español — categoría `/maquillaje`, producto `/{tipo}-{marca}-{nombre}/p` (p. ej. `/rubor-sheglam-color-bloom-liquid-blush-matte-finish/p`). El slug empieza por el tipo de producto en español, que es lo que la gente escribe. Título `Categoría | Marca` y metadescripción propia por categoría.
- [V] Listado con filtros por categoría y por rango de precio.
- [NV] Visual: fucsia/rosa saturado, mucha densidad de banners; funciona como supermercado, pero es justo el aspecto "plantilla VTEX" que YK no debería imitar.

### Cromantic — https://www.cromantic.com (portada leída)

- [V] Se define en una frase ("supermercado de belleza") y lo repite en título y metadescripción: posicionamiento claro antes que eslogan bonito.
- [V] Franja de beneficios bajo el hero: envío gratis desde un monto, devoluciones gratis, pago a cuotas sin interés con Addi, asesoría de expertos por WhatsApp.
- [V] Carruseles separados de "tendencia en TikTok", "más vendidos" y "nuevos"; kits y sets de regalo de temporada con nombre propio.
- [V] Localizador de tiendas físicas en la navegación (refuerza SEO local y confianza).
- [NV] Visual: color de marca vino/morado (`theme-color #791c5b` sí verificado en metadatos), precios tachados y sellos de % de descuento muy presentes.

---

## 2. Referentes internacionales

### Sephora — https://www.sephora.com (portada leída; ficha y listado [NV])

- [V] Portada organizada por **intención de compra**, no por catálogo: "regalos por menos de $50", "value sets" (más por menos), novedades, más vendidos.
- [V] Programa de puntos (Beauty Insider) y envío gratis al iniciar sesión: el beneficio empuja el registro.
- [V] Muestras gratis y códigos de descuento por categoría como palancas recurrentes.
- [NV] Ficha: selector de tono con muestras de color agrupadas por familia, nombre del tono al pasar el dedo, reseñas con filtros (tipo de piel, tono) y fotos de clientas, "me encanta" como contador social.
- [NV] SEO: URL de producto con slug + ID, breadcrumbs y datos estructurados de producto con valoración.

### Glossier — https://www.glossier.com (portada y ficha de Cloud Paint leídas)

- [V] Reseñas como dato duro junto al nombre: 4,5 estrellas sobre 6.760 reseñas en la ficha.
- [V] Texto alternativo de imagen **por tono**: describe el color en palabras ("un durazno suave") y nombra a la modelo que lo lleva. Sirve a accesibilidad, a SEO de imágenes y a quien no distingue el tono en pantalla.
- [V] Cada producto tiene su **dúo** y su **kit** (Cloud Paint Duo, The Cheek Kit, The Lip Kit, "The No-Makeup Makeup Kit"): el bundle se nombra por resultado, no por contenido.
- [V] Una sola campaña en portada (rebaja de fragancias 20%) en vez de diez banners compitiendo.
- [V] SEO: `/products/{nombre}` corto, metadescripción que explica textura y acabado, metadatos de precio y disponibilidad.
- [NV] Visual: mucho blanco, rosa pálido como acento, tipografía sans propia, fotos de piel real con brillo y sin retoque pesado; el producto se muestra aplicado, no solo el envase.

### Rare Beauty — https://www.rarebeauty.com (portada y ficha de Soft Pinch Liquid Blush leídas)

- [V] Cada tono tiene **tres imágenes fijas**: envase, cuadrícula del tono aplicado en modelos de distintos tonos de piel, y muestra (swatch) sobre fondo. Es el patrón más copiable para una tienda con muchos tonos.
- [V] En el listado, cada tarjeta muestra los tonos con muestras de color; 16 tonos en la ficha, separados por acabado (mate / luminoso).
- [V] Título SEO = nombre + beneficio buscable ("Soft Pinch Liquid Blush | Long-Lasting Dewy & Matte Blushes"), no solo el nombre comercial.
- [V] Prueba social con hashtag propio (#RareRoutine) y cifras de prueba de consumo en la ficha; versión **mini** del superventas a menor precio como puerta de entrada.
- [V] Propósito visible (1% de ventas a salud mental) en portada y ficha.
- [NV] Visual: paleta de tonos piel y rosados apagados, tipografía redondeada, mucho aire; sensación calmada, nada de urgencia.

### Fenty Beauty — https://fentybeauty.com (portada leída)

- [V] Herramienta "encuentra tu tono" destacada en portada: reduce la duda principal al comprar base o corrector sin probar.
- [V] Envío y devoluciones gratis a cambio de crear cuenta (capta datos sin descuento directo).
- [V] Colección de temporada con sets de 3-4 piezas (labiales, minis) como protagonista.
- [NV] Visual: fotografía de alto contraste con pieles muy diversas, tipografía condensada en mayúsculas, vídeo corto en el hero. Lo copiable es la **diversidad de pieles en las fotos de tono**, muy relevante para el público de Nariño.

### e.l.f. Cosmetics — https://www.elfcosmetics.com (portada leída; listado y ficha dieron 404, [NV])

- Es el referente más cercano a YK por precio: su propia portada destaca que la mayoría de productos cuesta menos de $10 USD.
- [V] **Dos umbrales escalonados**: regalo desde $35 y envío gratis desde $50. El primero es alcanzable y el segundo sube el ticket.
- [V] "Caja misteriosa": productos por valor de hasta $79 por $20. Bundle sorpresa que además mueve inventario lento.
- [V] El precio va en la tarjeta junto a una promesa de una línea ("corrector de cobertura total, $8"). Precio bajo comunicado como ventaja, no como disculpa.
- [NV] Ficha con comparación "se parece a..." (dupes), reseñas con fotos, vídeos estilo TikTok; visual con negro + colores planos fuertes y humor en los textos.

---

## 3. Tiendas destacadas por su diseño

Ninguna fue comprobada hoy en Awwwards ni en el showcase de Shopify; se eligieron por ser referentes habituales de DTC de belleza. Lo visual es [NV].

### Merit — https://www.meritbeauty.com (portada leída)

- [V] Catálogo corto y curado como argumento ("antídoto contra la saturación"). YK tiene catálogo amplio, pero puede aplicar la idea en portada: mostrar 8-12 "esenciales" y dejar el resto al catálogo.
- [V] Regalo en el primer pedido (bolsa reutilizable): incentivo sin bajar precio.
- [V] Sets curados y opción de envoltorio de regalo.
- [NV] Visual: beige, dorado y serif elegante; fotos tipo editorial con sombras duras. Demuestra que pocos colores bien elegidos se ven más caros que muchos.

### Rhode — https://www.rhodeskin.com (portada leída)

- [V] Valoración en estrellas visible en cada tarjeta del listado (4,3 a 5,0), incluso en sets.
- [V] Escalera de sets: mini set de entrada ($46), set medio ($65-$86), kit completo ($117). Tres escalones de precio para el mismo deseo.
- [V] Tienda de temporada como página propia ("Holiday Shop") en vez de llenar la portada de banners.
- [NV] Visual: gris cálido, tipografía en minúsculas, primeros planos macro de texturas (cremas, brillos); casi sin texto.

### Tower 28 — https://www.tower28beauty.com (portada leída)

- [V] Un problema concreto como posicionamiento (piel sensible) repetido en título, descripción y portada.
- [V] Navegación de maquillaje por zona (rostro, labios, ojos, mejillas) y corrector con muchos tonos pensado para distintas pieles.
- [V] Usa una app de bundles en Shopify (detectada en metadatos): "arma tu combo" como función, no como producto fijo.
- [NV] Visual: naranja y morado planos, estética playera de los 90, ilustración y stickers. Es el mejor ejemplo de marca económica con personalidad que no parece plantilla.

---

## 4. Mayoristas colombianos con tienda online

### Dumashe Mayorista — https://mayorista.dumashe.com (portada y ficha leídas) — el más útil para YK

- [V] **Tabla de tres precios en cada tarjeta y cada ficha**: Mayorista (desde 1 unidad surtida), Gran Mayorista (pedido > $200.000), Distribuidor (pedido > $500.000). Ejemplo real: rubor a $5.000 / $4.000 / $3.500.
- [V] El escalón depende del **total del pedido surtido**, no de unidades por referencia: la emprendedora puede mezclar productos, que es como realmente compra.
- [V] Marca "tu precio actual" sobre el escalón que aplica según el carrito, bajo el título "compra más y paga menos".
- [V] Envío gratis desde $500.000 (paquetes de 1-2 kg), transportadoras nombradas (Coordinadora, Inter Rapidísimo), tiempos de 1-4 días hábiles y ciudad de despacho declarada.
- [V] Medios de pago con sus condiciones a la vista (transferencia, Addi y Sistecrédito con recargo, contraentrega solo local y con mínimo).
- [V] Política de higiene clara: sin cambios de producto abierto; averías se reportan en 48 horas con fotos. Referencia (SKU) visible en la ficha.
- A evitar de este sitio: [V] la descripción de la ficha del rubor era la de una mascarilla de retinol (texto copiado de otro producto), reseñas vacías ("sé el primero") y exceso de emojis en los encabezados.

### LC Beauty — https://www.lcbeautycolombia.com (portada leída)

- [V] **La referencia va dentro del nombre del producto** ("Base líquida Velvet Long Wear ... REF:Lac50214") y la URL es la referencia (`/products/lac50214`). Permite pedir por código, que es como hablan los mayoristas por WhatsApp.
- [V] El carrito muestra el total estimado junto a la regla: mínimo $300.000 y 3% de descuento sobre $3.000.000.
- [V] Título y descripción orientados a búsqueda: "Importador y Mayorista de Maquillaje en Colombia", con ciudades de atención nombradas.
- [NV] Canal fuerte en TikTok/Instagram con mensaje de precio de entrada ("productos desde $1.000").
- A evitar: [V] la URL solo con el código no ayuda al SEO; mejor `tipo-marca-nombre-ref`.

### Kroma Space — https://kromaspace.com (portada leída)

- [V] Título exacto de búsqueda local: "Maquillaje al por mayor en Bogotá | Mayoristas de maquillaje". Es la plantilla para "…en Pasto".
- [V] Franja de tres reglas con icono: envío gratis desde $1.000.000, descuento desde $500.000, entrega el mismo día en la ciudad si se pide antes del mediodía.
- [V] Preguntas frecuentes en portada que responden lo que frena la compra: ¿los precios web valen al detal?, ¿cuál es el mínimo? (mínimo $100.000 por pedido, sin importar unidades por producto).
- [V] Dos llamadas a la acción: "Visitar tienda" y "Quiero ser mayorista" (abre WhatsApp con mensaje prellenado que indica de dónde viene la persona).
- [V] Testimonios de emprendedoras y mensaje "te ayudamos a emprender".

### Trendy Shop (página de mayoristas) — https://www.maquillajetrendyshop.com/mayoristas (leída)

- [V] Tres catálogos descargables separados (detal, emprendedor, distribuidor) más un **Excel cotizador**: la mayorista arma el pedido offline y lo envía.
- [V] Registro mayorista con dos caminos (persona natural / empresa) y un tutorial "¿cómo hacer tu compra mayorista?".
- [V] Argumentos de confianza legales: productos originales, registro Invima, factura. También pide a las distribuidoras respetar el precio al detal.

### Contexto local en Pasto (solo resultados de búsqueda, [NV])

- Para "maquillaje al por mayor Pasto Nariño" los primeros resultados son perfiles de Instagram y TikTok de bodegas locales; solo apareció una tienda con sitio web propio (surtibelleza.com.co). Hay espacio real para posicionar una web bien hecha.
- TikTok tiene una página de descubrimiento "tiendas de maquillaje Pasto": la búsqueda local también ocurre allí.

---

## 5. Cierre

### (a) Patrón → de quién → cómo adaptarlo a YK

| Patrón | De quién | Cómo adaptarlo a YK |
|---|---|---|
| Precio por escalones según total del pedido surtido | Dumashe | Dos o tres precios por producto (detal / mayor / distribuidor) con montos de corte definidos por el cliente; la tarjeta marca cuál aplica según el carrito |
| Barra "te faltan $X para precio mayorista / envío gratis" | Dumashe, e.l.f., Aruma | Barra de progreso fija en el carrito; es la palanca principal con tickets de $2.000-$25.000 |
| Umbrales escalonados (regalo primero, envío después) | e.l.f. | Detalle pequeño al primer umbral, precio mayorista al segundo; no prometer envío gratis sin revisar el costo real desde Pasto |
| Referencia visible y pedido por código | LC Beauty | Código corto en tarjeta, ficha y mensaje de WhatsApp; buscador que acepte códigos; "pedido rápido" pegando lista de códigos y cantidades |
| Carrito que termina en WhatsApp con mensaje prellenado | Kroma Space | El carrito genera el pedido completo (ref, tono, cantidad, subtotal, nivel de precio) listo para enviar; no hace falta pasarela de pago |
| Tres imágenes por tono: envase, aplicado, muestra | Rare Beauty | Fotos propias con el celular y luz natural; para referencias baratas basta envase + muestra en el brazo |
| Muestras de color en la tarjeta del listado | Rare Beauty, Sephora | Círculos de color con el nombre o número del tono; mostrar "agotado" por tono |
| Texto alternativo que describe el tono | Glossier | "Tinta de labios tono 03, rojo cereza" en cada imagen |
| Kits nombrados por resultado y escalera de precios | Glossier, Rhode | "Kit primer surtido $100.000", "Kit labios x12", "Kit para emprender"; uno barato, uno medio, uno grande |
| Caja sorpresa | e.l.f. | Caja surtida a precio cerrado para rotar inventario lento |
| Franja de reglas en tres iconos | Kroma Space, Cromantic | Mínimo de compra, ciudades de envío, tiempos de despacho; siempre con números |
| Preguntas frecuentes de mayorista en portada | Kroma Space | Mínimo, mezcla de referencias, pagos, envíos a municipios de Nariño, cambios |
| Página "Quiero ser mayorista" + catálogo descargable | Trendy, Kroma Space | Página propia con las reglas, catálogo PDF y lista de precios; sin registro obligatorio |
| Sección "viral en TikTok" y más buscados | Aruma, Cromantic | Fila en portada con lo que más se pide por WhatsApp esa semana; enlazar los vídeos propios |
| Estrellas y número de reseñas en la tarjeta | Rhode, Glossier | Empezar con reseñas reales de clientas (capturas de WhatsApp con permiso); no mostrar el módulo vacío |
| Slug con tipo de producto en español | Aruma | `/tintas-de-labios/tinta-marca-nombre-ref` y categorías `/pestaninas`, `/labiales` |
| Título con beneficio buscable y ciudad | Rare Beauty, Kroma Space | "Pestañina a prueba de agua por mayor y detal | YK Cosmetics Pasto" |
| Tienda física y ciudad en la navegación | Cromantic, Aruma | Dirección, horario y mapa; ficha de Google Business enlazada |
| Paleta corta y personalidad propia | Tower 28, Merit | Dos colores de marca y uno de acento, una tipografía con carácter para títulos; nada de fucsia genérico con degradados |

### (b) Palabras clave para Colombia / Pasto

Sin datos de volumen (no se consultó ninguna herramienta de palabras clave); la selección se basa en los títulos que usan los competidores y en lo que devuelve la búsqueda. Validar con Google Keyword Planner o Search Console antes de priorizar.

| Palabra clave | Intención | Dónde usarla |
|---|---|---|
| maquillaje al por mayor Pasto | Transaccional local, mayorista | Título de portada y página mayorista |
| maquillaje por mayor Colombia | Transaccional nacional | Página mayorista, sección de envíos |
| tienda de maquillaje en Pasto | Local, detal ("cerca de mí") | Portada, página de contacto, Google Business |
| distribuidora de maquillaje Nariño | Local/regional, mayorista | Página mayorista; mencionar Ipiales, Tumaco, Túquerres |
| maquillaje económico por mayor | Transaccional, sensible al precio | Categorías y kits |
| maquillaje para emprender / surtido para negocio | Comercial, quien inicia negocio | Kits de emprendimiento y preguntas frecuentes |
| pestañina por mayor (y "pestañina a prueba de agua") | Producto; "pestañina" es el término colombiano, no "rímel" | Categoría y fichas |
| tintas de labios por mayor | Producto de tendencia | Categoría y fichas |
| labiales mate por mayor / brillos labiales por mayor | Producto | Categorías |
| catálogo de maquillaje por mayor precios | Informativa-comercial, compara proveedores | Página de catálogo descargable |

SEO técnico mínimo: datos estructurados de tipo Product (precio en COP, disponibilidad) y LocalBusiness (dirección, horario, teléfono del negocio), título y descripción únicos por página, sitemap, y ficha de Google Business con las mismas fotos y categorías.

### (c) Qué evitar

- **Parecer plantilla**: carrusel de banners en el hero, degradados rosa-morado, iconos genéricos, emojis en los encabezados y fotos de proveedor con marca de agua o fondos distintos en cada producto.
- **Ocultar las reglas**: no decir el mínimo de compra, los montos de corte o el costo de envío hasta el final. Los mayoristas que mejor funcionan lo ponen arriba y con números.
- **Obligar a registrarse** para ver precios mayoristas. El público compra por WhatsApp; la fricción lo devuelve a Instagram.
- **Descripciones copiadas o equivocadas** (visto en un referente: ficha de rubor con texto de mascarilla) y módulos de reseñas vacíos.
- **Urgencia falsa**: contadores, "quedan 2" inventados o descuentos tachados que nunca existieron. Además de mala práctica, choca con las normas de protección al consumidor.
- **Afirmaciones sin respaldo**: "original", "hipoalergénico", "registro Invima" solo si el producto lo tiene y se puede mostrar.
- **Prometer envío gratis** copiando umbrales de tiendas de Bogotá o Cali sin calcular el flete real desde Pasto.
- **URLs solo con códigos** o con parámetros; y páginas de tono duplicadas sin canónica.
- **Pensar primero en escritorio**: el tráfico llegará de TikTok, Instagram y WhatsApp, casi todo desde el celular y con datos móviles; imágenes pesadas y vídeos con reproducción automática lo arruinan.
- **Copiar activos** de los referentes (fotos, textos, nombres de kits, tipografías con licencia).

---

## Fuentes consultadas

Leídas hoy: https://www.aruma.co/ · https://www.aruma.co/maquillaje · https://www.cromantic.com/ · https://www.sephora.com/ · https://www.glossier.com/ · https://www.glossier.com/products/cloud-paint · https://www.rarebeauty.com/ · https://www.rarebeauty.com/products/soft-pinch-liquid-blush · https://fentybeauty.com/ · https://www.elfcosmetics.com/ · https://www.meritbeauty.com/ · https://www.rhodeskin.com/ · https://www.tower28beauty.com/ · https://mayorista.dumashe.com/ · https://mayorista.dumashe.com/products/rubor-compacto-blush-powder-miss-fon · https://www.lcbeautycolombia.com/ · https://kromaspace.com/ · https://www.maquillajetrendyshop.com/mayoristas

Solo como resultado de búsqueda (no abiertas): https://ateneaprofesional.com/pages/maquillaje-al-por-mayor · https://dreamoncosmetics.com/pages/catalogos · https://cocopinkstore.com/ · https://surtibelleza.com.co/

No se pudo leer: listado y ficha de e.l.f. (las URLs probadas devolvieron 404); fichas y listados de Sephora, Fenty, Aruma y Cromantic no se abrieron.
