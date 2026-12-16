import Link from "next/link";
import type { KitPresupuestoResuelto } from "@/lib/kits";
import { formatoCOP } from "@/lib/precios";
import { srcFoto, type Tarjeta } from "@/lib/tarjeta";

export type KitConFotos = KitPresupuestoResuelto & { tarjetas: Tarjeta[] };

/* Tres baldosas que crecen con el presupuesto (dirección: «tiles that grow»). */
const TAMANOS = [
  { baldosa: "bg-hueso", alto: "h-[34vw] lg:h-[30svh]", lugar: "lg:col-[1/4] lg:row-[2]", texto: "lg:col-[1/4] lg:row-[3]" },
  { baldosa: "bg-rosa-claro", alto: "h-[46vw] lg:h-[44svh]", lugar: "lg:col-[4/8] lg:row-[2]", texto: "lg:col-[4/8] lg:row-[3]" },
  { baldosa: "bg-rosa", alto: "h-[62vw] lg:h-[60svh]", lugar: "lg:col-[8/13] lg:row-[1/3]", texto: "lg:col-[8/13] lg:row-[3]" },
];

export function FotosKit({ tarjetas, tam = "h-[72%]" }: { tarjetas: Tarjeta[]; tam?: string }) {
  return (
    <div className="absolute inset-x-[4%] bottom-0 flex h-full items-end justify-center">
      {tarjetas.map((t, i) =>
        t.foto ? (
          // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas en 400 y 800 px
          <img
            key={t.ref}
            src={srcFoto(t.foto.base, 400)}
            width={800}
            height={1000}
            alt=""
            loading="lazy"
            className={`${tam} w-auto min-w-0 shrink object-contain ${i > 0 ? "-ml-[9%]" : ""}`}
          />
        ) : null,
      )}
    </div>
  );
}

export function KitsPresupuesto({ kits }: { kits: KitConFotos[] }) {
  return (
    <section aria-labelledby="titulo-presupuesto" className="marco mt-28 sm:mt-40">
      <div data-entra className="grid gap-y-4 lg:grid-cols-12 lg:gap-x-2.5 lg:gap-y-0">
        <div data-entra className="mb-4 lg:col-[1/8] lg:row-[1] lg:mb-0 lg:pb-10">
          <h2 data-lineas id="titulo-presupuesto" className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold">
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
                  className={`relative block overflow-hidden ${tam.baldosa} ${tam.alto} ${tam.lugar} self-end transition-transform duration-500 hover:scale-[0.99]`}
                >
                  <FotosKit tarjetas={k.tarjetas} />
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
