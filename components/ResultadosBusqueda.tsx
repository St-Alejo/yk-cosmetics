"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { buscar } from "@/lib/buscar";
import { enlaceWhatsApp } from "@/lib/contacto";
import { rutaProducto } from "@/lib/tarjeta";
import { useIndice } from "@/lib/indice-cliente";
import { BarraPedido } from "./bolsa/BarraPedido";
import { Rejilla } from "./TarjetaProducto";
import { TANDA, VerMas, animarTanda, baldosasEntre } from "./VerMas";

const SUGERENCIAS = [
  { nombre: "Pestañinas", href: "/ojos/pestaninas" },
  { nombre: "Tintas", href: "/labios/tintas" },
  { nombre: "Paletas de sombras", href: "/sombras/paletas" },
  { nombre: "Sueros", href: "/cuidado-facial/sueros" },
  { nombre: "Bases", href: "/rostro/bases" },
  { nombre: "Sets de brochas", href: "/brochas/sets-de-brochas" },
];

/** Encabezado de /buscar sin consulta (también es el HTML estático de la página). */
export function EncabezadoBusqueda() {
  return (
    <div>
      <h1 className="text-[clamp(2.5rem,7vw,5.5rem)]">Busca en el catálogo</h1>
      <p className="mt-4 max-w-xl text-lg">
        Escribe el nombre, la marca o la referencia del catálogo de YK (por ejemplo P034). También entendemos «rímel»,
        «blush» o «bloqueador».
      </p>
      <Sugerencias />
    </div>
  );
}

function Sugerencias({ sobreColor = false }: { sobreColor?: boolean }) {
  const fondo = sobreColor ? "bg-fondo hover:bg-rosa" : "bg-fondo-hondo hover:bg-rosa";
  return (
    <ul className="mt-8 flex flex-wrap gap-2" aria-label="Secciones más buscadas">
      {SUGERENCIAS.map((s) => (
        <li key={s.href}>
          <Link href={s.href} className={`flex min-h-11 items-center px-4 font-medium transition-colors ${fondo}`}>
            {s.nombre}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ResultadosBusqueda() {
  const q = (useSearchParams().get("q") ?? "").trim();
  const router = useRouter();
  const { indice, fallo } = useIndice(q.length > 0);
  const r = useMemo(() => (indice && q ? buscar(indice, q) : null), [indice, q]);
  // De a 24 baldosas, como el catálogo (R10.2: «labial» traía 66 de una vez, 17 pantallas en el
  // celular). Cada búsqueda nueva vuelve a la primera tanda.
  const [tanda, setTanda] = useState({ q, n: TANDA });
  const mostrar = tanda.q === q ? tanda.n : TANDA;
  // Tras «Ver 24 más», el foco pasa a la primera baldosa nueva y la tanda sube en cascada.
  const resultados = useRef<HTMLDivElement>(null);
  const desde = useRef<number | null>(null);
  useEffect(() => {
    const i = desde.current;
    const lista = resultados.current?.querySelector("ul");
    if (i === null || !lista) return;
    desde.current = null;
    lista.querySelector<HTMLElement>(`li[data-i="${i}"] a`)?.focus({ preventScroll: true });
    animarTanda(baldosasEntre(lista, i, mostrar));
  }, [mostrar]);

  // Una referencia exacta abre su ficha (criterio de la fase 2: «P034»).
  const exacta = r?.exacta;
  useEffect(() => {
    if (exacta) router.replace(rutaProducto(exacta.slug));
  }, [exacta, router]);

  if (!q) return <EncabezadoBusqueda />;

  return (
    <div>
      <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] break-words">«{q}»</h1>
      <p className="cifras mt-3 text-lg" aria-live="polite">
        {!r && !fallo && "Buscando…"}
        {fallo && "No pudimos cargar el catálogo. Revisa tu conexión y vuelve a intentar."}
        {exacta && `Abriendo la referencia ${exacta.ref}…`}
        {r && !exacta && r.productos.length > 0 && (
          <>
            {r.productos.length} {r.productos.length === 1 ? "producto" : "productos"}
            {r.parcial && <span className="text-tinta-suave"> con parte de lo que escribiste</span>}
          </>
        )}
      </p>

      {r && !exacta && r.secciones.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Secciones relacionadas">
          {r.secciones.map((s) => (
            <li key={s.ruta}>
              <Link
                href={s.ruta}
                className="flex min-h-11 items-center gap-2 bg-tinta px-4 font-medium text-fondo transition-colors hover:bg-beso"
              >
                {s.subcategoria ? `${s.nombre} · ${s.nombreCategoria}` : s.nombre}
                <span className="cifras text-sm text-fondo/80">{s.productos}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {r && !exacta && r.productos.length > 0 && (
        <div ref={resultados} className="mt-10">
          <Rejilla items={r.productos} mostrar={mostrar} />
          <VerMas
            vistos={Math.min(mostrar, r.productos.length)}
            total={r.productos.length}
            verMas={() => {
              desde.current = mostrar;
              setTanda({ q, n: mostrar + TANDA });
            }}
          />
        </div>
      )}

      {r && !exacta && r.productos.length === 0 && (
        <div className="mt-8 bg-fondo-hondo px-6 py-10 sm:px-10">
          <p className="font-titular text-3xl">No encontramos «{q}».</p>
          <p className="mt-3 max-w-[41.66em] text-base">
            Revisa cómo se escribe, prueba con una palabra más corta o con la referencia del catálogo. Si no está, pregúntanos:
          </p>
          <a
            href={enlaceWhatsApp(`Hola YK, ¿tienen ${q}?`)}
            className="mt-6 inline-flex min-h-12 items-center bg-beso px-5 font-semibold text-white transition-colors hover:bg-beso-hondo"
          >
            Preguntar por WhatsApp
          </a>
          <Sugerencias sobreColor />
        </div>
      )}
      <BarraPedido />
    </div>
  );
}
