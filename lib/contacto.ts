/**
 * Datos públicos de la tienda (los que la dueña ya publica en el catálogo e Instagram).
 * Los datos de pago NO van aquí ni en ningún archivo: se envían por WhatsApp al confirmar.
 */
export const WHATSAPP = "573152936008";
export const TELEFONO = "315 293 6008";
export const INSTAGRAM = "https://www.instagram.com/ykcosmetics01/";
export const LOCAL = "Cr 23 # 8-04, esquina, Barrio Obrero, Pasto";
export const BODEGA = "Cr 23 # 8-16, Barrio Obrero, Pasto";

export function enlaceWhatsApp(mensaje?: string): string {
  return mensaje ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}` : `https://wa.me/${WHATSAPP}`;
}
