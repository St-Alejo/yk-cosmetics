import { ViewTransition, type ReactNode } from "react";

/**
 * Envoltura de cada página para el cruce entre páginas: al navegar con <Link>, la que se va
 * se desvanece donde estaba y la que llega aparece (240 ms, globals.css). La cabecera y el
 * pie no están dentro, así que quedan quietos.
 *
 * Va en cada page.tsx y no en el layout: el layout persiste y ahí nunca hay entrada ni
 * salida. Volver con el botón del navegador no anima (React no anima popstate, para no
 * romper la restauración del scroll) y con «reducir movimiento» el cambio es directo.
 */
export function Pagina({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="pagina-entra" exit="pagina-sale" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
