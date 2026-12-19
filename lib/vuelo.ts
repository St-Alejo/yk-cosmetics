import { prefiereQuieto } from "./movimiento";

/** La bolsa de la cabecera que se ve (en el celular y en escritorio es el mismo enlace). */
function bolsaVisible(): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>("[data-bolsa]")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/**
 * «Agregar a la bolsa»: una copia de la foto vuela en arco hasta la bolsa de la cabecera y
 * se encoge al llegar, mientras el botón se sella con el beso y la cifra late (eso ya estaba).
 *
 * Si la foto quedó fuera de la pantalla (en el celular, al bajar hasta el botón), sale del
 * botón en tamaño de miniatura. Es solo decoración: aria-hidden, sin eventos, y con
 * «reducir movimiento» no hay vuelo.
 */
export function volarABolsa(foto: HTMLElement | null, boton: HTMLElement): void {
  if (!foto || prefiereQuieto()) return;
  const destino = bolsaVisible();
  if (!destino) return;
  volar(foto, origenVuelo(foto, boton), destino.getBoundingClientRect(), false);
}

/**
 * De dónde sale la copia: la foto, o, si quedó fuera de la pantalla (en el celular, al bajar hasta
 * el botón), una miniatura sobre el botón. Se mide al tocar, antes de que el botón cambie.
 */
export function origenVuelo(foto: HTMLElement, boton: HTMLElement): DOMRect {
  const a = foto.getBoundingClientRect();
  if (!(a.bottom < 0 || a.top > innerHeight || a.width === 0)) return a;
  const b = boton.getBoundingClientRect();
  return new DOMRect(b.left + b.width / 2 - 36, b.top - 90, 72, 90);
}

/**
 * El vuelo que termina en la miniatura del cajón al agregar (R9.4, PLAN-R9 §4): la copia se posa
 * encima, del mismo tamaño, y se desvanece sobre la foto que ya está ahí. Va en la capa superior
 * (popover) para pasar por encima del velo y del cajón, que son un diálogo modal.
 */
export function volarAlCajon(foto: HTMLElement | null, inicio: DOMRect, destino: DOMRect): void {
  if (!foto || prefiereQuieto() || !("showPopover" in HTMLElement.prototype)) return;
  volar(foto, inicio, destino, true);
}

function volar(foto: HTMLElement, a: DOMRect, d: DOMRect, alCajon: boolean): void {

  // La copia va sobre un fondo liso: el color de la baldosa es translúcido y dejaría ver el
  // texto de abajo mientras vuela.
  const copia = document.createElement("div");
  copia.className = "vuelo";
  copia.setAttribute("aria-hidden", "true");
  Object.assign(copia.style, {
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
  });
  const dentro = foto.cloneNode(true) as HTMLElement;
  dentro.removeAttribute("data-actual");
  Object.assign(dentro.style, { width: "100%", height: "100%" });
  copia.append(dentro);
  document.body.append(copia);
  if (alCajon) {
    copia.popover = "manual";
    copia.showPopover();
  }

  const dx = d.left + d.width / 2 - (a.left + a.width / 2);
  const dy = d.top + d.height / 2 - (a.top + a.height / 2);
  // A la cabecera se encoge hasta perderse en el icono; al cajón, hasta el ancho de la miniatura.
  const fin = alCajon ? d.width / a.width : Math.max(0.06, 36 / a.width);
  const medio = fin + (1 - fin) * 0.4;
  const llegada = `translate(${dx}px, ${dy}px) scale(${fin})`;
  // Arco: primero sube un poco hacia el destino, luego cae dentro.
  const vuelo = copia.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 70}px) scale(${medio})`, opacity: 1, offset: 0.5 },
      ...(alCajon ? [{ transform: llegada, opacity: 1, offset: 0.86 }] : []),
      { transform: llegada, opacity: 0 },
    ],
    { duration: 700, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
  );
  vuelo.finished.catch(() => {}).finally(() => copia.remove());
}
