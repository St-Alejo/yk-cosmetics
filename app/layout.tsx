import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { AvisoPromo } from "@/components/AvisoPromo";
import { Cabecera } from "@/components/Cabecera";
import { Pie } from "@/components/Pie";
import { SCRIPT_MODO } from "@/lib/modo-script";
import "./globals.css";

// Todo el sitio se genera en el build: catálogo estático, sin datos por petición.
export const ensureStatic = "navigation";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: {
    default: "YK Cosmetics · Maquillaje por mayor y al detal en Pasto",
    template: "%s | YK Cosmetics Pasto",
  },
  description:
    "Maquillaje, cuidado facial, brochas y accesorios por mayor y al detal en Pasto, Nariño. 653 referencias, envíos a toda Colombia y pedido por WhatsApp.",
  applicationName: "YK Cosmetics",
  // Propuesta simulada: no se indexa hasta que la dueña apruebe (decisión 8 del PLAN).
  robots: { index: false, follow: false },
  openGraph: {
    locale: "es_CO",
    siteName: "YK Cosmetics",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fffbfa",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-modo lo cambia el script antes de pintar (lib/modo.ts): de ahí suppressHydrationWarning.
    <html
      lang="es-CO"
      data-modo="detal"
      suppressHydrationWarning
      className={`${fraunces.variable} ${figtree.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_MODO }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <AvisoPromo />
        <Cabecera />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Pie />
      </body>
    </html>
  );
}
