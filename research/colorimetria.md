# Colorimetría de YK Cosmetics (R8-B)

Investigación breve para pasar de las baldosas pastel (rosa, lila, menta, cielo, crema) a los colores
del logo. Medido el 16-dic-2026.

## 1. Lo que dice el logo

`public/marca/yk-logo.svg` usa exactamente dos colores planos:

| Color | Hex | Dónde |
|---|---|---|
| Frambuesa | `#D81445` | el beso |
| Negro ciruela | `#1C1014` | las letras «yk» |

La brillantina (`yk-glitter.webp`) es el mismo frambuesa con luces rosadas. No hay lila, menta ni
cielo en ninguna pieza de la marca: salieron del catálogo en PDF, no del logo.

## 2. Tiendas de cosmética con rojo o frambuesa

Colores leídos de la página de inicio de cada marca con la extracción de marca de Firecrawl
(`branding/extract`), más fichas públicas de colores. Solo enlaces: no se guarda ni se publica nada
de estas marcas.

| Marca | Fondo | Texto | Acento (botón o enlace) | Cómo reparte | Fuente |
|---|---|---|---|---|---|
| Vogue Cosméticos (Colombia) | `#FFFFFF` | `#000000` | `#F01E6A` fucsia; secundario negro `#000000` | Blanco casi todo, negro para textos y botón secundario, fucsia solo en el botón principal y los enlaces. Esquinas rectas. | https://www.cosmeticosvogue.com.co/ · https://brandfetch.com/cosmeticosvogue.com.co |
| Rare Beauty | `#FDFBF8` blanco cálido | `#000914` | `#6F0936` / `#802549` vino | Fondo crema muy claro, texto casi negro, un solo vino para enlaces y marca. | https://www.rarebeauty.com/ · https://www.rainbrand.com/brand-guidelines/rare-beauty/ |
| Benefit | `#FCCAD9` rosa | `#000000` | `#FF0064` fucsia | Rosa como campo de color, negro para el texto, fucsia para lo que se toca. | https://www.benefitcosmetics.com/en-us · https://www.brandcolorcode.com/benefit-cosmetics |
| Revlon | `#FFFFFF` | `#212529` | rojo del logotipo; en la web, botones claros `#FAF5F5` | El rojo vive en el logotipo y las campañas; la interfaz es blanca y casi negra. | https://www.revlon.com/en/us/ · https://logos-world.net/revlon-logo/ |
| Glossier | `#FFFFFF` | `#000000` | rosa de marca `#F8D6CD`; botón azul `#0600FF` en la web actual | Un rosa pálido de marca con letras negras; el acento de la web es otro color. | https://www.glossier.com/ · https://colorarchive.org/brands/glossier/ |
| M·A·C | `#FFFFFF` | `#000000` | negro y blanco; el color lo ponen los productos | Interfaz en blanco y negro para que las fotos de los tonos manden. | https://www.maccosmetics.com/ · https://www.brandcolorcode.com/mac-cosmetics |

Lo que se repite:

- **Fondo claro y casi blanco** en todas; el rosa, cuando aparece, es un campo de color, no el fondo
  de todo.
- **Texto casi negro**, nunca gris claro. Rare Beauty y Revlon usan negros con un poco de color
  (`#000914`, `#212529`), como el ciruela del logo de YK.
- **Un solo acento saturado** para lo que se toca (Vogue, Benefit, Rare Beauty). Ninguna mezcla
  varios pasteles en la interfaz: el color de los productos ya pone la variedad.
- **Esquinas rectas y sin sombras** en botones y campos (Vogue, Rare Beauty, Glossier, M·A·C).

## 3. Regla 60-30-10

Nielsen Norman Group: 60 % para el color dominante, 30 % para el secundario y 10 % para el acento,
con dominante y secundario neutros y el acento reservado para lo que más debe resaltar, como la
llamada principal (https://www.nngroup.com/articles/color-enhance-design/). UX Planet lo aplica igual
a interfaces (https://uxplanet.org/the-60-30-10-rule-a-foolproof-way-to-choose-colors-for-your-ui-design-d15625e56d25).

## 4. Paleta de YK

| Papel | Token | Hex | Uso |
|---|---|---|---|
| 60 % fondo | `fondo` | `#FFFBFA` | fondo de todas las páginas |
| 60 % campo | `fondo-hondo` / `hueso` | `#F5ECEA` / `#F7EFED` | campos, controles, paneles, baldosas de foto de nivel 2 |
| 30 % tinta | `tinta` | `#1C1014` | textos, cabecera, pie, franjas oscuras, botones secundarios |
| 10 % acento | `beso` | `#D81445` | botón principal, precio en oferta, enlace activo, sello |
| acento presionado | `beso-hondo` | `#B00F37` | hover y presionado del botón principal; texto frambuesa pequeño |
| familia rosa 1 | `rosa-claro` | `#FBE6EC` | baldosas, chips |
| familia rosa 2 | `rosa` | `#F6D7E0` | baldosas, fondos de sección, selección de texto |
| familia rosa 3 | `beso-claro` | `#EF8FAA` | detalles sobre fondo oscuro (franjas en tinta) |

Se van lila `#E7D9F6`, menta `#E4F7E3` y cielo `#DAE8F5`. Las baldosas rotan entre rosa claro, rosa y
hueso, así la rejilla sigue alternando pero dentro de la familia del logo.

## 5. Contraste (WCAG 2.2)

Calculado con la fórmula de luminancia relativa de WCAG. AA pide 4,5:1 para texto normal y 3:1 para
texto grande (≥ 24 px, o ≥ 18,7 px en negrita) y para controles.

| Texto | Fondo | Contraste | Resultado |
|---|---|---|---|
| tinta `#1C1014` | fondo `#FFFBFA` | 18,02 | AAA |
| tinta | hueso `#F7EFED` | 16,34 | AAA |
| tinta | rosa claro `#FBE6EC` | 15,55 | AAA |
| tinta | rosa `#F6D7E0` | 13,86 | AAA |
| tinta | rosa 3 `#EF8FAA` | 8,10 | AAA |
| tinta suave `#5C4A51` | fondo | 8,00 | AAA |
| tinta suave | hueso | 7,25 | AAA |
| tinta suave | rosa claro | 6,91 | AA |
| tinta suave | rosa | 6,15 | AA |
| blanco | frambuesa `#D81445` | 5,11 | AA (botón principal) |
| blanco | frambuesa honda `#B00F37` | 7,07 | AAA (hover) |
| fondo | tinta | 18,02 | AAA (cabecera, pie, franjas) |
| rosa 3 | tinta | 8,10 | AAA |
| frambuesa | fondo | 4,98 | AA (precio en oferta, enlaces) |
| frambuesa | hueso | 4,51 | AA |
| frambuesa | rosa claro | 4,29 | solo texto grande o controles |
| frambuesa | rosa | 3,83 | solo texto grande o controles |
| frambuesa honda | fondo | 6,88 | AA |
| frambuesa honda | rosa | 5,29 | AA |
| frambuesa | tinta | 3,62 | solo texto grande o controles |

Reglas que salen de la tabla:

- El texto frambuesa normal va sobre fondo u hueso. Sobre rosa o rosa claro se usa `beso-hondo`.
- Sobre tinta, el acento de texto es `beso-claro` (8,1), no el frambuesa (3,6).
- El botón principal es frambuesa con texto blanco (5,1) y pasa a `beso-hondo` al presionarlo.

## 6. El «brillo» sin degradado

El plan pedía un degradado frambuesa→rosa muy contenido para el sello y las ofertas. La casa no usa
degradados (ni en fondos, ni en botones, ni en texto), así que el brillo se consigue con el salto entre dos
planos: el sello y la etiqueta de oferta en frambuesa plano sobre un campo rosa claro u hueso. El contraste
entre los dos (4,3:1) se ve como luz sin pintar una transición; la frambuesa sigue siendo el único color
fuerte de la página.

## 7. Escenas 3D

- La cosmetiquera de /kits estaba compuesta sobre el lila del campo (`#E7D9F6`). Los 48 PNG con
  transparencia de Blender siguen en `assets/render/cosmetiquera/`, así que se recomponen sobre el rosa
  claro con `scripts/fotogramas.py cosmetiquera FBE6EC` sin volver a renderizar.
- El labial de la portada ya estaba sobre rosa `#F6D7E0`, que sigue en la paleta: no cambia.
