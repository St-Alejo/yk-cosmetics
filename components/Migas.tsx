import Link from "next/link";

/** Ruta de migas: «Inicio / Ojos / Pestañinas». El último paso es la página actual. */
export function Migas({ pasos }: { pasos: { nombre: string; href: string }[] }) {
  return (
    <nav aria-label="Estás en">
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
                  <Link href={p.href} className="inline-flex min-h-8 items-center hover:text-beso hover:underline">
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
