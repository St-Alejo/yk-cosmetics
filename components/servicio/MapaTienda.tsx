"use client";

import { useState } from "react";

interface Props {
  /** Dirección que busca el mapa. */
  consulta: string;
  /** Enlace para abrir el mapa en Google Maps (sirve también sin JavaScript). */
  enlace: string;
  titulo: string;
}

const CALLE = "absolute bg-fondo";
const NOMBRE_CALLE = "absolute text-base font-semibold text-tinta-suave";

/**
 * Mapa con fachada: el de Google se carga solo cuando alguien lo pide, así la página no
 * descarga un mapa entero ni deja cookies de terceros a quien solo quería la dirección.
 * Mientras tanto se ve un esquema de la cuadra sacado de la dirección: «Cr 23 # 8-04» queda
 * sobre la Carrera 23, a 4 m de la Calle 8, y «8-16» en la misma acera, más arriba.
 */
export function MapaTienda({ consulta, enlace, titulo }: Props) {
  const [abierto, setAbierto] = useState(false);
  const src = `https://maps.google.com/maps?q=${encodeURIComponent(consulta)}&z=17&output=embed`;
  return (
    <div className="flex flex-col bg-rosa-claro lg:h-full lg:min-h-[34rem]">
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:flex-1">
        {abierto ? (
          <iframe
            src={src}
            title={titulo}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <div
            role="img"
            aria-label="Esquema de la cuadra: el local en la esquina de la Carrera 23 con Calle 8 y la bodega en la misma acera, hacia la Calle 9."
            className="absolute inset-0"
          >
            <div className={`${CALLE} inset-x-0 top-[8%] h-[9%]`} />
            <span className={`${NOMBRE_CALLE} top-[9%] right-4`}>Calle 9</span>
            <div className={`${CALLE} inset-x-0 top-[74%] h-[11%]`} />
            <span className={`${NOMBRE_CALLE} top-[76%] right-4`}>Calle 8</span>
            <div className={`${CALLE} inset-y-0 left-[18%] w-[11%]`} />
            <span className={`${NOMBRE_CALLE} top-[45%] left-[23.5%] -translate-x-1/2 -rotate-90 whitespace-nowrap`}>
              Carrera 23
            </span>
            <span className="absolute top-[60%] left-[32%] flex items-center gap-2">
              <span className="size-6 shrink-0 bg-beso" />
              <span className="bg-fondo px-2 py-0.5 text-base font-semibold">Local · 8-04</span>
            </span>
            <span className="absolute top-[26%] left-[32%] flex items-center gap-2">
              <span className="size-6 shrink-0 bg-tinta" />
              <span className="bg-fondo px-2 py-0.5 text-base font-semibold">Bodega · 8-16</span>
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 p-4 sm:p-6">
        {!abierto && (
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="inline-flex min-h-12 items-center bg-tinta px-5 text-base font-semibold text-fondo transition-colors hover:bg-beso-hondo"
          >
            Mostrar el mapa de Google
          </button>
        )}
        <a
          href={enlace}
          className="inline-flex min-h-12 items-center bg-fondo px-5 text-base font-semibold transition-colors hover:bg-rosa"
        >
          Abrir en Google Maps
        </a>
        {!abierto && <span className="text-[0.9375rem] text-tinta-suave">Esquema, no a escala</span>}
      </div>
    </div>
  );
}
