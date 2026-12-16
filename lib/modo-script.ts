/**
 * Parte del modo de compra que también usa el servidor (sin React): el layout pone este
 * script en el <head> para fijar `<html data-modo>` antes del primer pintado.
 */
export type Modo = "detal" | "mayor";

export const CLAVE_MODO = "yk-modo";

/**
 * Script en línea para el <head>: corre antes del primer pintado. Además del modo marca `data-js`
 * (hay JavaScript) y `data-ahorro` (el navegador pide ahorrar datos): con eso el CSS decide antes
 * de pintar si una escena de scroll va o queda su foto quieta, sin saltos al hidratar.
 */
export const SCRIPT_MODO = `try{var h=document.documentElement;h.dataset.js="";if(navigator.connection&&navigator.connection.saveData)h.dataset.ahorro="";h.dataset.modo=localStorage.getItem("${CLAVE_MODO}")==="mayor"?"mayor":"detal"}catch(e){}`;
