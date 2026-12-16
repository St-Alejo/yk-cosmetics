import type { Metadata } from "next";
import Link from "next/link";
import { Migas } from "@/components/Migas";
import { Especimen } from "@/components/servicio/Especimen";
import { enlaceWhatsApp } from "@/lib/contacto";
import { ENTREGAS } from "@/lib/envio";
import { tarjetas } from "@/lib/portada";
import { DOMICILIO_PASTO, formatoCOP } from "@/lib/precios";
import { AVISO_DATOS_DE_PAGO, MEDIOS_DE_PAGO } from "@/lib/servicio";
import { TitularLineas } from "@/components/TitularLineas";
import { Pagina } from "@/components/Pagina";
import { Rueda } from "@/components/Rueda";

export const metadata: Metadata = {
  title: "Envíos y pagos",
  description: `Domicilio en Pasto desde ${formatoCOP(DOMICILIO_PASTO.cercano)}, recogida sin costo en Barrio Obrero y envíos a toda Colombia con Envía o Interrapidísimo. Pagas por transferencia, Nequi o contra entrega en Pasto.`,
  alternates: { canonical: "/envios-y-pagos" },
};

const FONDOS = ["bg-rosa", "bg-hueso", "bg-rosa-claro", "bg-fondo-hondo"];

/** Del pedido a la puerta, en el orden en que pasa. */
const RECORRIDO = [
  { titulo: "Armas tu pedido", texto: "En la bolsa del sitio, en el pedido rápido o escribiéndonos la lista." },
  { titulo: "Lo envías por WhatsApp", texto: "Con la entrega que prefieres y tu ciudad, si es fuera de Pasto." },
  {
    titulo: "Te confirmamos con foto",
    texto: "Revisamos existencias, armamos el pedido y te mandamos la foto con el total.",
  },
  { titulo: "Pagas", texto: "Por transferencia o Nequi, o al recibir si es contra entrega en Pasto." },
  {
    titulo: "Lo recibes",
    texto: "Domicilio en Pasto, recogida en el local o despacho a tu ciudad por transportadora.",
  },
];

export default function PaginaEnviosYPagos() {
  const fotos = tarjetas(["A017", "B006", "C150", "N004"]);
  return (
    <Pagina>
      <div className="marco pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Envíos y pagos", href: "/envios-y-pagos" },
          ]}
        />
        <div className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="titular-lineas text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[0.98] font-semibold">
              <TitularLineas partes={["Envíos", "y pagos"]} />
            </h1>
            <p className="mt-8 max-w-[30.77em] text-xl leading-relaxed">
              Pides por WhatsApp, te confirmamos con la foto de tu pedido y pagas antes del despacho, o al recibir si estás
              en Pasto.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={enlaceWhatsApp("Hola YK, quiero cotizar un envío a mi ciudad.")}
                className="inline-flex min-h-14 items-center bg-beso px-7 text-lg font-semibold text-white transition-colors hover:bg-beso-hondo"
              >
                <Rueda>Cotizar un envío por WhatsApp</Rueda>
              </a>
              <Link
                href="/pedido"
                className="inline-flex min-h-14 items-center bg-fondo-hondo px-7 text-lg font-semibold transition-colors hover:bg-rosa"
              >
                Ver mi bolsa
              </Link>
            </div>
          </div>
          <ul className="grid grid-cols-4 gap-2 self-end lg:col-span-5">
            {fotos.map((t, i) => (
              <li key={t.ref}>
                <Especimen t={t} sizes="(min-width: 1024px) 10vw, 25vw" prioridad={i < 2} className="aspect-[4/5]" />
              </li>
            ))}
          </ul>
        </div>

        <section data-entra aria-labelledby="entregas" className="mt-24 sm:mt-32">
          <h2 data-lineas id="entregas" className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold">
            Cuatro formas de recibirlo
          </h2>
          <ul data-entra="baldosas" className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {ENTREGAS.map((e, i) => (
              <li key={e.id} className={`flex min-h-64 flex-col p-6 ${FONDOS[i]}`}>
                <p className="cifras font-titular text-[clamp(2.25rem,3.4vw,3rem)] leading-none font-semibold">
                  {e.costo === null ? "Se cotiza" : e.costo === 0 ? "Sin costo" : formatoCOP(e.costo)}
                </p>
                <h3 className="mt-6 font-texto text-xl font-semibold tracking-normal">{e.nombre}</h3>
                <p className="mt-2 text-lg">{e.detalle}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[41.02em] text-lg">
            Fuera de Pasto despachamos con Envía o Interrapidísimo. El valor depende de la ciudad y del peso del paquete; te
            lo decimos antes de que pagues.
          </p>
        </section>

        <section data-entra aria-labelledby="pagos" className="mt-28 grid gap-x-12 gap-y-8 sm:mt-40 lg:grid-cols-12">
          <div data-entra className="lg:col-span-5">
            <h2 data-lineas id="pagos" className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold">
              Cómo pagas
            </h2>
            <p className="mt-5 max-w-[28.2em] text-lg">{AVISO_DATOS_DE_PAGO}</p>
          </div>
          <dl data-entra="filas" className="grid gap-10 lg:col-span-7">
            {MEDIOS_DE_PAGO.map((m) => (
              <div key={m.nombre}>
                <dt className="font-titular text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-semibold">{m.nombre}</dt>
                <dd className="mt-2 max-w-[30.77em] text-lg">{m.texto}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section data-entra aria-labelledby="recorrido" className="mt-28 sm:mt-40">
          <h2 data-lineas id="recorrido" className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold">
            Del pedido a tu puerta
          </h2>
          <ol data-entra="filas" className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {RECORRIDO.map((r) => (
              <li key={r.titulo} className="border-t-4 border-tinta pt-4">
                <h3 className="font-texto text-xl font-semibold tracking-normal">{r.titulo}</h3>
                <p className="mt-2 text-lg">{r.texto}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Pagina>
  );
}
