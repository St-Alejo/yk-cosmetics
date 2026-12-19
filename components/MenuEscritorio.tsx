"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

interface Item {
  slug: string;
  nombre: string;
  /** El panel ya pintado en el servidor (components/MenuCategorias.tsx); null si no tiene. */
  panel: ReactNode;
}

/**
 * Fila de categorías de la cabecera de escritorio con sus paneles. El puntero los abre con CSS
 * (app/cabecera.css, sin JavaScript); aquí va el teclado (PLAN-R9 §3):
 * - Flecha izquierda y derecha pasan de una categoría a otra.
 * - Flecha abajo (o arriba) abre el panel y entra en él; dentro, las flechas recorren sus enlaces.
 * - Escape lo cierra y el foco vuelve a la categoría; salir con Tab también lo cierra.
 * Un clic en un enlace cierra el panel aunque el puntero siga encima, hasta que salga.
 */
export function MenuEscritorio({ items }: { items: Item[] }) {
  const actual = usePathname().split("/")[1] ?? "";
  const [abierto, setAbierto] = useState<string | null>(null);
  const [cerrado, setCerrado] = useState<string | null>(null);
  const lista = useRef<HTMLUListElement>(null);

  const enlaces = () => [...(lista.current?.querySelectorAll<HTMLAnchorElement>(":scope > li > .menu-enlace") ?? [])];
  const delPanel = (li: Element) => [...li.querySelectorAll<HTMLAnchorElement>(".menu-panel a")];

  function abrir(slug: string, li: Element, hacia: "primero" | "ultimo") {
    flushSync(() => {
      setCerrado(null);
      setAbierto(slug);
    });
    const ls = delPanel(li);
    (hacia === "primero" ? ls[0] : ls.at(-1))?.focus();
  }

  function tecla(e: KeyboardEvent<HTMLUListElement>) {
    const a = (e.target as Element).closest("a");
    const li = a?.closest<HTMLLIElement>(".menu-item");
    if (!a || !li) return;
    const slug = li.dataset.slug!;
    const enPanel = !!a.closest(".menu-panel");
    const tops = enlaces();
    const i = tops.indexOf(li.querySelector<HTMLAnchorElement>(".menu-enlace")!);
    const tienePanel = !!li.querySelector(".menu-panel");

    switch (e.key) {
      case "ArrowRight":
      case "ArrowLeft": {
        e.preventDefault();
        const paso = e.key === "ArrowRight" ? 1 : -1;
        setAbierto(null);
        tops[(i + paso + tops.length) % tops.length]?.focus();
        break;
      }
      case "ArrowDown":
      case "ArrowUp": {
        if (!tienePanel) return;
        e.preventDefault();
        if (!enPanel) {
          abrir(slug, li, e.key === "ArrowDown" ? "primero" : "ultimo");
          break;
        }
        const ls = delPanel(li);
        const j = ls.indexOf(a);
        const k = e.key === "ArrowDown" ? (j + 1) % ls.length : (j - 1 + ls.length) % ls.length;
        ls[k]?.focus();
        break;
      }
      case "Home":
      case "End": {
        if (!enPanel) return;
        e.preventDefault();
        const ls = delPanel(li);
        (e.key === "Home" ? ls[0] : ls.at(-1))?.focus();
        break;
      }
      case "Escape": {
        if (!enPanel && abierto !== slug) return;
        e.preventDefault();
        setAbierto(null);
        setCerrado(slug);
        li.querySelector<HTMLAnchorElement>(".menu-enlace")?.focus();
        break;
      }
    }
  }

  function salir(e: FocusEvent<HTMLUListElement>) {
    if (!abierto) return;
    const li = lista.current?.querySelector(`[data-slug="${abierto}"]`);
    if (!li?.contains(e.relatedTarget as Node | null)) setAbierto(null);
  }

  return (
    <nav aria-label="Categorías" className="menu hidden xl:flex">
      <span id="menu-ayuda" hidden>
        Con la flecha abajo se abren sus secciones.
      </span>
      <ul ref={lista} className="menu-lista" onKeyDown={tecla} onBlur={salir}>
        {items.map((it) => (
          <li
            key={it.slug}
            data-slug={it.slug}
            data-abierto={abierto === it.slug ? "" : undefined}
            data-cerrado={cerrado === it.slug ? "" : undefined}
            className="menu-item"
            onPointerEnter={() => abierto && abierto !== it.slug && setAbierto(null)}
            onPointerLeave={() => cerrado === it.slug && setCerrado(null)}
            onClick={(e) => {
              if ((e.target as Element).closest("a")) {
                setAbierto(null);
                setCerrado(it.slug);
              }
            }}
          >
            <Link
              href={`/${it.slug}`}
              aria-current={it.slug === actual ? "page" : undefined}
              aria-describedby={it.panel ? "menu-ayuda" : undefined}
              aria-expanded={it.panel ? abierto === it.slug : undefined}
              aria-controls={it.panel ? `menu-${it.slug}` : undefined}
              className="menu-enlace"
            >
              {it.nombre}
            </Link>
            {it.panel && (
              <div id={`menu-${it.slug}`} className="menu-panel">
                {it.panel}
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
