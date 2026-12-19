"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { ATRIBUTO_BUSCANDO, abrirBuscador, buscadorAbierto, cerrarBuscador } from "@/lib/buscador-movil";
import { Cerrar, Lupa } from "./Iconos";

function suscribir(avisar: () => void) {
  const obs = new MutationObserver(avisar);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: [ATRIBUTO_BUSCANDO] });
  return () => obs.disconnect();
}

/**
 * La lupa de la cabecera del celular y de las pantallas de 1280 a 1440 px: abre y cierra el
 * buscador plegado (lib/buscador-movil.ts).
 * Se cierra solo al cambiar de página, al buscar, con Escape y al tocar fuera de la cabecera.
 * Sin JavaScript no se muestra: el buscador queda abierto como segunda fila.
 */
export function BotonBuscar() {
  const ruta = usePathname();
  const abierto = useSyncExternalStore(suscribir, buscadorAbierto, () => false);

  useEffect(() => {
    cerrarBuscador();
  }, [ruta]);

  useEffect(() => {
    if (!abierto) return;
    const cabecera = document.querySelector("header.cabecera");
    const fuera = (e: PointerEvent) => {
      if (cabecera && !cabecera.contains(e.target as Node) && !(e.target as Element).closest?.(".barra-movil")) cerrarBuscador();
    };
    const tecla = (e: KeyboardEvent) => {
      // Con la lista de sugerencias abierta, el primer Escape la cierra (Buscador.tsx); el segundo, el panel.
      if (e.key === "Escape" && !document.querySelector("#buscador-cabecera [aria-expanded=true]")) cerrarBuscador();
    };
    const buscar = () => cerrarBuscador();
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    cabecera?.addEventListener("submit", buscar);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
      cabecera?.removeEventListener("submit", buscar);
    };
  }, [abierto]);

  return (
    <button
      type="button"
      onClick={() => (abierto ? cerrarBuscador() : abrirBuscador())}
      aria-expanded={abierto}
      aria-controls="buscador-cabecera"
      aria-label={abierto ? "Cerrar el buscador" : "Buscar en el catálogo"}
      className="boton-buscar grid size-11 place-items-center transition-colors hover:text-beso md:hidden xl:grid min-[90rem]:hidden"
    >
      {abierto ? <Cerrar width={24} height={24} /> : <Lupa width={24} height={24} />}
    </button>
  );
}
