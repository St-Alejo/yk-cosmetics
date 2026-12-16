import type { Metadata } from "next";
import Link from "next/link";
import { Migas } from "@/components/Migas";
import { Especimen } from "@/components/servicio/Especimen";
import { BODEGA, FACEBOOK, INSTAGRAM, LOCAL, TELEFONO, TIKTOK, WHATSAPP, enlaceWhatsApp } from "@/lib/contacto";
import { tarjetas } from "@/lib/portada";
import { TitularLineas } from "@/components/TitularLineas";
import { Pagina } from "@/components/Pagina";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Escríbele a YK Cosmetics por WhatsApp al ${TELEFONO}, síguenos en Instagram @ykcosmetics01 o visítanos en el Barrio Obrero de Pasto.`,
  alternates: { canonical: "/contacto" },
};

const ENLACE = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";

export default function PaginaContacto() {
  const fotos = tarjetas(["L010", "C147", "S024", "P078", "B007", "N005"]);
  const redes = [
    { nombre: "Instagram", usuario: "@ykcosmetics01", url: INSTAGRAM, texto: "Novedades, promociones y fotos de lindas clientas." },
    ...(TIKTOK ? [{ nombre: "TikTok", usuario: "", url: TIKTOK, texto: "Videos de los productos aplicados." }] : []),
    ...(FACEBOOK ? [{ nombre: "Facebook", usuario: "", url: FACEBOOK, texto: "Publicaciones y promociones." }] : []),
  ];
  return (
    <Pagina>
      <div className="marco pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Contacto", href: "/contacto" },
          ]}
        />
        <h1 className="titular-lineas mt-6 text-[clamp(2.5rem,6.4vw,5.5rem)] leading-[0.98] font-semibold">
          <TitularLineas partes={["Contacto"]} />
        </h1>
        <p className="mt-8 max-w-[32.05em] text-xl leading-relaxed">
          La forma más rápida es WhatsApp: por ahí se piden, se confirman y se pagan los pedidos, por mayor y al detal.
        </p>

        <div className="mt-12 grid gap-2 lg:grid-cols-12">
          <section data-entra aria-labelledby="whatsapp" className="flex flex-col justify-between bg-beso p-6 text-fondo sm:p-10 lg:col-span-7 lg:row-span-2">
            <h2 id="whatsapp" className="font-texto text-2xl font-semibold tracking-normal">
              WhatsApp
            </h2>
            <div className="mt-16">
              <p className="cifras font-titular text-[clamp(3rem,7.4vw,6.5rem)] leading-none font-semibold">{TELEFONO}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={enlaceWhatsApp("Hola YK, quiero hacer una consulta.")}
                  className="inline-flex min-h-14 items-center bg-fondo px-7 text-lg font-semibold text-tinta transition-colors hover:bg-tinta hover:text-fondo"
                >
                  Escribir por WhatsApp
                </a>
                <a
                  href={`tel:+${WHATSAPP}`}
                  className="inline-flex min-h-14 items-center bg-tinta px-7 text-lg font-semibold transition-colors hover:bg-beso-hondo"
                >
                  Llamar
                </a>
              </div>
            </div>
          </section>
          {redes.map((r) => (
            <section key={r.nombre} aria-label={r.nombre} className="bg-rosa-claro p-6 sm:p-8 lg:col-span-5">
              <h2 className="font-texto text-2xl font-semibold tracking-normal">{r.nombre}</h2>
              {r.usuario && <p className="mt-2 text-xl font-semibold">{r.usuario}</p>}
              <p className="mt-3 text-lg">{r.texto}</p>
              <a href={r.url} className={`${ENLACE} mt-4 hover:text-beso-hondo`}>
                Ver {r.nombre}
              </a>
            </section>
          ))}
          <section data-entra aria-labelledby="visitanos" className="bg-hueso p-6 sm:p-8 lg:col-span-5">
            <h2 id="visitanos" className="font-texto text-2xl font-semibold tracking-normal">
              Local y bodega
            </h2>
            <p className="mt-3 text-lg">
              {LOCAL}
              <br />
              {BODEGA}
            </p>
            <Link href="/tienda-pasto" className={`${ENLACE} mt-4 hover:text-beso-hondo`}>
              Cómo llegar y pedir cita
            </Link>
          </section>
        </div>

        <section data-entra aria-labelledby="antes" className="mt-28 grid gap-x-12 gap-y-10 sm:mt-40 lg:grid-cols-12">
          <div data-entra className="lg:col-span-5">
            <h2 data-lineas id="antes" className="text-[clamp(1.875rem,4vw,3.25rem)] font-semibold">
              Para que te respondan rápido
            </h2>
            <ul data-entra="filas" className="mt-8 grid gap-6 text-lg">
              <li>
                <strong className="font-semibold">Pide por referencia.</strong> Cada producto tiene su código (P034, L046…)
                y se copia con un toque desde la ficha.
              </li>
              <li>
                <strong className="font-semibold">Si es una lista larga,</strong> pégala en el{" "}
                <Link href="/mayoristas/pedido-rapido" className="font-semibold underline underline-offset-4 hover:text-beso">
                  pedido rápido
                </Link>{" "}
                y envíala desde la bolsa: llega ordenada y con el total.
              </li>
              <li>
                <strong className="font-semibold">Si vas a recoger,</strong> pide cita antes de ir.
              </li>
            </ul>
          </div>
          <ul data-entra="baldosas" className="grid grid-cols-3 gap-2 self-start lg:col-span-7">
            {fotos.map((t) => (
              <li key={t.ref}>
                <Especimen t={t} sizes="(min-width: 1024px) 18vw, 33vw" className="aspect-[4/5]" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Pagina>
  );
}
