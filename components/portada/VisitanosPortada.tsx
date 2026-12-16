import Link from "next/link";
import { BODEGA, LOCAL, MAPA_BODEGA, MAPA_LOCAL, TELEFONO, enlaceWhatsApp } from "@/lib/contacto";
import { DOMICILIO_PASTO, formatoCOP } from "@/lib/precios";
import { baldosa, srcFoto, type Tarjeta } from "@/lib/tarjeta";

const ANCHOS = ["w-[112px] sm:w-[150px]", "w-[84px] sm:w-[112px]", "w-[168px] sm:w-[225px]"];

function Tira({ fotos, copia = false }: { fotos: Tarjeta[]; copia?: boolean }) {
  return (
    <ul className="flex gap-2 pr-2" aria-hidden={copia || undefined}>
      {fotos.map((t, i) => (
        <li key={t.ref} className={`relative h-[110px] shrink-0 sm:h-[150px] ${ANCHOS[i % ANCHOS.length]} ${baldosa(t.ref)}`}>
          {t.foto && (
            // eslint-disable-next-line @next/next/no-img-element -- fotos pregeneradas
            <img
              src={srcFoto(t.foto.base, 400)}
              width={800}
              height={1000}
              alt={copia ? "" : t.nombre}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-contain"
            />
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Local, bodega, envíos y pagos (dirección: «photo strip, three-cell bar»). Los medios de pago
 * van en genérico: los datos para pagar se mandan por WhatsApp al confirmar (PLAN, privacidad).
 */
export function VisitanosPortada({ fotos }: { fotos: Tarjeta[] }) {
  return (
    <section aria-labelledby="titulo-visitanos" className="mt-28 overflow-hidden bg-beso pt-12 pb-16 text-fondo sm:mt-40 sm:pb-20">
      <div className="marquesina">
        <Tira fotos={fotos} />
        <Tira fotos={fotos} copia />
      </div>
      <div data-entra className="marco">
        <h2 data-lineas id="titulo-visitanos" className="mt-14 text-[clamp(2rem,9vw,3.75rem)] font-semibold sm:mt-18 lg:text-[clamp(2.25rem,4vw,3.75rem)]">
          Visítanos en Pasto
        </h2>
        <div className="mt-10 grid gap-2 sm:grid-cols-3">
          <a
            href={MAPA_LOCAL}
            className="flex min-h-15 flex-col justify-center bg-beso-hondo px-6 py-4 transition-colors hover:bg-fondo hover:text-tinta sm:min-h-24"
          >
            <span className="text-sm">Local</span>
            <span className="text-lg font-semibold">{LOCAL.replace(", Pasto", "")}</span>
          </a>
          <a
            href={MAPA_BODEGA}
            className="flex min-h-15 flex-col justify-center bg-beso-hondo px-6 py-4 transition-colors hover:bg-fondo hover:text-tinta sm:min-h-24"
          >
            <span className="text-sm">Bodega</span>
            <span className="text-lg font-semibold">{BODEGA.replace(", Pasto", "")}</span>
          </a>
          <a
            href={enlaceWhatsApp("Hola, quiero hacer un pedido.")}
            className="flex min-h-15 items-center justify-center bg-tinta px-6 text-lg font-semibold transition-colors hover:bg-fondo hover:text-tinta sm:min-h-24"
          >
            Escribir al {TELEFONO}
          </a>
        </div>
        <div className="mt-4 grid gap-4 text-base sm:grid-cols-3 sm:gap-2">
          <p>
            Domicilio en Pasto: {formatoCOP(DOMICILIO_PASTO.cercano)} en zona cercana y{" "}
            {formatoCOP(DOMICILIO_PASTO.periferico)} en la periferia. Al resto del país se cotiza por WhatsApp.{" "}
            <Link href="/envios-y-pagos" className="font-semibold underline underline-offset-4 hover:text-tinta">
              Envíos y pagos
            </Link>
          </p>
          <p>
            Ven con cita a ver los productos o a recoger tu pedido sin pagar domicilio.{" "}
            <Link href="/tienda-pasto" className="font-semibold underline underline-offset-4 hover:text-tinta">
              Cómo llegar
            </Link>
          </p>
          <p>
            Pagas por transferencia Bancolombia, Nequi o contra entrega en Pasto. Los datos de pago llegan por WhatsApp al
            confirmar el pedido.
          </p>
        </div>
      </div>
    </section>
  );
}
