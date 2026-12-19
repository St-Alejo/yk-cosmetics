import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { Migas } from "@/components/Migas";
import { BarraDemo } from "@/components/portada/BarraDemo";
import { Especimen } from "@/components/servicio/Especimen";
import { productos } from "@/lib/catalogo";
import { enlaceWhatsApp } from "@/lib/contacto";
import { esquemaPreguntas } from "@/lib/esquema";
import { tarjetas } from "@/lib/portada";
import { MARGEN_DETAL_POR_CIEN, MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";
import { PASOS_MAYOR, PREGUNTAS_MAYOR } from "@/lib/servicio";
import { rutaProducto } from "@/lib/tarjeta";
import { TitularLineas } from "@/components/TitularLineas";
import { Pagina } from "@/components/Pagina";
import { Rueda } from "@/components/Rueda";

export const metadata: Metadata = {
  title: "Maquillaje al por mayor en Pasto",
  description: `Compra maquillaje al por mayor en Pasto, Nariño: ${productos.length} referencias, precio por mayor desde ${formatoCOP(MINIMO_PRIMERA_COMPRA)} surtidos (${formatoCOP(MINIMO_RECOMPRA)} en recompras), pedido por WhatsApp y envíos a toda Colombia.`,
  alternates: { canonical: "/mayoristas" },
};

/** Los cuatro especímenes del primer pantallazo: lo que más piden las emprendedoras. */
const REFS_PORTADA = ["P004", "L046", "C029", "S001"];
/** Ejemplo de ganancia con referencias que se piden por docena. */
const REFS_GANANCIA = ["P034", "L046", "A006", "L002", "R009"];

const BOTON = "inline-flex min-h-14 items-center justify-center px-7 text-lg font-semibold transition-colors";

export default function PaginaMayoristas() {
  const portada = tarjetas(REFS_PORTADA);
  const ejemplo = tarjetas(REFS_GANANCIA);

  return (
    <Pagina>
      <DatosEstructurados datos={esquemaPreguntas(PREGUNTAS_MAYOR)} />
      <div className="marco pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Por mayor", href: "/mayoristas" },
          ]}
        />
        <div className="mt-6 grid items-center gap-x-12 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="titular-lineas text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[0.98]">
              <TitularLineas partes={["Maquillaje al por", "mayor en Pasto"]} />
            </h1>
            <p className="mt-8 max-w-[29.49em] text-xl leading-relaxed">
              Surte tu negocio con las {productos.length} referencias de YK: precio por mayor desde{" "}
              {formatoCOP(MINIMO_PRIMERA_COMPRA)} surtidos, pedido por WhatsApp y envíos a toda Colombia.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/mayoristas/pedido-rapido" className={`${BOTON} bg-beso text-white hover:bg-beso-hondo`}>
                <Rueda>Hacer mi pedido rápido</Rueda>
              </Link>
              <Link href="/kits#para-vender" className={`${BOTON} bg-fondo-hondo hover:bg-rosa`}>
                <Rueda>Ver surtidos para vender</Rueda>
              </Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-2 lg:col-span-6">
            {portada.map((t, i) => (
              <li key={t.ref}>
                <Especimen
                  t={t}
                  sizes="(min-width: 1024px) 24vw, 50vw"
                  prioridad={i < 2}
                  className="aspect-square"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section data-entra aria-labelledby="minimos" className="marco mt-20 sm:mt-40">
        <h2 data-lineas id="minimos" className="text-[clamp(1.875rem,4vw,3.25rem)]">
          Los mínimos, sin letra pequeña
        </h2>
        <div className="mt-8 grid gap-2 md:mt-10 md:grid-cols-3">
          <div className="bg-beso p-5 text-fondo sm:p-8">
            <p className="cifras font-titular text-[clamp(3rem,6vw,5rem)] leading-none max-md:text-[2.75rem]">
              {formatoCOP(MINIMO_PRIMERA_COMPRA)}
            </p>
            <p className="mt-6 max-w-[19.23em] text-lg max-md:mt-3 max-md:text-base">
              en tu primera compra, sumando todo el pedido a precio por mayor.
            </p>
          </div>
          <div className="bg-rosa-claro p-5 sm:p-8">
            <p className="cifras font-titular text-[clamp(3rem,6vw,5rem)] leading-none max-md:text-[2.75rem]">
              {formatoCOP(MINIMO_RECOMPRA)}
            </p>
            <p className="mt-6 max-w-[19.23em] text-lg max-md:mt-3 max-md:text-base">cuando ya nos has comprado antes. Lo marcas en la bolsa.</p>
          </div>
          <div className="bg-hueso p-5 sm:p-8">
            <p className="cifras font-titular text-[clamp(3rem,6vw,5rem)] leading-none max-md:text-[2.75rem]">
              +{MARGEN_DETAL_POR_CIEN - 100} %
            </p>
            <p className="mt-6 max-w-[19.23em] text-lg max-md:mt-3 max-md:text-base">
              es el precio de venta que sugerimos sobre el precio por mayor. El tuyo lo pones tú.
            </p>
          </div>
        </div>
        <p className="mt-6 max-w-[41.02em] text-lg">
          Por debajo del mínimo la bolsa cobra al detal y te dice cuánto falta. Las referencias se mezclan como quieras:
          cuenta el total surtido, no cada producto.
        </p>
      </section>

      <section data-entra aria-labelledby="pasos" className="marco mt-20 grid gap-x-12 gap-y-10 sm:mt-40 lg:grid-cols-12">
        <div data-entra className="lg:col-span-6">
          <h2 data-lineas id="pasos" className="text-[clamp(1.875rem,4vw,3.25rem)]">
            Así haces tu pedido
          </h2>
          <ol data-entra="filas" className="mt-8 grid gap-6">
            {PASOS_MAYOR.map((p) => (
              <li key={p.titulo} className="border-l-4 border-beso pl-5">
                <h3 className="font-texto text-xl font-semibold tracking-normal">{p.titulo}</h3>
                <p className="mt-2 max-w-[33.33em] text-lg">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="bg-rosa p-6 sm:p-8 lg:col-span-6 lg:self-start">
          <BarraDemo />
        </div>
      </section>

      <section data-entra aria-labelledby="ganancia" className="marco mt-20 sm:mt-40">
        <h2 data-lineas id="ganancia" className="text-[clamp(1.875rem,4vw,3.25rem)]">
          Cuánto ganas con una docena
        </h2>
        <p className="mt-4 max-w-[38.46em] text-lg">
          Referencias que las emprendedoras piden por docena, con el precio por mayor del catálogo y el precio de venta
          sugerido.
        </p>
        <div className="mt-8">
          <table className="cifras w-full text-left text-base sm:text-lg">
            <thead className="text-base text-tinta-suave">
              <tr>
                <th scope="col" className="py-3 pr-3 pl-2 font-normal sm:pr-4 sm:pl-3">
                  Producto
                </th>
                <th scope="col" className="py-3 pr-3 text-right font-normal sm:pr-4">
                  Por mayor
                </th>
                <th scope="col" className="py-3 pr-3 text-right font-normal sm:pr-4">
                  Se vende a
                </th>
                <th scope="col" className="py-3 pr-2 text-right font-normal sm:pr-3">
                  Ganas por docena
                </th>
              </tr>
            </thead>
            <tbody data-entra="filas">
              {ejemplo.map((t) => (
                <tr key={t.ref} className="odd:bg-fondo-hondo">
                  <th scope="row" className="py-3 pr-3 pl-2 font-normal sm:pr-4 sm:pl-3">
                    <Link href={rutaProducto(t.slug)} className="font-semibold hover:text-beso hover:underline">
                      {t.nombre}
                    </Link>{" "}
                    <span className="block text-[0.9375rem] text-tinta-suave sm:inline sm:text-base">Ref. {t.ref}</span>
                  </th>
                  <td className="py-3 pr-3 text-right sm:pr-4">{formatoCOP(t.mayor)}</td>
                  <td className="py-3 pr-3 text-right sm:pr-4">{formatoCOP(t.detal)}</td>
                  <td className="py-3 pr-3 text-right font-semibold">{formatoCOP((t.detal - t.mayor) * 12)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section data-entra aria-labelledby="preguntas" className="marco mt-20 sm:mt-40">
        <h2 data-lineas id="preguntas" className="text-[clamp(1.875rem,4vw,3.25rem)]">
          Preguntas de mayoristas
        </h2>
        {/* En el celular, un acordeón (eran 1.750 px de texto corrido); desde 768 px se ven todas
            abiertas, como antes (globals.css, .pregunta). */}
        <div data-entra="filas" className="mt-8 grid gap-2 md:mt-10 md:grid-cols-2 md:gap-x-12 md:gap-y-10">
          {PREGUNTAS_MAYOR.map((q) => (
            <details key={q.pregunta} className="pregunta">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 font-texto text-xl font-semibold tracking-normal">
                <span>{q.pregunta}</span>
                <span aria-hidden className="pregunta-signo">
                  +
                </span>
              </summary>
              <p className="max-w-[35.9em] pb-5 text-lg">{q.respuesta}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="cierre" className="mt-20 bg-beso py-16 text-fondo sm:mt-40 sm:py-24">
        <div data-entra className="marco grid items-end gap-8 lg:grid-cols-12">
          <div data-entra className="lg:col-span-7">
            <h2 data-lineas id="cierre" className="text-[clamp(2rem,5vw,4rem)]">
              ¿Ya tienes tu lista?
            </h2>
            <p className="mt-5 max-w-[30.77em] text-xl">
              Pégala tal como la mandarías por WhatsApp: el sitio la convierte en bolsa y te dice si ya llegaste al
              mínimo.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link href="/mayoristas/pedido-rapido" className={`${BOTON} bg-fondo text-tinta hover:bg-tinta hover:text-fondo`}>
              Pegar mi lista
            </Link>
            <a
              href={enlaceWhatsApp("Hola YK, quiero comprar por mayor. ¿Me ayudan con el pedido?")}
              className={`${BOTON} bg-tinta hover:bg-beso-hondo`}
            >
              Escribir por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </Pagina>
  );
}
