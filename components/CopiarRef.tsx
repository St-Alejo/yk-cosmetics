"use client";

import { useState } from "react";
import { Chulo, Copiar } from "./Iconos";

/** Copia la referencia para pegarla en WhatsApp, como ya piden las clientas de YK. */
export function CopiarRef({ codigo }: { codigo: string }) {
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
      <span role="status" className="sr-only">
        {copiada ? `Referencia ${codigo} copiada` : ""}
      </span>
    </>
  );
}
