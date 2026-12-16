import type { ReactNode } from "react";

/**
 * Etiqueta de botón que rueda al pasar el puntero: sale hacia arriba por su máscara y vuelve
 * a entrar desde abajo (globals.css, .rueda). Es un solo nodo, así que los lectores leen la
 * etiqueta una vez. Solo con puntero fino; en táctil y con «reducir movimiento» no se mueve.
 * Para etiquetas de una línea.
 */
export function Rueda({ children }: { children: ReactNode }) {
  return (
    <span className="rueda">
      <span>{children}</span>
    </span>
  );
}
