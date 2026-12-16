"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { agregarABolsa, unidades, useBolsa } from "@/lib/bolsa";
import { productosParaPedido, useIndice } from "@/lib/indice-cliente";
import { resumirPedido } from "@/lib/pedido";
import { interpretarLista } from "@/lib/pedido-rapido";
import { formatoCOP } from "@/lib/precios";
import { PROMO_INSTAGRAM } from "@/lib/promo";
import { rutaProducto } from "@/lib/tarjeta";
import { BarraMinimo } from "./BarraMinimo";
import { Rueda } from "@/components/Rueda";

/** Una lista como las que llegan por WhatsApp, con diez referencias del catálogo. */
export const EJEMPLO = [
  "P034 x 6",
  "L046 x 6",
  "12 C001",
  "S001 x 3",
  "R009 x 4",
  "A006 1 docena",
  "B002 x 2",
  "P004 x 5",
  "L002 x 10",
  "C029 x 3",
].join("\n");

/**
 * Pedido rápido por referencia (PLAN §2): se escribe o se pega la lista, se ve al momento qué
 * entendió el sitio (y qué no está en el catálogo) y con un botón todo pasa a la bolsa.
 */
export function PedidoRapido() {
  const id = useId();
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const { indice, fallo } = useIndice(true);
  const bolsa = useBolsa();
  const lectura = useMemo(() => interpretarLista(texto), [texto]);

  const productos = indice ? productosParaPedido(indice) : null;
  const encontradas = productos ? lectura.lineas.filter((l) => productos.has(l.ref)) : [];
  const faltantes = productos ? [...new Set(lectura.lineas.filter((l) => !productos.has(l.ref)).map((l) => l.ref))] : [];
  const resumen = productos
    ? resumirPedido(encontradas, productos, {
        recompra: bolsa?.recompra ?? false,
        ...(PROMO_INSTAGRAM.activa ? { minimo: PROMO_INSTAGRAM.minimo } : {}),
      })
    : null;
  const yaEnBolsa = bolsa ? unidades(bolsa) : 0;

  function pasarABolsa() {
    agregarABolsa(encontradas.map(({ ref, cantidad, variante }) => ({ ref, cantidad, ...(variante ? { variante } : {}) })));
    router.push("/pedido");
  }

  return (
    <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <label htmlFor={`${id}-lista`} className="text-[clamp(1.375rem,2.4vw,1.75rem)] leading-snug font-semibold">
          Tu lista
        </label>
        <p id={`${id}-ayuda`} className="mt-2 text-base">
          Una referencia por línea con su cantidad: «P034 x 6», «6 P034», «L046 x 3 tono rojo». También sirven listas
          con viñetas o varias referencias separadas por coma.
        </p>
        <textarea
          id={`${id}-lista`}
          aria-describedby={`${id}-ayuda`}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={12}
          spellCheck={false}
          placeholder={"P034 x 6\nL046 x 3 tono rojo\n12 C001"}
          className="mt-4 block w-full resize-y bg-fondo-hondo p-4 text-lg leading-relaxed placeholder:text-tinta-suave focus:outline-3 focus:outline-beso"
        />
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-base">
          <button
            type="button"
            onClick={() => setTexto(EJEMPLO)}
            className="min-h-11 font-semibold underline underline-offset-4 hover:text-beso"
          >
            Probar con una lista de ejemplo
          </button>
          {texto && (
            <button
              type="button"
              onClick={() => setTexto("")}
              className="min-h-11 underline underline-offset-4 hover:text-beso"
            >
              Borrar
            </button>
          )}
        </div>
      </div>

      <section aria-labelledby={`${id}-vista`} className="lg:col-span-7">
        <h2 id={`${id}-vista`} className="text-[clamp(1.375rem,2.4vw,1.75rem)] leading-snug font-semibold">
          Lo que entendimos
        </h2>
        {!indice ? (
          <p className="mt-4 text-base text-tinta-suave">
            {fallo ? "No pudimos cargar el catálogo. Revisa tu conexión." : "Cargando el catálogo…"}
          </p>
        ) : !texto.trim() ? (
          <p className="mt-4 max-w-[41.66em] text-base text-tinta-suave">
            Aquí aparece cada referencia con su nombre y precio en cuanto la escribas.
          </p>
        ) : (
          <>
            {resumen && resumen.lineas.length > 0 && (
              <table className="cifras mt-4 w-full text-left text-base">
                <thead className="text-[0.9375rem] text-tinta-suave">
                  <tr>
                    <th scope="col" className="py-2 pr-3 pl-2 font-normal">
                      Producto
                    </th>
                    <th scope="col" className="py-2 pr-3 text-right font-normal">
                      Cantidad
                    </th>
                    <th scope="col" className="py-2 pr-2 text-right font-normal">
                      Por mayor
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resumen.lineas.map((l) => (
                    <tr key={`${l.ref}|${l.variante ?? ""}`} className="odd:bg-fondo-hondo">
                      <td className="py-2 pr-3 pl-2">
                        <Link
                          href={rutaProducto(indice.porRef.get(l.ref)!.slug)}
                          className="font-semibold hover:text-beso hover:underline"
                        >
                          {l.nombre}
                        </Link>
                        <span className="block text-[0.9375rem] text-tinta-suave">
                          Ref. {l.ref}
                          {l.variante && ` · ${l.variante}`}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-right">{l.cantidad}</td>
                      <td className="py-2 pr-2 text-right font-semibold">{formatoCOP(l.subtotalMayor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {(faltantes.length > 0 || lectura.sinReferencia.length > 0) && (
              <div className="mt-4 bg-rosa p-5 text-base" role="status">
                {faltantes.length > 0 && (
                  <p>
                    No {faltantes.length === 1 ? "está" : "están"} en el catálogo:{" "}
                    <strong className="cifras font-semibold">{faltantes.join(", ")}</strong>. El resto sí entra a la
                    bolsa.
                  </p>
                )}
                {lectura.sinReferencia.length > 0 && (
                  <p className={faltantes.length > 0 ? "mt-2" : ""}>
                    Sin una referencia reconocible:{" "}
                    {lectura.sinReferencia.map((s, i) => (
                      <span key={`${s}-${i}`}>
                        {i > 0 && ", "}«{s}»
                      </span>
                    ))}
                    . Escríbelas con su código (P034) o pregúntalas por WhatsApp.
                  </p>
                )}
              </div>
            )}

            {resumen && resumen.lineas.length > 0 && (
              <div className="mt-6 bg-fondo-hondo p-5 sm:p-6">
                <BarraMinimo resumen={resumen} recompra={bolsa?.recompra ?? false} />
                <button
                  type="button"
                  onClick={pasarABolsa}
                  className="mt-5 flex min-h-14 w-full items-center justify-center bg-beso px-6 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo active:translate-y-px"
                >
                  <Rueda>
                    Agregar {resumen.lineas.length} {resumen.lineas.length === 1 ? "referencia" : "referencias"} a la
                    bolsa
                  </Rueda>
                </button>
                {yaEnBolsa > 0 && (
                  <p className="mt-3 text-base">
                    Se suman a las {yaEnBolsa} {yaEnBolsa === 1 ? "unidad" : "unidades"} que ya tienes en la bolsa.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
