import Link from "next/link";
import { PROMO_INSTAGRAM } from "@/lib/promo";

/** Aviso de la promoción de Instagram (lib/promo.ts). Apagado por defecto: no pinta nada. */
export function AvisoPromo() {
  if (!PROMO_INSTAGRAM.activa) return null;
  return (
    <p className="bg-tinta text-fondo">
      <span className="marco flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 py-2 text-base">
        {PROMO_INSTAGRAM.texto}
        <Link href="/pedido" className="font-semibold underline underline-offset-4 hover:text-rosa">
          Armar mi pedido
        </Link>
      </span>
    </p>
  );
}
