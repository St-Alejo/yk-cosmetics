/**
 * Buscador de la cabecera en el celular (R8-C): vive plegado bajo la fila de la cabecera y lo abren
 * la lupa de arriba y «Buscar» de la barra de abajo. El estado es un atributo de <html>, así el CSS
 * lo muestra sin pasar por React y cualquier botón lo puede abrir.
 */
export const ATRIBUTO_BUSCANDO = "data-buscando";

export function abrirBuscador(): void {
  const html = document.documentElement;
  html.setAttribute(ATRIBUTO_BUSCANDO, "");
  // Enfocar dentro del mismo toque: así el celular abre el teclado.
  document.querySelector<HTMLInputElement>("#buscador-cabecera input[type=search]")?.focus();
}

export function cerrarBuscador(): void {
  document.documentElement.removeAttribute(ATRIBUTO_BUSCANDO);
}

export function buscadorAbierto(): boolean {
  return document.documentElement.hasAttribute(ATRIBUTO_BUSCANDO);
}
