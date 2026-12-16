import Link from "next/link";
import { esquemaMigas } from "@/lib/esquema";
import { DatosEstructurados } from "./DatosEstructurados";

/**
 * Ruta de migas: «Inicio / Ojos / Pestañinas». El último paso es la página actual. Lleva su
 * BreadcrumbList en JSON-LD, así toda página con migas lo declara igual (PLAN §6).
 */
export function Migas({ pasos }: { pasos: { nombre: string; href: string }[] }) {
  return (
    <nav aria-label="Estás en">
      <DatosEstructurados datos={esquemaMigas(pasos)} />
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-tinta-suave">
        {pasos.map((p, i) => {
          const ultimo = i === pasos.length - 1;
          return (
            <li key={p.href} className="flex items-center gap-2">
              {ultimo ? (
                <span aria-current="page" className="text-tinta">
                  {p.nombre}
                </span>
              ) : (
                <>
                  <Link href={p.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-beso hover:underline">
                    {p.nombre}
                  </Link>
                  <span aria-hidden>/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
