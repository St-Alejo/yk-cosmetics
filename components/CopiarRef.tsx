"use client";

import { useState } from "react";
import { Chulo, Copiar } from "./Iconos";

interface Props {
  codigo: string;
  /**
   * En la tarjeta de la rejilla: una pastilla pequeña con la referencia a la vista. Por fuera
   * mide lo de un texto, pero se puede tocar en 44 px de alto (el ::before agranda el blanco).
   */
  pastilla?: boolean;
  className?: string;
}

/** Copia la referencia para pegarla en WhatsApp, como ya piden las clientas de YK. */
export function CopiarRef({ codigo, pastilla = false, className = "" }: Props) {
  const [copiada, setCopiada] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiada(true);
      window.setTimeout(() => setCopiada(false), 2200);
    } catch {
      // Sin permiso de portapapeles: la referencia sigue a la vista para copiarla a mano.
    }
  };
  const aviso = (
    <span role="status" className="sr-only">
      {copiada ? `Referencia ${codigo} copiada` : ""}
    </span>
  );
  if (pastilla) {
    return (
      <>
        <button
          type="button"
          onClick={copiar}
          className={`cifras relative flex h-7 shrink-0 items-center gap-1 bg-fondo-hondo px-2 text-sm text-tinta-suave transition-colors before:absolute before:-inset-y-2 before:inset-x-0 before:content-[''] hover:bg-rosa hover:text-tinta ${className}`}
        >
          <span className="sr-only">Copiar la referencia </span>
          {codigo}
          {copiada ? <Chulo width={14} height={14} /> : <Copiar width={14} height={14} />}
        </button>
        {aviso}
      </>
    );
  }
  return (
    <>
      <button
        type="button"
        onClick={copiar}
        className="flex min-h-11 items-center gap-2 bg-fondo/70 px-3 text-base font-semibold transition-colors hover:bg-fondo"
      >
        {copiada ? <Chulo /> : <Copiar />}
        {copiada ? "Copiada" : "Copiar"}
        <span className="sr-only"> la referencia {codigo}</span>
      </button>
      {aviso}
    </>
  );
}
