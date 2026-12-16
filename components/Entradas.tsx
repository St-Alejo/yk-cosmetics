"use client";

import { useEffect } from "react";
import { cargarPartidor, cuandoLibre, type Partido, type Partidor } from "@/lib/movimiento";

/**
 * Entradas al hacer scroll. Tres maneras, según lo que marque `data-entra`:
 *  - `data-entra` (sin valor): las partes de la sección (título, texto, fotos) se destapan en orden.
 *  - `data-entra="filas"`: una lista que llega fila por fila.
 *  - `data-entra="baldosas"`: cada baldosa espera por su cuenta y las que aparecen juntas se
 *    escalonan, así una rejilla larga entra por filas a medida que se baja.
 *
 * Lo que ya se ve no se esconde nunca (ni la foto principal ni el título), sin JavaScript todo
 * está a la vista y con «reducir movimiento» no se esconde nada. Una pieza solo espera mientras
 * está en una franja justo debajo de la pantalla; más abajo sigue visible, así ninguna parte de
 * la página queda en blanco si alguien salta (la tecla Fin, la barra, una captura completa).
 * Se revisa en cada cuadro de scroll y no con IntersectionObserver, porque un salto largo se
 * salta piezas que nunca llegan a cruzar la pantalla.
 *
 * Las piezas se destapan con una máscara, sin recorrido (ver app/globals.css): con un
 * `transform` en marcha Chrome guardaba mal la posición para volver atrás. Al salir por un
 * enlace se sueltan las pendientes, y al volver atrás o adelante todo aparece de una vez, sin
 * repetir la entrada de lo que ya se vio. Las páginas que llegan por navegación del cliente se
 * registran con un MutationObserver.
 *
 * Los títulos con `data-lineas` (hijos directos de un contenedor) entran línea por línea: cuando
 * su contenedor empieza a esperar se parten en líneas con máscara (lib/movimiento.ts) y al
 * terminar la entrada vuelven a su texto de siempre. Si el partidor aún no llegó, el título
 * entra como un bloque más. El titular de la página (`.titular-lineas`) sube con CSS al cargar;
 * aquí solo se marca como visto, para que no repita la entrada al volver atrás.
 */
const ESPERA = "espera";
const ACTIVA = "activa";
const DURACION = 1700;
/** La pieza entra cuando su borde de arriba pasa este punto de la pantalla. */
const LLEGADA = 0.92;
/** Franja de espera: hasta 1,2 pantallas por debajo del borde inferior. */
const FRANJA = 2.2;

export function Entradas() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const vistos = new WeakSet<Element>();
    const pendientes = new Set<HTMLElement>();
    const partidos = new Map<HTMLElement, Partido>();
    let partir: Partidor | null = null;
    let volviendo = -Infinity;
    let cuadro = 0;

    function partirTitulos(contenedor: HTMLElement) {
      if (!partir) return;
      for (const titulo of contenedor.querySelectorAll<HTMLElement>(":scope > [data-lineas]:not(.yk-partido)")) {
        try {
          partidos.set(titulo, partir(titulo));
        } catch {
          // sin líneas: el título entra como bloque
        }
      }
    }
    function unir(titulos: Iterable<HTMLElement>) {
      for (const titulo of titulos) {
        partidos.get(titulo)?.revert();
        partidos.delete(titulo);
        titulo.classList.remove("yk-partido");
      }
    }
    function soltar(el: HTMLElement) {
      delete el.dataset.yk;
      unir(el.querySelectorAll<HTMLElement>(":scope > .yk-partido"));
    }

    function entrar(el: HTMLElement, orden: number) {
      el.style.setProperty("--orden", String(orden));
      el.dataset.yk = ACTIVA;
      const hijos = el.dataset.entra === "baldosas" ? 0 : Math.min(el.children.length, 10);
      window.setTimeout(() => {
        if (el.dataset.yk === ACTIVA) soltar(el);
      }, DURACION + hijos * 90 + orden * 70);
    }

    function revisar() {
      cuadro = 0;
      const alto = window.innerHeight;
      // Primero se mide todo y después se escribe, para no forzar el cálculo en cada pieza.
      const llegan: HTMLElement[] = [];
      const esperan: HTMLElement[] = [];
      const sueltan: HTMLElement[] = [];
      for (const el of pendientes) {
        const r = el.getBoundingClientRect();
        if (r.height === 0) continue; // oculta (página guardada por Next): espera a verse
        if (r.bottom <= 0) {
          pendientes.delete(el); // ya quedó atrás: se ve sin entrada
          sueltan.push(el);
        } else if (r.top < alto * LLEGADA) {
          pendientes.delete(el);
          if (el.dataset.yk === ESPERA) llegan.push(el);
          else sueltan.push(el); // ya estaba a la vista al llegar o tras un salto
        } else if (r.top < alto * FRANJA) {
          if (el.dataset.yk !== ESPERA) esperan.push(el);
        } else if (el.dataset.yk === ESPERA) {
          sueltan.push(el); // quedó lejos: se ve mientras tanto
        }
      }
      for (const el of sueltan) soltar(el);
      for (const el of esperan) {
        el.dataset.yk = ESPERA;
        partirTitulos(el);
      }
      llegan.forEach((el, i) => entrar(el, i));
    }
    function programar() {
      if (!cuadro) cuadro = requestAnimationFrame(revisar);
    }

    function candidato(el: HTMLElement) {
      if (vistos.has(el)) return;
      vistos.add(el);
      if (performance.now() - volviendo < 1500) return;
      pendientes.add(el);
    }

    function registrar(raiz: ParentNode) {
      const marcados = raiz.querySelectorAll<HTMLElement>("[data-entra]");
      const lista = raiz instanceof HTMLElement && raiz.matches("[data-entra]") ? [raiz, ...marcados] : marcados;
      for (const el of lista) {
        if (el.dataset.entra === "baldosas") {
          for (const hijo of el.children) candidato(hijo as HTMLElement);
        } else {
          Array.from(el.children).forEach((hijo, i) => (hijo as HTMLElement).style.setProperty("--i", String(i)));
          candidato(el);
        }
      }
    }

    function aquietarTitulares() {
      for (const h of document.querySelectorAll<HTMLElement>(".titular-lineas")) h.dataset.visto = "";
    }
    function soltarTodo() {
      pendientes.clear();
      for (const el of document.querySelectorAll<HTMLElement>("[data-yk]")) delete el.dataset.yk;
      unir(document.querySelectorAll<HTMLElement>(".yk-partido"));
      aquietarTitulares();
    }
    function marcarSiTermino(titular: HTMLElement) {
      if (!titular.getAnimations({ subtree: true }).some((a) => a.playState === "running")) {
        titular.dataset.visto = "";
      }
    }
    function alTerminar(e: AnimationEvent) {
      if (e.animationName !== "linea-sube") return;
      const titular = (e.target as Element).closest<HTMLElement>(".titular-lineas");
      if (titular) marcarSiTermino(titular);
    }
    function alVolver() {
      volviendo = performance.now();
      soltarTodo();
    }
    function alSalir(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a instanceof HTMLAnchorElement && a.target !== "_blank" && a.origin === location.origin) soltarTodo();
    }

    // Si la pantalla cambia de ancho o crece mucho (girar el celular, una captura de página
    // completa), todo aparece de una vez; la barra de direcciones del celular solo cambia unos
    // pocos pixeles de alto y sigue la entrada normal.
    let ancho = window.innerWidth;
    let altoAntes = window.innerHeight;
    function alCambiarTamano() {
      const salto = window.innerWidth !== ancho || window.innerHeight > altoAntes * 1.5;
      ancho = window.innerWidth;
      altoAntes = window.innerHeight;
      if (salto) soltarTodo();
      else programar();
    }

    registrar(document);
    revisar();
    // Si el titular terminó de subir antes de que este script llegara, ya cuenta como visto.
    for (const titular of document.querySelectorAll<HTMLElement>(".titular-lineas")) marcarSiTermino(titular);

    let vivo = true;
    const cancelarCarga = cuandoLibre(() => {
      cargarPartidor().then(
        (p) => {
          if (!vivo) return;
          partir = p;
          for (const el of document.querySelectorAll<HTMLElement>('[data-yk="espera"]')) partirTitulos(el);
        },
        () => {
          // sin red o sin el archivo: los títulos siguen entrando como bloque
        },
      );
    });

    const mo = new MutationObserver((cambios) => {
      for (const c of cambios) {
        for (const nodo of c.addedNodes) {
          if (!(nodo instanceof HTMLElement)) continue;
          if (nodo.parentElement?.dataset.entra === "baldosas") candidato(nodo);
          registrar(nodo);
        }
      }
      programar();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", programar, { passive: true });
    window.addEventListener("resize", alCambiarTamano);
    window.addEventListener("popstate", alVolver);
    document.addEventListener("click", alSalir, true);
    document.addEventListener("animationend", alTerminar);

    return () => {
      vivo = false;
      cancelarCarga();
      document.removeEventListener("animationend", alTerminar);
      cancelAnimationFrame(cuadro);
      mo.disconnect();
      window.removeEventListener("scroll", programar);
      window.removeEventListener("resize", alCambiarTamano);
      window.removeEventListener("popstate", alVolver);
      document.removeEventListener("click", alSalir, true);
    };
  }, []);

  return null;
}
