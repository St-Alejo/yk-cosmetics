/**
 * Textos de servicio que comparten varias páginas y sus datos estructurados: los pasos del
 * pedido por mayor, las preguntas frecuentes y los medios de pago (en genérico, PLAN §1.1).
 */
import { TELEFONO } from "./contacto.ts";
import { DOMICILIO_PASTO, MARGEN_DETAL_POR_CIEN, MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "./precios.ts";

const GANANCIA = `${MARGEN_DETAL_POR_CIEN - 100} %`;

export const PASOS_MAYOR = [
  {
    titulo: "Elige lo que vas a surtir",
    texto: "Pon «Compro para vender» arriba y el catálogo te muestra el precio por mayor y cuánto ganas por unidad.",
  },
  {
    titulo: `Llega a ${formatoCOP(MINIMO_PRIMERA_COMPRA)} mezclando referencias`,
    texto: `Cuenta el total del pedido, no cada producto: combina labiales, pestañinas y cuidado facial. Si ya nos compraste, el mínimo es ${formatoCOP(MINIMO_RECOMPRA)}.`,
  },
  {
    titulo: "Envía la bolsa por WhatsApp",
    texto: "Desde la bolsa o pegando tu lista en el pedido rápido. Te confirmamos existencias y te mandamos la foto del pedido armado.",
  },
  {
    titulo: "Paga y recíbelo",
    texto: "Por transferencia, Nequi o contra entrega en Pasto. Al resto del país lo despachamos con Envía o Interrapidísimo.",
  },
];

export const MEDIOS_DE_PAGO = [
  {
    nombre: "Transferencia Bancolombia",
    texto: "Para pedidos en Pasto y en el resto del país. Te pasamos la cuenta al confirmar el pedido.",
  },
  { nombre: "Nequi", texto: "Desde tu celular, con el número que te enviamos al confirmar el pedido." },
  {
    nombre: "Contra entrega en Pasto",
    texto: "Pagas en efectivo al recibir el domicilio o al recoger en el local.",
  },
];

export const AVISO_DATOS_DE_PAGO = `Los datos para pagar llegan solo por WhatsApp, desde el ${TELEFONO}, cuando confirmamos tu pedido. En el sitio no se publican cuentas.`;

export const PREGUNTAS_MAYOR = [
  {
    pregunta: "¿Cuál es el mínimo para comprar por mayor?",
    respuesta: `${formatoCOP(MINIMO_PRIMERA_COMPRA)} en tu primera compra y ${formatoCOP(MINIMO_RECOMPRA)} cuando ya nos has comprado. Se suma todo el pedido, a precio por mayor.`,
  },
  {
    pregunta: "¿Puedo mezclar referencias, tonos y categorías?",
    respuesta:
      "Sí. El mínimo es del pedido surtido: puedes llevar unas pocas unidades de muchas referencias o una docena de una sola.",
  },
  {
    pregunta: "¿Qué pasa si mi pedido no llega al mínimo?",
    respuesta:
      "Se cobra al detal. La bolsa te dice cuánto te falta para el precio por mayor y cambia sola cuando lo alcanzas.",
  },
  {
    pregunta: "¿Cómo hago el pedido?",
    respuesta:
      "Arma la bolsa en el sitio o pega tu lista de referencias en el pedido rápido, y envíala por WhatsApp. Te confirmamos existencias y te mandamos la foto del pedido antes de que pagues.",
  },
  {
    pregunta: "¿Cómo pago?",
    respuesta: `Por transferencia Bancolombia, Nequi o contra entrega en Pasto. ${AVISO_DATOS_DE_PAGO}`,
  },
  {
    pregunta: "¿Envían a otras ciudades?",
    respuesta:
      "Sí, a toda Colombia con Envía o Interrapidísimo. El envío lo paga quien compra y te lo cotizamos por WhatsApp según la ciudad y el peso.",
  },
  {
    pregunta: "¿Cuánto cuesta el domicilio en Pasto?",
    respuesta: `${formatoCOP(DOMICILIO_PASTO.cercano)} en zona cercana y ${formatoCOP(DOMICILIO_PASTO.periferico)} en la periferia. También puedes recoger sin costo en el local o la bodega del Barrio Obrero, con cita.`,
  },
  {
    pregunta: "¿A cuánto vendo cada producto?",
    respuesta: `Tú decides. El precio al detal que ves en el sitio es una sugerencia: el precio por mayor más un ${GANANCIA}, redondeado a los 500 pesos.`,
  },
  {
    pregunta: "¿Hay promociones por cantidad?",
    respuesta:
      "Algunas referencias traen precio por bloque, como las mascarillas surtidas: 10 por $17.000. La bolsa aplica el precio a cada bloque completo.",
  },
];
