# YK Cosmetics — tienda de maquillaje al detal y por mayor

> Propuesta navegable de tienda online para YK Cosmetics, una distribuidora de maquillaje de Pasto que vende a la clienta final y a la emprendedora que surte su negocio. El catálogo, los precios y el pedido son una simulación: el único canal real es WhatsApp. Publicada con `noindex` hasta que la dueña la apruebe.

**Demo:** https://yk-cosmetics.vercel.app

![Captura](./docs/captura-desktop.png)

## Tipo y objetivo
- **Tipo:** e-commerce con pedido por WhatsApp
- **Rubro:** maquillaje, cuidado facial, brochas y accesorios (653 referencias del catálogo vigente)
- **Idioma:** ES
- **Objetivo del sitio:** vender a dos públicos sin separarlos. Quien compra para sí ve el precio al detal; quien compra para vender cambia a «Compro para vender», ve el precio por mayor en todo el sitio y arma un pedido surtido desde $150.000 ($120.000 desde la segunda compra). La bolsa se convierte en un mensaje de WhatsApp con las referencias, las cantidades y el total.

## Dirección de arte
- **Estilo:** «vitrina de estudio» (R9, `PLAN-R9.md`). Cada referencia sigue siendo un espécimen solo, con su código (S001, P034…) a la vista, porque es el código con el que las clientas ya piden por WhatsApp. Ahora todos están en el mismo estudio: el mismo suelo de porcelana, la misma luz, la misma sombra de contacto (horneada en la foto, `scripts/vitrina.py`) y la misma caja de escala.
- **Paleta** (los dos colores del logo; 70 % porcelana, 20 % tinta, 10 % beso; investigación y contrastes en
  `research/colorimetria.md`):

  | Color | Hex | Uso |
  |---|---|---|
  | fondo / escena | `#FFFBFA` `#F5ECEA` | página y el suelo común de todas las fotos |
  | tinta | `#1C1014` | el texto, la barra de anuncios, las barras de acción y una franja fuerte por página |
  | beso (frambuesa) | `#D81445` | botón principal, oferta, barra del mínimo |
  | beso hondo | `#B00F37` | presionado y texto frambuesa pequeño |
  | rosa claro, rosa | `#FBE6EC` `#F6D7E0` | un campo editorial por página (la escena del labial) |
  | beso claro | `#EF8FAA` | detalles sobre tinta |
  | oro rosa | `#95593F` | solo para «por mayor» |
- **Tipografías:** Fraunces fina de alto contraste (380, opsz 144) en los titulares / Figtree en el texto y la interfaz, con cifras tabulares
- **Decisiones clave:**
  - El beso de glitter del logo es el gesto de la marca: «sella» el botón al agregar y da forma al botón de cita.
  - 450 fotos de estudio generadas a partir de las fotos del catálogo y 197 recortes de la foto real, todas sobre la misma escena; la foto real del catálogo queda a un gesto con «Ver foto real».
  - Sin degradados de fondo y sin líneas finas: el color separa las superficies. Las únicas sombras son las de contacto de las fotos y las de lo que flota (el cajón, el menú, el buscador).

## Stack
- Next.js 16 (App Router, Cache Components, View Transitions) · React 19 · TypeScript · Tailwind CSS 4
- GSAP y Lenis cargados después de la primera pintura; las escenas 3D son secuencias de Blender (Cycles) renderizadas por código (`scripts/blender/`) y pintadas en un lienzo 2D
- Catálogo en JSON extraído del PDF del cliente con Python (`scripts/`)
- Playwright · axe-core · Lighthouse · Vercel

## Funcionalidades
- **Cabecera** de una fila con barra de anuncios (datos reales de la tienda, sin cuentas regresivas), menú desplegable por categoría que se maneja también con el teclado, y en el celular la barra al pulgar con la hoja de categorías.
- **Portada «Tocador»:** cuatro composiciones de productos reales que cambian cada 7 s y se detienen con el puntero, el foco, la pestaña oculta, fuera de vista y con su botón; cada pieza abre su ficha.
- **Catálogo** por categoría y subcategoría con filtros por marca, rango de precio y productos con tonos, más el orden, todo en la URL; al volver de una ficha se conservan los filtros y la posición. Cada baldosa trae «Agregar» y «Ver foto real».
- **Ficha de producto** con galería, lupa en escritorio, visor a pantalla completa (doble toque en el celular), referencia que se copia, tonos, cantidad, precios al detal y por mayor, «Complétalo con» y «Vistos hace poco».
- **Buscador** por nombre, marca o referencia, tolerante a tildes, con foto, referencia y precio en cada sugerencia; vacío, ofrece las categorías y las marcas con más referencias.
- **Modo detal / por mayor** en un botón de la barra: cambia todos los precios sin recargar.
- **Cajón al agregar:** panel lateral en escritorio y hoja corta en el celular, con lo que falta para el precio por mayor y sugerencias para completarlo.
- **Bolsa** guardada en el navegador, con la barra que se llena hasta el mínimo del pedido surtido y el mensaje de WhatsApp listo para enviar.
- **Pedido rápido por referencia** para quien ya conoce el catálogo: escribe una lista como `P034 x 6` o `12 C001` y la pasa a la bolsa.
- **Kits por presupuesto** y surtidos para vender, con la suma real del catálogo, cada uno como una sola foto de grupo.
- **Ofertas** con el precio de antes tachado y la promoción por cantidad.
- **Páginas de servicio:** cómo comprar por mayor (con preguntas frecuentes), envíos y medios de pago, la tienda en Pasto con su esquema de llegada y contacto.
- **SEO:** datos estructurados (Store, Product con dos ofertas, BreadcrumbList, FAQPage), sitemap de 712 URLs, robots e imagen para redes. `noindex` mientras sea propuesta.
- **Movimiento:** titulares por frases y títulos por líneas, cruce entre páginas con la foto de la baldosa que se vuelve la de la ficha, la miniatura que vuela a la bolsa, precios que ruedan al cambiar de detal a mayor, el beso que sella y la barra que se llena. Scroll suave (Lenis) solo en escritorio. Con «reducir movimiento» todo queda quieto y a la vista.
- **Tres escenas de scroll en escritorio**, cada una con su versión quieta para celular, tableta, «reducir movimiento» y sin JS:
  - **«El beso»** (portada): un labial YK de Cycles gira, se destapa y deja la marca del beso (72 fotogramas en un lienzo, 0,65 MB).
  - **«El pedido se llena»** (portada, en la franja en tinta): cuatro productos reales caen en una bolsa YK hecha en HTML, asoman por la boca con su sombra de contacto, y el total pasa el mínimo de $150.000.
  - **«La cosmetiquera»** (`/kits`): un estuche YK de Cycles se abre y de adentro suben los productos del primer kit (48 fotogramas, 0,56 MB).

## Calidad
Medido al cierre de R9 «Vitrina» (`docs/r9/cierre.md`):

- **Playwright** a 390, 768 y 1440 px: 293 pruebas (y 51 que solo corren en uno de los tamaños). Incluyen axe WCAG 2.2 AA sin hallazgos serios en 14 rutas, el buscador abierto, el cajón y el visor, y las tres escenas de scroll, también con «reducir movimiento».
- **Lighthouse móvil**, mediana de 3 vueltas en la URL pública (portada, una categoría, una ficha, kits y la bolsa):
  - rendimiento 99–100;
  - accesibilidad y buenas prácticas 100;
  - LCP 1,1–1,8 s, TBT 35–105 ms y CLS 0.

  El SEO solo baja por el `noindex`; en local, con `YK_INDEXAR=1`, da 100.
- **JS de la primera carga:** 128–138 KB comprimidos por ruta (límite 140). El cajón, el visor, las sugerencias del buscador y el movimiento llegan después, en reposo, y Lenis solo en escritorio.
- **`npm test`:** 69 pruebas unitarias de precios, búsqueda, filtros, kits, la bolsa y el mensaje del pedido.
- **Inspector de diseño:** 13 páginas a 390, 768 y 1440 px, con 6 avisos aceptados y documentados en `docs/r9/cierre.md`.
- **Antes y después de R9:** `docs/r9/antes-despues-1440.jpg` y `-390.jpg`. Los videos del recorrido completo están en `docs/r9/vitrina-final-1440.mp4` y `-390.mp4`.

## Correr en local
```bash
npm install
npm run dev
```

Pruebas: `npm test` y, después de `npm run build`, `npm run test:e2e`. Con `YK_BASE_URL=https://yk-cosmetics.vercel.app` la misma suite corre contra el sitio publicado.

Variables (todas opcionales):
- `NEXT_PUBLIC_SITE_URL`: dirección pública para el sitemap y los datos estructurados. En Vercel, si falta, se usa el dominio de producción del proyecto.
- `YK_INDEXAR=1`: quita el `noindex` cuando la dueña apruebe la propuesta.

Los archivos del cliente (`research/fuentes/`) no se versionan: el PDF del catálogo trae datos personales.

## Capturas
| Móvil | Escritorio |
|---|---|
| ![móvil](./docs/captura-movil.png) | ![escritorio](./docs/captura-desktop.png) |
