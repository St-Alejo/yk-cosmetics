/* Íconos propios: trazo de 2 px, puntas redondas, 24 × 24. Siempre decorativos (aria-hidden). */
import type { SVGProps } from "react";

function Icono(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      {...props}
    />
  );
}

export const Lupa = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Icono>
);

export const Cerrar = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icono>
);

export const Chulo = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icono>
);

export const Abajo = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icono>
);

/** Chevrón hacia la derecha (el «›» de la barra de anuncios); girado 180° es el anterior. */
export const Flecha = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icono>
);

export const Ajustes = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </Icono>
);

export const Copiar = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <rect x="8.5" y="8.5" width="11" height="11" />
    <path d="M15.5 8.5V4.5h-11v11h4" />
  </Icono>
);

export const Bolsa = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M5 8.5h14l-1.2 11.5H6.2L5 8.5Z" />
    <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
  </Icono>
);

export const Menos = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M6 12h12" />
  </Icono>
);

export const Cuadricula = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M5 5h5.5v5.5H5zM13.5 5H19v5.5h-5.5zM5 13.5h5.5V19H5zM13.5 13.5H19V19h-5.5z" />
  </Icono>
);

export const Filas = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M5 5h4v4H5zM5 15h4v4H5zM12 7h7M12 17h7" />
  </Icono>
);

export const Mas = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M12 6v12M6 12h12" />
  </Icono>
);

export const Casa = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M4.5 10.5 12 4.5l7.5 6V19.5h-5v-5h-5v5h-5Z" />
  </Icono>
);

/** Globo de conversación, para «escríbenos por WhatsApp» (sin el logo de la marca). */
export const Globo = (p: SVGProps<SVGSVGElement>) => (
  <Icono {...p}>
    <path d="M12 4.5c4.4 0 8 3 8 6.8s-3.6 6.8-8 6.8c-1 0-1.9-.1-2.8-.4L5 19.5l1.2-3.6C4.8 14.7 4 13.1 4 11.3 4 7.5 7.6 4.5 12 4.5Z" />
  </Icono>
);
