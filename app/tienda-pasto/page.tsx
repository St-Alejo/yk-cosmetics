import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { FotoProducto } from "@/components/FotoProducto";
import { Migas } from "@/components/Migas";
import { MapaTienda } from "@/components/servicio/MapaTienda";
import { rangoDetal } from "@/lib/catalogo";
import {
  BODEGA,
  LOCAL,
  MAPA_BODEGA,
  MAPA_LOCAL,
  TELEFONO,
  enlaceWhatsApp,
} from "@/lib/contacto";
import { esquemaTienda } from "@/lib/esquema";
import { zonas } from "@/lib/portada";
import { baldosa } from "@/lib/tarjeta";
import { TitularLineas } from "@/components/TitularLineas";
import { Pagina } from "@/components/Pagina";
import { Rueda } from "@/components/Rueda";

export const metadata: Metadata = {
  title: "Tienda de maquillaje en Pasto, Barrio Obrero",
  description: `Local de YK Cosmetics en la ${LOCAL} y bodega en la ${BODEGA}. Ven con cita a ver tonos, recoge tu pedido sin costo o escríbenos al ${TELEFONO}.`,
  alternates: { canonical: "/tienda-pasto" },
};

const LUGARES = [
  {
    nombre: "Local",
    direccion: LOCAL,
    texto:
      "En la esquina, sobre la Carrera 23. Ves los productos en persona y recoges tu pedido.",
    mapa: MAPA_LOCAL,
    mensaje:
      "Hola YK, quiero ir al local. ¿Me confirman a qué hora puedo pasar?",
    accion: "Avisar que voy al local",
    fondo: "bg-rosa",
  },
  {
    nombre: "Bodega",
    direccion: BODEGA,
    texto:
      "En la misma cuadra del local. Aquí recoges, con cita, los pedidos grandes.",
    mapa: MAPA_BODEGA,
    mensaje: "Hola YK, quiero recoger mi pedido en la bodega. ¿Me dan cita?",
    accion: "Pedir cita en la bodega",
    fondo: "bg-rosa-claro",
  },
];

export default function PaginaTienda() {
  const lineas = zonas();
  return (
    <Pagina>
      <DatosEstructurados datos={esquemaTienda(rangoDetal())} />
      <div className="marco pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Tienda en Pasto", href: "/tienda-pasto" },
          ]}
        />
        <h1 className="titular-lineas mt-6 text-[clamp(2.125rem,5.6vw,5rem)] leading-[0.98] font-semibold">
          <TitularLineas partes={["Tienda de maquillaje", "en Pasto"]} />
        </h1>
        <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="max-w-[29.49em] text-xl leading-relaxed">
              Estamos en el Barrio Obrero: el local en la esquina de la Carrera
              23 y la bodega en la misma cuadra. Escríbenos antes de venir y te
              confirmamos la cita.
            </p>
            <a
              href={enlaceWhatsApp(
                "Hola YK, quiero ir a la tienda. ¿Me dan cita?",
              )}
              className="mt-8 inline-flex min-h-14 items-center bg-beso px-7 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo"
            >
              <Rueda>Pedir cita por WhatsApp</Rueda>
            </a>
            <ul className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {LUGARES.map((l) => (
                <li key={l.nombre} className={`flex flex-col p-6 ${l.fondo}`}>
                  <h2 className="font-texto text-2xl font-semibold tracking-normal">
                    {l.nombre}
                  </h2>
                  <p className="mt-2 text-xl font-semibold">{l.direccion}</p>
                  <p className="mt-3 max-w-[25.64em] text-lg">{l.texto}</p>
                  <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-base">
                    <a
                      href={l.mapa}
                      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-beso-hondo"
                    >
                      Cómo llegar
                    </a>
                    <a
                      href={enlaceWhatsApp(l.mensaje)}
                      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-beso-hondo"
                    >
                      {l.accion}
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <MapaTienda
              consulta="Carrera 23 # 8-04, Barrio Obrero, Pasto, Nariño, Colombia"
              enlace={MAPA_LOCAL}
              titulo="Mapa del local de YK Cosmetics en el Barrio Obrero de Pasto"
            />
          </div>
        </div>
      </div>

      <section data-entra aria-labelledby="visita" className="marco mt-28 sm:mt-40">
        <div data-entra className="bg-hueso p-6 sm:p-10">
          <h2
            data-lineas
            id="visita"
            className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold"
          >
            Antes de venir
          </h2>
          <dl data-entra="filas" className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-texto text-xl font-semibold tracking-normal">
                Con cita
              </dt>
              <dd className="mt-2 text-lg">
                Escríbenos al {TELEFONO} y te decimos a qué hora pasar, con tu
                pedido listo cuando llegues.
              </dd>
            </div>
            <div>
              <dt className="font-texto text-xl font-semibold tracking-normal">
                Recoger sin costo
              </dt>
              <dd className="mt-2 text-lg">
                Elige «Recoger en el local o la bodega» en la bolsa y no pagas
                domicilio.
              </dd>
            </div>
            <div>
              <dt className="font-texto text-xl font-semibold tracking-normal">
                Por mayor y al detal
              </dt>
              <dd className="mt-2 text-lg">
                Mismo catálogo en la tienda y en el sitio, con las mismas
                referencias para pedir.
              </dd>
            </div>
            <div>
              <dt className="font-texto text-xl font-semibold tracking-normal">
                Pagos
              </dt>
              <dd className="mt-2 text-lg">
                Transferencia Bancolombia o Nequi, y contra entrega si es en
                Pasto.{" "}
                <Link
                  href="/envios-y-pagos"
                  className="font-semibold underline underline-offset-4 hover:text-beso"
                >
                  Ver envíos y pagos
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section data-entra aria-labelledby="encuentras" className="marco mt-28 sm:mt-40">
        <h2
          data-lineas
          id="encuentras"
          className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold"
        >
          Lo que encuentras en la tienda
        </h2>
        <ul data-entra="baldosas" className="mt-10 grid grid-cols-2 gap-2 md:grid-cols-4">
          {lineas.map((z) => (
            <li key={z.slug}>
              <Link href={`/${z.slug}`} className="group block">
                <span
                  className={`relative block aspect-square overflow-hidden ${baldosa(z.t.ref)}`}
                >
                  <FotoProducto
                    foto={z.t.foto}
                    alt=""
                    sizes="(min-width: 768px) 24vw, 50vw"
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="text-lg font-semibold group-hover:text-beso">
                    {z.nombre}
                  </span>
                  <span className="cifras text-base text-tinta-suave">
                    {z.productos}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Pagina>
  );
}
