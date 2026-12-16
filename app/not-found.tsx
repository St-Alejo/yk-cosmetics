import Link from "next/link";
import { categorias } from "@/lib/catalogo";
import { Pagina } from "@/components/Pagina";

export default function NoEncontrada() {
  return (
    <Pagina>
      <div className="marco pt-12 sm:pt-20">
        <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] font-semibold">Esta página no existe</h1>
        <p className="mt-4 max-w-xl text-lg">
          Puede que el enlace esté incompleto o que el producto ya no esté en el catálogo. Búscalo arriba por nombre o
          referencia, o entra por una categoría:
        </p>
        <ul className="mt-8 flex flex-wrap gap-2">
          {categorias.map((c) => (
            <li key={c.slug}>
              <Link href={`/${c.slug}`} className="flex min-h-11 items-center bg-fondo-hondo px-4 font-medium transition-colors hover:bg-rosa">
                {c.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Pagina>
  );
}
