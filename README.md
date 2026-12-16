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
- **Estilo:** «catálogo de especímenes». Cada referencia es un espécimen: el producto solo, sobre una baldosa plana de color, con su código (S001, P034…) a la vista, porque es el código con el que las clientas ya piden por WhatsApp.
- **Paleta** (los dos colores del logo y una sola familia rosa, en 60-30-10; investigación y contrastes en
  `research/colorimetria.md`):

  | Color | Hex | Uso |
  |---|---|---|
  | fondo / hueso | `#FFFBFA` `#F7EFED` | página, campos y baldosas de fotos con fondo propio |
  | tinta | `#1C1014` | todo el texto, botones secundarios, franjas oscuras |
  | beso (frambuesa) | `#D81445` | botón principal, oferta, barra del mínimo |
  | beso hondo | `#B00F37` | presionado y texto frambuesa pequeño |
  | rosa claro, rosa | `#FBE6EC` `#F6D7E0` | baldosas de producto en rotación fija (con hueso) y campos de sección |
  | beso claro | `#EF8FAA` | detalles sobre tinta |
  | etiqueta | `#D9989A` | barra de desplazamiento |
- **Tipografías:** Fraunces (títulos) / Figtree (texto e interfaz, con cifras tabulares)
- **Decisiones clave:**
  - El beso de glitter del logo es el gesto de la marca: «sella» el botón al agregar a la bolsa y da forma al botón de cita.
  - 38 fotos de estudio de los productos protagonistas generadas a partir de las fotos del catálogo; el resto usa los recortes del catálogo sobre su baldosa.
  - Sin degradados, sin sombras en reposo y sin líneas finas: el color separa las superficies.

## Stack
- Next.js 16 (App Router, Cache Components, View Transitions) · React 19 · TypeScript · Tailwind CSS 4
- GSAP y Lenis cargados después de la primera pintura; las escenas 3D son secuencias de Blender (Cycles) renderizadas por código (`scripts/blender/`) y pintadas en un lienzo 2D
- Catálogo en JSON extraído del PDF del cliente con Python (`scripts/`)
- Playwright · axe-core · Lighthouse · Vercel

## Funcionalidades
- **Catálogo** por categoría y subcategoría con filtros por marca, rango de precio y productos con tonos, más el orden, todo en la URL; al volver de una ficha se conservan los filtros y la posición.
- **Ficha de producto** con galería, referencia que se copia, tonos, cantidad y precios al detal y por mayor.
- **Buscador** por nombre, marca o referencia, tolerante a tildes.
- **Modo detal / por mayor** en un botón de la barra: cambia todos los precios sin recargar.
- **Bolsa** guardada en el navegador, con la barra que se llena hasta el mínimo del pedido surtido y el mensaje de WhatsApp listo para enviar.
- **Pedido rápido por referencia** para quien ya conoce el catálogo: escribe una lista como `P034 x 6` o `12 C001` y la pasa a la bolsa.
- **Kits por presupuesto** y surtidos para vender, con la suma real del catálogo.
- **Ofertas** con el precio de antes tachado y la promoción por cantidad.
- **Páginas de servicio:** cómo comprar por mayor (con preguntas frecuentes), envíos y medios de pago, la tienda en Pasto con su esquema de llegada y contacto.
- **SEO:** datos estructurados (Store, Product con dos ofertas, BreadcrumbList, FAQPage), sitemap de 712 URLs, robots e imagen para redes. `noindex` mientras sea propuesta.
- **Movimiento:** titulares por frases y títulos por líneas, cruce entre páginas con la foto de la baldosa que se vuelve la de la ficha, la miniatura que vuela a la bolsa, precios que ruedan al cambiar de detal a mayor, el beso que sella y la barra que se llena. Scroll suave (Lenis) solo en escritorio. Con «reducir movimiento» todo queda quieto y a la vista.
- **Tres escenas de scroll en escritorio**, cada una con su versión quieta para celular, tableta, «reducir movimiento» y sin JS:
  - **«El beso»** (portada): un labial YK de Cycles gira, se destapa y deja la marca del beso (72 fotogramas en un lienzo, 0,65 MB).
  - **«El pedido se llena»** (portada): cuatro productos reales caen en una bolsa YK hecha en HTML y el total pasa el mínimo de $150.000.
  - **«La cosmetiquera»** (`/kits`): un estuche YK de Cycles se abre y de adentro suben los productos del primer kit (48 fotogramas, 0,56 MB).

## Calidad
- Playwright a 390, 768 y 1440 px: 189 pruebas (más 33 de escritorio que se omiten en tableta y celular), con axe WCAG 2.2 AA sin hallazgos serios en 13 rutas, y las tres escenas de scroll probadas al recorrerlas, con «reducir movimiento» y en celular y tableta, donde no se descarga ninguna secuencia.
- Lighthouse, mediana de 3 corridas en la URL pública (portada, mayoristas, una categoría, una ficha y kits): rendimiento móvil 98–99 y escritorio 100, accesibilidad y buenas prácticas 100, CLS 0. El SEO da 69 solo por el `noindex`; en local, con `YK_INDEXAR=1`, da 100.
- JS de la primera carga: 127–132 KB comprimidos por ruta. El movimiento llega después, en reposo, y Lenis solo en escritorio.
- `npm test`: 56 pruebas unitarias de precios, búsqueda, filtros, kits y el mensaje del pedido.
- Inspector de diseño: 0 FAIL en 13 páginas a 390, 768 y 1440 px. La tabla antes/después del rediseño está en `PLAN-REDISENO.md` (sección 12) y la hoja de capturas en `docs/rediseno/`.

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
