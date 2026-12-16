import { Fragment, type CSSProperties } from "react";

/**
 * El titular de una página, partido por frases que suben desde una máscara al cargar.
 * Va dentro de un `<h1 className="titular-lineas">`. Las frases son cajas en línea: en una
 * pantalla ancha caben juntas y en el celular bajan solas a la línea siguiente.
 * Solo CSS: sin JavaScript la entrada se ve igual y con «reducir movimiento» el titular está
 * puesto desde el principio (app/globals.css).
 */
export function TitularLineas({ partes }: { partes: string[] }) {
  return partes.map((parte, i) => (
    <Fragment key={parte}>
      {i > 0 && " "}
      <span className="linea">
        <span style={{ "--l": i } as CSSProperties}>{parte}</span>
      </span>
    </Fragment>
  ));
}
