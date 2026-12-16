"use client";

import { useState } from "react";
import { enlaceWhatsApp } from "@/lib/contacto";
import { useModo } from "@/lib/modo";

interface Props {
  codigo: string;
  nombre: string;
  variantes?: string[];
}

/**
 * Elegir tono (si hay) y pedir por WhatsApp con un mensaje listo: referencia, nombre,
 * tono y si compra por mayor. La bolsa con varios productos llega en la fase 4.
 */
export function PedirPorWhatsApp({ codigo, nombre, variantes = [] }: Props) {
  const [tono, setTono] = useState<string | null>(null);
  const modo = useModo();
  const lineas = [
    "Hola YK, quiero pedir:",
    `• Ref. ${codigo} · ${nombre}${tono ? ` · ${tono}` : variantes.length ? " · (te digo el tono)" : ""}`,
    modo === "mayor" ? "Compro por mayor para surtir." : "",
    "¿Está disponible?",
  ].filter(Boolean);

  return (
    <div className="mt-8">
      {variantes.length > 0 && (
        <fieldset className="mb-6">
          <legend className="mb-3 text-base font-semibold">
            Tono o variante{tono ? <span className="font-normal">: {tono}</span> : ""}
          </legend>
          <div className="flex flex-wrap gap-2">
            {variantes.map((v) => (
              <label
                key={v}
                className={`flex min-h-11 cursor-pointer items-center px-4 text-base font-medium transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-beso ${tono === v ? "bg-tinta text-fondo" : "bg-fondo-hondo hover:bg-rosa"}`}
              >
                <input
                  type="radio"
                  name={`tono-${codigo}`}
                  value={v}
                  checked={tono === v}
                  onChange={() => setTono(v)}
                  className="sr-only"
                />
                {v}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <a
        href={enlaceWhatsApp(lineas.join("\n"))}
        className="flex min-h-14 items-center justify-center bg-beso px-6 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo active:translate-y-px"
      >
        Pedir por WhatsApp
      </a>
      <p className="mt-3 text-base text-tinta-suave">Te confirmamos disponibilidad y total por WhatsApp antes de pagar.</p>
    </div>
  );
}
