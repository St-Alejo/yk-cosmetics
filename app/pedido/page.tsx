import type { Metadata } from "next";
import { Bolsa } from "@/components/bolsa/Bolsa";
import { Migas } from "@/components/Migas";
import { enlaceWhatsApp } from "@/lib/contacto";
import { Pagina } from "@/components/Pagina";

export const metadata: Metadata = {
  title: "Tu bolsa",
  description:
    "Tu pedido de YK Cosmetics: precio por mayor desde $150.000 surtidos, domicilio en Pasto o envío a tu ciudad, y envío del pedido por WhatsApp.",
  alternates: { canonical: "/pedido" },
  // La bolsa es de cada quien: no se indexa aunque el sitio sí.
  robots: { index: false, follow: true },
};

export default function PaginaPedido() {
  return (
    <Pagina>
      {/* La bolsa vive en el navegador: el HTML estático dice «Abriendo tu bolsa…» y el contenido
          llega después. Con una pantalla de alto como mínimo, el pie empieza fuera de la vista y no
          salta (CLS 0,36 → 0 en el celular con la bolsa vacía), como en /buscar. */}
      <div className="marco min-h-svh pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Tu bolsa", href: "/pedido" },
          ]}
        />
        <h1 className="mt-6 text-[clamp(2.25rem,6vw,4.5rem)] font-semibold">Tu bolsa</h1>
        <Bolsa />
        <noscript>
          <p className="mt-8 max-w-[41.66em] text-lg">
            La bolsa necesita JavaScript para guardar tu pedido en este navegador. También puedes{" "}
            <a href={enlaceWhatsApp("Hola YK, quiero hacer este pedido:")} className="font-semibold underline">
              escribirnos tu lista por WhatsApp
            </a>
            .
          </p>
        </noscript>
      </div>
    </Pagina>
  );
}
