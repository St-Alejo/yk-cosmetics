"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Por encima de esta altura la fila nunca se esconde (la cabecera aún se ve entera). */
const ARRIBA = 160;
/** Movimiento mínimo para cambiar de sentido: el temblor del dedo no la hace parpadear. */
const UMBRAL = 8;

/**
 * Fila de categorías. En el celular se desliza de lado, de borde a borde, y va pegada bajo la
 * cabecera: al bajar se esconde detrás de ella y al subir vuelve (html[data-bajando], con
 * transform en app/celular.css, así no mueve el contenido).
 */
export function NavCategorias({ categorias }: { categorias: { slug: string; nombre: string }[] }) {
  const actual = usePathname().split("/")[1] ?? "";

  useEffect(() => {
    const html = document.documentElement;
    const celular = window.matchMedia("(width < 48rem)");
    let ultimo = window.scrollY;
    let marco = 0;
    const revisar = () => {
      marco = 0;
      const y = window.scrollY;
      if (!celular.matches || y < ARRIBA) {
        html.removeAttribute("data-bajando");
        ultimo = y;
        return;
      }
      if (y > ultimo + UMBRAL) html.setAttribute("data-bajando", "");
      else if (y < ultimo - UMBRAL) html.removeAttribute("data-bajando");
      else return;
      ultimo = y;
    };
    const alMover = () => {
      if (!marco) marco = requestAnimationFrame(revisar);
    };
    window.addEventListener("scroll", alMover, { passive: true });
    return () => {
      cancelAnimationFrame(marco);
      window.removeEventListener("scroll", alMover);
      html.removeAttribute("data-bajando");
    };
  }, []);

  return (
    <nav aria-label="Categorías" className="nav-categorias marco xl:hidden">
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
