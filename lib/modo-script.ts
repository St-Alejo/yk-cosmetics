/**
 * Parte del modo de compra que también usa el servidor (sin React): el layout pone este
 * script en el <head> para fijar `<html data-modo>` antes del primer pintado.
 */
export type Modo = "detal" | "mayor";

export const CLAVE_MODO = "yk-modo";

/** Script en línea para el <head>: corre antes del primer pintado. */
export const SCRIPT_MODO = `try{document.documentElement.dataset.modo=localStorage.getItem("${CLAVE_MODO}")==="mayor"?"mayor":"detal"}catch(e){}`;
