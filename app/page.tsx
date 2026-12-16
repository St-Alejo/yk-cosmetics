import Link from "next/link";
import { categorias, productos } from "@/lib/catalogo";
import { MINIMO_PRIMERA_COMPRA, MINIMO_RECOMPRA, formatoCOP } from "@/lib/precios";

// Portada provisional de la fase 1: comprueba tokens, tipografías, logo y datos.
// La portada definitiva se construye en la fase 3 (PLAN, sección 3.1).

const baldosas = ["bg-rosa", "bg-lila", "bg-menta", "bg-cielo", "bg-crema"];

export default function Inicio() {
  return (
    <div className="marco">

      <section className="grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <h1 className="text-5xl font-semibold sm:text-7xl">Maquillaje por mayor y al detal en Pasto</h1>
        <p className="max-w-md text-lg">
          {productos.length} referencias del catálogo de YK, de las sombras a las brochas. Por mayor desde{" "}
          <span className="cifras font-semibold">{formatoCOP(MINIMO_PRIMERA_COMPRA)}</span> surtido la primera
          vez y <span className="cifras font-semibold">{formatoCOP(MINIMO_RECOMPRA)}</span> en recompras.
        </p>
      </section>

      <section aria-labelledby="categorias">
        <h2 id="categorias" className="mb-8 text-3xl font-semibold sm:text-4xl">
          Lo que hay en la tienda
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categorias.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/${c.slug}`}
                className={`${baldosas[i % baldosas.length]} flex aspect-[4/5] flex-col justify-between p-5 transition-colors hover:bg-rosa`}
              >
                <span className="font-titular text-2xl font-semibold leading-none sm:text-3xl">{c.nombre}</span>
                <span className="cifras text-base">
                  {c.productos} referencias · {c.subcategorias.length}{" "}
                  {c.subcategorias.length === 1 ? "sección" : "secciones"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
