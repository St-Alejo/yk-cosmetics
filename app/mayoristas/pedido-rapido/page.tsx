import type { Metadata } from "next";
import { PedidoRapido } from "@/components/bolsa/PedidoRapido";
import { Migas } from "@/components/Migas";
import { MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";
import { Pagina } from "@/components/Pagina";

export const metadata: Metadata = {
  title: "Pedido rápido por referencia",
  description: `Pega tu lista de referencias y cantidades y arma tu pedido por mayor de YK Cosmetics en segundos. Precio por mayor desde ${formatoCOP(MINIMO_PRIMERA_COMPRA)} surtidos.`,
  alternates: { canonical: "/mayoristas/pedido-rapido" },
};

export default function PaginaPedidoRapido() {
  return (
    <Pagina>
      <div className="marco pt-8 sm:pt-12">
        <Migas
          pasos={[
            { nombre: "Inicio", href: "/" },
            { nombre: "Pedido rápido", href: "/mayoristas/pedido-rapido" },
          ]}
        />
        <h1 className="mt-6 text-[clamp(2.25rem,6vw,4.5rem)] font-semibold">Pedido rápido por referencia</h1>
        <p className="mt-5 max-w-[38.46em] text-lg">
          Escribe cada referencia con su cantidad, o pega la lista que mandarías por WhatsApp. Lo que no esté en el
          catálogo se marca y el resto pasa a tu bolsa. Precio por mayor desde {formatoCOP(MINIMO_PRIMERA_COMPRA)}{" "}
          surtidos ({formatoCOP(MINIMO_RECOMPRA)} si ya has comprado antes).
        </p>
        <PedidoRapido />
      </div>
    </Pagina>
  );
}
