"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Fila de categorías. En el celular se desliza de lado, de borde a borde. */
export function NavCategorias({ categorias }: { categorias: { slug: string; nombre: string }[] }) {
  const actual = usePathname().split("/")[1] ?? "";
  return (
    <nav aria-label="Categorías" className="marco">
      <ul className="-mx-[var(--margen)] flex gap-1 overflow-x-auto px-[calc(var(--margen)-0.75rem)] pb-2 [scrollbar-width:none]">
        {categorias.map((c) => {
          const activa = c.slug === actual;
          return (
            <li key={c.slug} className="shrink-0">
              <Link
                href={`/${c.slug}`}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-11 items-center px-3 text-base font-medium whitespace-nowrap transition-colors hover:text-beso ${activa ? "text-beso underline decoration-2 underline-offset-8" : ""}`}
              >
                {c.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
