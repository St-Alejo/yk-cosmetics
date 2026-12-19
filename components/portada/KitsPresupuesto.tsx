import Link from "next/link";
import type { KitPresupuestoResuelto } from "@/lib/kits";
import { formatoCOP } from "@/lib/precios";
import type { Tarjeta } from "@/lib/tarjeta";
import { FotoGrupo } from "@/components/FotoGrupo";

export type KitConFotos = KitPresupuestoResuelto & { tarjetas: Tarjeta[] };

/*
 * Tres baldosas que crecen con el presupuesto (dirección: «tiles that grow»). Desde R9.5 cada
 * una es la foto de grupo del kit, en la escena de la vitrina: más presupuesto, más grande.
 */
const TAMANOS = [
  { alto: "h-[34vw] lg:h-[30svh]", lugar: "lg:col-[1/4] lg:row-[2]", texto: "lg:col-[1/4] lg:row-[3]", fotos: "(min-width: 1024px) 14vw, 30vw" },
  { alto: "h-[46vw] lg:h-[44svh]", lugar: "lg:col-[4/8] lg:row-[2]", texto: "lg:col-[4/8] lg:row-[3]", fotos: "(min-width: 1024px) 20vw, 40vw" },
  { alto: "h-[62vw] lg:h-[60svh]", lugar: "lg:col-[8/13] lg:row-[1/3]", texto: "lg:col-[8/13] lg:row-[3]", fotos: "(min-width: 1024px) 26vw, 50vw" },
];

export function KitsPresupuesto({ kits }: { kits: KitConFotos[] }) {
  return (
    <section aria-labelledby="titulo-presupuesto" className="marco mt-32 sm:mt-40">
      <div data-entra className="grid gap-y-4 lg:grid-cols-12 lg:gap-x-2.5 lg:gap-y-0">
        <div data-entra className="mb-4 lg:col-[1/8] lg:row-[1] lg:mb-0 lg:pb-10">
          <h2 data-lineas id="titulo-presupuesto" className="text-[clamp(1.875rem,4vw,3.25rem)]">
            Elige por presupuesto
          </h2>
          <p className="mt-4 max-w-[29.49em]">
            Tres kits armados con productos del catálogo. El precio es la suma de lo que trae, sin descuentos
            inventados, y cabe en el presupuesto.
          </p>
        </div>
        {/*
          En el celular los tres kits van en un carrusel (PLAN-R8 §C): cada baldosa se apoya abajo
          en una fila de 62vw, así siguen creciendo con el presupuesto de izquierda a derecha.
        */}
        <div className="carrusel-movil [--ancho-carrusel:78%] lg:contents">
          {kits.map((k, i) => {
            const tam = TAMANOS[i];
            return (
              <div key={k.slug} className="max-md:grid max-md:grid-rows-[62vw_auto] lg:contents">
                <Link
                  href={`/kits#${k.slug}`}
                  aria-hidden
                  tabIndex={-1}
                  className={`group/kit relative block overflow-hidden bg-escena ${tam.alto} ${tam.lugar} self-end`}
                >
                  <FotoGrupo
                    tarjetas={k.tarjetas}
                    sizes={tam.fotos}
                    enlaces={false}
                    className="absolute inset-0 transition-transform duration-500 ease-[var(--ease-salida)] group-hover/kit:scale-[1.02]"
                  />
                </Link>
                <div className={`pt-3 pb-8 lg:pb-0 ${tam.texto}`}>
                  <h3 className="font-texto text-xl font-medium tracking-normal">
                    <Link href={`/kits#${k.slug}`} className="inline-flex min-h-11 items-center hover:underline">
                      Hasta {formatoCOP(k.tope)}: {k.nombre.toLowerCase()}
                    </Link>
                  </h3>
                  <p className="mt-1 text-base text-tinta-suave">{k.productos.map((p) => p.nombre).join(", ")}.</p>
                  <p className="cifras mt-2 text-base">
                    <span className="solo-detal">
                      Suma <strong className="cifra-una font-semibold">{formatoCOP(k.totalDetal)}</strong>
                      {k.sobra > 0 ? `, te sobran ${formatoCOP(k.sobra)}` : ", justo el tope"}.
                    </span>
                    <span className="solo-mayor">
                      Por mayor <strong className="cifra-una font-semibold">{formatoCOP(k.totalMayor)}</strong>: ahorras{" "}
                      {formatoCOP(k.ahorroMayor)} dentro de tu pedido surtido.
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
