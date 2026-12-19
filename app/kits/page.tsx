import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { AgregarVarios } from "@/components/bolsa/AgregarVarios";
import { BarraPedido } from "@/components/bolsa/BarraPedido";
import { Migas } from "@/components/Migas";
import { FotoGrupo } from "@/components/FotoGrupo";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { categorias, productos } from "@/lib/catalogo";
import { enlaceWhatsApp } from "@/lib/contacto";
import { kitsPresupuesto, surtidos } from "@/lib/portada";
import { MINIMO_PRIMERA_COMPRA, formatoCOP } from "@/lib/precios";
import { aTarjeta, rutaProducto } from "@/lib/tarjeta";
import { TitularLineas } from "@/components/TitularLineas";
import { Pagina } from "@/components/Pagina";
import { EscenaCosmetiquera } from "@/components/kits/EscenaCosmetiquera";
import { KitsEnTandas } from "@/components/kits/KitsEnTandas";

export const metadata: Metadata = {
  title: "Kits y surtidos de maquillaje",
  description:
    "Kits de maquillaje por presupuesto (hasta $10.000, $20.000 y $40.000), surtidos para vender por mayor desde $150.000 y los kits del catálogo de YK Cosmetics, Pasto.",
  alternates: { canonical: "/kits" },
};

const BOTON =
  "inline-flex min-h-13 items-center justify-center bg-fondo-hondo px-6 font-semibold transition-colors hover:bg-rosa";

export default function PaginaKits() {
  const kits = kitsPresupuesto();
  const paraVender = surtidos();
  const orden = new Map(categorias.map((c, i) => [c.slug, i]));
  const delCatalogo = productos
    .filter((p) => p.esKit && !p.oferta)
    .sort((a, b) => (orden.get(a.categoria) ?? 0) - (orden.get(b.categoria) ?? 0) || a.ref.localeCompare(b.ref));
  // De la cosmetiquera de la cabecera suben los productos del primer kit.
  const primero = kits[0];
  const kitEscena = {
    nombre: primero.nombre,
    tope: formatoCOP(primero.tope),
    href: `#${primero.slug}`,
    productos: primero.productos.map((p, i) => ({ ref: p.ref, nombre: p.nombre, foto: primero.tarjetas[i]?.foto?.base ?? null })),
  };

  return (
    <Pagina>
      <EscenaCosmetiquera kit={kitEscena}>
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Kits y surtidos", href: "/kits" },
          ]}
        />
        <h1 className="titular-lineas mt-6 text-[clamp(2.25rem,6vw,4.5rem)]">
          <TitularLineas partes={["Kits", "y surtidos"]} />
        </h1>
        <p className="mt-5 max-w-[38.46em] text-lg">
          Kits armados por presupuesto, surtidos listos para vender y los kits que ya trae el catálogo. Todo se suma con
          los precios del catálogo y se pide por WhatsApp con sus referencias.
        </p>
        <nav aria-label="En esta página" className="mt-6 flex flex-wrap gap-2">
          {[
            ["#por-presupuesto", "Por presupuesto"],
            ["#para-vender", "Para vender"],
            ["#del-catalogo", `Del catálogo (${delCatalogo.length})`],
          ].map(([href, texto]) => (
            <a key={href} href={href} className="inline-flex min-h-11 items-center bg-fondo px-4 font-semibold transition-colors hover:bg-rosa lg:bg-fondo-hondo">
              {texto}
            </a>
          ))}
        </nav>
      </EscenaCosmetiquera>

      <div className="marco">
        <section data-entra id="por-presupuesto" aria-labelledby="titulo-por-presupuesto" className="mt-20 scroll-mt-6">
          <h2 data-lineas id="titulo-por-presupuesto" className="text-[clamp(1.875rem,3.5vw,2.75rem)]">
            Por presupuesto
          </h2>
          <p className="mt-3 max-w-[38.46em]">
            El precio del kit es la suma de lo que trae, al detal. Si lo pides dentro de un pedido surtido por mayor, se
            cobra al precio por mayor.
          </p>
          <div className="mt-10 grid gap-16 sm:gap-24">
            {kits.map((k) => {
              const mensaje = [
                `Hola, quiero el kit «${k.nombre}» (hasta ${formatoCOP(k.tope)}):`,
                ...k.productos.map((p) => `- ${p.ref} ${p.nombre} x1`),
                `Total al detal: ${formatoCOP(k.totalDetal)}`,
              ].join("\n");
              return (
                <article id={k.slug} key={k.slug} aria-labelledby={`titulo-${k.slug}`} className="grid scroll-mt-6 gap-5 sm:gap-8 lg:grid-cols-12">
                  {/* Foto de grupo (R9.5): los productos del kit juntos, y cada uno abre su ficha. */}
                  <FotoGrupo
                    tarjetas={k.tarjetas}
                    sizes="(min-width: 1024px) 24vw, 60vw"
                    className="relative aspect-[4/3] overflow-hidden lg:col-span-5"
                  />
                  <div className="lg:col-span-7">
                    <h3 id={`titulo-${k.slug}`} className="text-[clamp(1.5rem,2.6vw,2.25rem)]">
                      Hasta {formatoCOP(k.tope)}: {k.nombre.toLowerCase()}
                    </h3>
                    <p className="mt-3 max-w-[33.33em]">{k.idea}</p>
                    <table className="cifras mt-6 w-full text-left text-base">
                      <thead className="text-base text-tinta-suave">
                        <tr>
                          <th scope="col" className="py-2 pr-4 font-normal">
                            Producto
                          </th>
                          <th scope="col" className="py-2 pr-4 text-right font-normal">
                            Al detal
                          </th>
                          <th scope="col" className="py-2 text-right font-normal">
                            Por mayor
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {k.tarjetas.map((t) => (
                          <tr key={t.ref} className="odd:bg-fondo-hondo">
                            <td className="py-2 pr-4 pl-2">
                              <Link href={rutaProducto(t.slug)} className="hover:underline">
                                {t.nombre}
                              </Link>{" "}
                              <span className="text-[0.9375rem] text-tinta-suave">{t.ref}</span>
                            </td>
                            <td className="py-2 pr-4 text-right">{formatoCOP(t.detal)}</td>
                            <td className="py-2 pr-2 text-right">{formatoCOP(t.mayor)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="font-semibold">
                        <tr>
                          <th scope="row" className="pt-3 pr-4 pl-2 text-left">
                            Suma
                          </th>
                          <td className="pt-3 pr-4 text-right">
                            <span className="cifra-una">{formatoCOP(k.totalDetal)}</span>
                          </td>
                          <td className="pt-3 pr-2 text-right">
                            <span className="cifra-una">{formatoCOP(k.totalMayor)}</span>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                    <p className="cifras mt-4">
                      {k.sobra > 0
                        ? `Te sobran ${formatoCOP(k.sobra)} del presupuesto.`
                        : "Llega justo al presupuesto."}{" "}
                      Por mayor ahorras {formatoCOP(k.ahorroMayor)}, cuando el pedido surtido llega a{" "}
                      {formatoCOP(MINIMO_PRIMERA_COMPRA)}.
                    </p>
                    <div className="mt-6 flex flex-wrap items-start gap-3">
                      <AgregarVarios lineas={k.productos.map((p) => ({ ref: p.ref, cantidad: 1 }))} />
                      <a href={enlaceWhatsApp(mensaje)} className={BOTON}>
                        Pedir este kit por WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section data-entra id="para-vender" aria-labelledby="titulo-para-vender" className="mt-20 scroll-mt-6 sm:mt-28">
          <h2 data-lineas id="titulo-para-vender" className="text-[clamp(1.875rem,3.5vw,2.75rem)]">
            Surtidos para vender
          </h2>
          <p className="mt-3 max-w-[38.46em]">
            Pedidos por mayor que ya pasan el mínimo de la primera compra ({formatoCOP(MINIMO_PRIMERA_COMPRA)}). Puedes
            cambiar cantidades o referencias: lo que cuenta es el total surtido.
          </p>
          <div className="mt-10 grid gap-16 sm:gap-24">
            {paraVender.map((s) => {
              const r = s.resumen;
              const mensaje = [
                `Hola, quiero el ${s.nombre.toLowerCase()} para vender:`,
                ...r.lineas.map((l) => `- ${l.ref} ${l.nombre} x${l.cantidad}`),
                `Total por mayor: ${formatoCOP(r.subtotalMayor)}`,
              ].join("\n");
              return (
                <article id={s.slug} key={s.slug} aria-labelledby={`titulo-${s.slug}`} className="grid scroll-mt-6 gap-5 sm:gap-8 lg:grid-cols-12">
                  <FotoGrupo
                    tarjetas={s.tarjetas}
                    sizes="(min-width: 1024px) 24vw, 60vw"
                    className="relative aspect-[4/3] overflow-hidden lg:col-span-5"
                  />
                  <div className="lg:col-span-7">
                    <h3 id={`titulo-${s.slug}`} className="text-[clamp(1.5rem,2.6vw,2.25rem)]">
                      {s.nombre}
                    </h3>
                    <p className="mt-3 max-w-[33.33em]">{s.idea}</p>
                    <table className="cifras mt-6 w-full text-left text-base">
                      <thead className="text-base text-tinta-suave">
                        <tr>
                          <th scope="col" className="py-2 pr-2 sm:pr-4 font-normal">
                            Producto
                          </th>
                          <th scope="col" className="py-2 pr-2 sm:pr-4 text-right font-normal">
                            {/* A 360 px la palabra entera desbordaba la tabla 7 px. */}
                            <abbr title="Cantidad" className="no-underline sm:hidden">
                              Cant.
                            </abbr>
                            <span className="max-sm:hidden">Cantidad</span>
                          </th>
                          <th scope="col" className="py-2 pr-2 sm:pr-4 text-right font-normal">
                            Pagas
                          </th>
                          <th scope="col" className="py-2 text-right font-normal">
                            Vale al detal
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.lineas.map((l) => (
                          <tr key={l.ref} className="odd:bg-fondo-hondo">
                            <td className="py-2 pr-2 sm:pr-4 pl-2">
                              {l.nombre} <span className="text-[0.9375rem] text-tinta-suave">{l.ref}</span>
                              {l.bloquesPromo > 0 && (
                                <span className="block text-[0.9375rem] text-beso-hondo">
                                  Promoción aplicada a {l.bloquesPromo} {l.bloquesPromo === 1 ? "bloque" : "bloques"}
                                </span>
                              )}
                            </td>
                            <td className="py-2 pr-2 sm:pr-4 text-right">{l.cantidad}</td>
                            <td className="py-2 pr-2 sm:pr-4 text-right">{formatoCOP(l.subtotalMayor)}</td>
                            <td className="py-2 pr-2 text-right">{formatoCOP(l.subtotalDetal)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="font-semibold">
                        <tr>
                          <th scope="row" className="pt-3 pr-2 sm:pr-4 pl-2 text-left">
                            Total
                          </th>
                          <td className="pt-3 pr-2 sm:pr-4 text-right">{r.unidades}</td>
                          <td className="pt-3 pr-2 sm:pr-4 text-right">
                            <span className="cifra-una">{formatoCOP(r.subtotalMayor)}</span>
                          </td>
                          <td className="pt-3 pr-2 text-right">
                            <span className="cifra-una">{formatoCOP(r.subtotalDetal)}</span>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                    <p className="cifras mt-4">
                      Vendiendo todo al precio sugerido ganas <strong className="font-semibold">{formatoCOP(s.ganancia)}</strong>.
                    </p>
                    <div className="mt-6 flex flex-wrap items-start gap-3">
                      <AgregarVarios lineas={r.lineas.map((l) => ({ ref: l.ref, cantidad: l.cantidad }))} />
                      <a href={enlaceWhatsApp(mensaje)} className={BOTON}>
                        Pedir este surtido por WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section data-entra id="del-catalogo" aria-labelledby="titulo-del-catalogo" className="mt-20 scroll-mt-6 sm:mt-28">
          <div data-entra className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 data-lineas id="titulo-del-catalogo" className="text-[clamp(1.875rem,3.5vw,2.75rem)]">
              Kits del catálogo
            </h2>
            <p className="cifras text-base text-tinta-suave">{delCatalogo.length} kits y sets</p>
          </div>
          <KitsEnTandas>
            {delCatalogo.map((p) => (
              <Fragment key={p.ref}>
                <TarjetaProducto t={aTarjeta(p)} titulo="h3" />
                {/* Tres líneas a lo sumo: la lista completa está en la ficha. */}
                {p.incluye && (
                  <p className="mt-2 line-clamp-3 text-base text-tinta-suave">
                    Incluye: {p.incluye.join(", ").replace(/^./, (c) => c.toLowerCase())}.
                  </p>
                )}
              </Fragment>
            ))}
          </KitsEnTandas>
        </section>
      </div>
      <BarraPedido />
    </Pagina>
  );
}
