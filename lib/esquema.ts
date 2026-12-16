/**
 * Datos estructurados (schema.org en JSON-LD, PLAN §6): la tienda, las fichas, las migas y las
 * preguntas de mayoristas. Solo datos públicos: dirección, teléfono y precios del catálogo.
 * Los datos de pago no se publican en ninguna parte.
 */
import type { Producto } from "./catalogo.ts";
import { DIRECCION, INSTAGRAM, TELEFONO } from "./contacto.ts";
import { MINIMO_PRIMERA_COMPRA, formatoCOP } from "./precios.ts";
import { SITIO, urlAbsoluta } from "./sitio.ts";

type Esquema = Record<string, unknown>;

const ID_TIENDA = `${SITIO}/#tienda`;
const TELEFONO_E164 = `+57 ${TELEFONO}`;

function direccion(calle: string): Esquema {
  return {
    "@type": "PostalAddress",
    streetAddress: `${calle}, ${DIRECCION.barrio}`,
    addressLocality: DIRECCION.ciudad,
    addressRegion: DIRECCION.departamento,
    addressCountry: DIRECCION.pais,
  };
}

/** El local de Barrio Obrero, con la bodega como departamento. Sin horario: está pendiente. */
export function esquemaTienda(rangoPrecios: { min: number; max: number }): Esquema {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": ID_TIENDA,
    name: "YK Cosmetics",
    description:
      "Maquillaje, cuidado facial, brochas y accesorios por mayor y al detal en el Barrio Obrero de Pasto, con envíos a toda Colombia.",
    url: urlAbsoluta("/"),
    image: urlAbsoluta("/opengraph-image.png"),
    logo: urlAbsoluta("/marca/yk-logo.svg"),
    telephone: TELEFONO_E164,
    address: direccion(DIRECCION.local),
    hasMap: urlAbsoluta("/tienda-pasto"),
    areaServed: { "@type": "Country", name: "Colombia" },
    currenciesAccepted: "COP",
    paymentAccepted: "Transferencia bancaria, Nequi, efectivo contra entrega en Pasto",
    priceRange: `${formatoCOP(rangoPrecios.min)} - ${formatoCOP(rangoPrecios.max)}`,
    sameAs: [INSTAGRAM],
    department: [
      {
        "@type": "Store",
        name: "YK Cosmetics, bodega",
        telephone: TELEFONO_E164,
        address: direccion(DIRECCION.bodega),
      },
    ],
  };
}

/** Migas de pan con URLs absolutas. */
export function esquemaMigas(pasos: { nombre: string; href: string }[]): Esquema {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: pasos.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.nombre,
      item: urlAbsoluta(p.href),
    })),
  };
}

/**
 * La ficha como Product con dos ofertas: el precio al detal, que paga cualquiera, y el precio
 * por mayor, que rige cuando el pedido surtido llega al mínimo de la primera compra.
 */
export function esquemaProducto(p: Producto, categoria: string, fotos: string[]): Esquema {
  const url = urlAbsoluta(`/producto/${p.slug}`);
  const oferta = (precio: number, extra: Esquema = {}): Esquema => ({
    "@type": "Offer",
    url,
    price: precio,
    priceCurrency: "COP",
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": ID_TIENDA },
    ...extra,
  });
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nombre,
    sku: p.ref,
    url,
    category: categoria,
    ...(fotos.length ? { image: fotos.map((f) => urlAbsoluta(f)) } : {}),
    ...(p.descripcion ? { description: p.descripcion } : {}),
    ...(p.marca ? { brand: { "@type": "Brand", name: p.marca } } : {}),
    offers: [
      oferta(p.precioDetal),
      oferta(p.precioMayor, {
        name: "Precio por mayor",
        eligibleTransactionVolume: {
          "@type": "PriceSpecification",
          minPrice: MINIMO_PRIMERA_COMPRA,
          priceCurrency: "COP",
        },
      }),
    ],
  };
}

export function esquemaPreguntas(preguntas: { pregunta: string; respuesta: string }[]): Esquema {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preguntas.map((q) => ({
      "@type": "Question",
      name: q.pregunta,
      acceptedAnswer: { "@type": "Answer", text: q.respuesta },
    })),
  };
}

/** JSON listo para un <script type="application/ld+json">, sin `<` que pueda cerrar la etiqueta. */
export function serializar(e: Esquema): string {
  return JSON.stringify(e).replace(/</g, "\\u003c");
}
