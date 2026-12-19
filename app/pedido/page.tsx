import type { Metadata } from "next";
import { Bolsa, VistosSiVacia } from "@/components/bolsa/Bolsa";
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
          salta (CLS 0,36 → 0 en el celular con la bolsa vacía), como en /buscar. La pantalla de
          alto incluye «Vistos hace poco», que así queda pegado a la bolsa vacía y no después de un
          hueco. */}
      <div className="min-h-svh">
        <div className="marco pt-8 sm:pt-12">
          <Migas
            pasos={[
              { nombre: "Inicio", href: "/" },
              { nombre: "Tu bolsa", href: "/pedido" },
            ]}
          />
          <h1 className="mt-6 text-[clamp(2.25rem,6vw,4.5rem)]">Tu bolsa</h1>
          {/* Cómo funciona el pedido va en el HTML, antes que lo que lee el navegador: es lo primero
            que pinta la página (LCP sin esperar el JavaScript, PLAN-R9 §5). */}
          <p className="mt-4 max-w-[40em] text-[1.0625rem] sm:text-xl">
            Revisa cantidades y tonos, elige cómo te llega y envía el pedido por
            WhatsApp. YK te confirma existencias y te manda la foto del pedido
            antes de pagar.
          </p>
          <Bolsa />
          <noscript>
            <p className="mt-8 max-w-[41.66em] text-lg">
              La bolsa necesita JavaScript para guardar tu pedido en este
              navegador. También puedes{" "}
              <a
                href={enlaceWhatsApp("Hola YK, quiero hacer este pedido:")}
                className="font-semibold underline"
              >
                escribirnos tu lista por WhatsApp
              </a>
              .
            </p>
          </noscript>
        </div>
        {/* Con la bolsa vacía, las fichas que se abrieron hace poco (va a todo el ancho, como en la ficha). */}
        <VistosSiVacia />
      </div>
    </Pagina>
  );
}
