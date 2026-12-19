/**
 * El brillo (R9, PLAN-R9 §4, la firma): una franja de luz cruza la silueta del producto, una vez.
 * La silueta es la misma foto que ya se ve, usada de máscara (globals.css, .brillo): el navegador
 * ya la tiene en caché, así que no se pide nada. Con «reducir movimiento» no pasa nada.
 *
 * Sin lecturas de layout: solo la Web Animations API sobre `background-position` y `opacity`
 * de un elemento pequeño, que arranca de cero cada vez sin forzar un reflow. Fuera del cruce la
 * capa está en `display: none`. La curva es la de cruce (--ease-cruce): la luz recorre parejo,
 * sin pasar de golpe.
 */
const DURACION = 900;

export function brillar(capa: HTMLElement | null, foto: HTMLImageElement | null): void {
  if (!capa || !foto?.currentSrc) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  capa.style.setProperty("--silueta", `url("${foto.currentSrc}")`);
  for (const a of capa.getAnimations()) a.cancel();
  capa.dataset.cruza = "";
  const cruce = capa.animate(
    [
      { backgroundPosition: "115% 0", opacity: 1 },
      { backgroundPosition: "-15% 0", opacity: 1 },
    ],
    { duration: DURACION, easing: "cubic-bezier(0.76, 0, 0.24, 1)" },
  );
  // Al terminar vuelve a no existir; si otra pasada ya la relanzó, sigue la nueva.
  cruce.onfinish = cruce.oncancel = () => {
    if (capa.getAnimations().length === 0) delete capa.dataset.cruza;
  };
}
