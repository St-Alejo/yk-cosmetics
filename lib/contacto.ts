/**
 * Datos públicos de la tienda (los que la dueña ya publica en el catálogo e Instagram).
 * Los datos de pago NO van aquí ni en ningún archivo: se envían por WhatsApp al confirmar.
 */
export const WHATSAPP = "573152936008";
export const TELEFONO = "315 293 6008";
export const INSTAGRAM = "https://www.instagram.com/ykcosmetics01/";
export const LOCAL = "Cr 23 # 8-04, esquina, Barrio Obrero, Pasto";
export const BODEGA = "Cr 23 # 8-16, Barrio Obrero, Pasto";
/** El TikTok y el Facebook los confirma la dueña (PLAN, decisión 9): mientras tanto no se muestran. */
export const TIKTOK: string | null = null;
export const FACEBOOK: string | null = null;

/** Dirección para buscadores y mapas, con el nombre completo de la vía. */
export const DIRECCION = {
  local: "Carrera 23 # 8-04, esquina",
  bodega: "Carrera 23 # 8-16",
  barrio: "Barrio Obrero",
  ciudad: "Pasto",
  departamento: "Nariño",
  pais: "CO",
} as const;

export const MAPA_LOCAL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("YK Cosmetics, Carrera 23 # 8-04, Barrio Obrero, Pasto, Nariño")}`;
export const MAPA_BODEGA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Carrera 23 # 8-16, Barrio Obrero, Pasto, Nariño")}`;

export function enlaceWhatsApp(mensaje?: string): string {
  return mensaje ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}` : `https://wa.me/${WHATSAPP}`;
}
