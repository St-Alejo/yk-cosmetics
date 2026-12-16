/**
 * Secuencia de fotogramas sobre un <canvas> 2D (PLAN-REDISENO §5): quien la usa decide qué
 * fotograma se ve (el scroll), aquí solo se descarga y se pinta. Sin WebGL ni librerías.
 *
 * - `manifest.json` en la carpeta base: { total, ancho, alto, fondo }; los fotogramas son
 *   `0001.webp`, `0002.webp`… Renderizados en Cycles (scripts/blender) y compuestos sobre el color
 *   de la sección (scripts/fotogramas.py), así el lienzo se funde con la página.
 * - Carga progresiva: 1 de cada 8, luego 1 de cada 4, 1 de cada 2 y el resto, de a seis; mientras
 *   falta el fotograma pedido se pinta el más cercano que ya llegó.
 * - Ajuste «cover» con punto de foco horizontal (`focoX`): si sobra ancho, se recorta alrededor del
 *   foco y no del centro.
 * - `destruir()` suelta las imágenes: Next guarda la página anterior oculta y no debe quedar memoria
 *   de fotogramas viva.
 */

type Manifest = { total: number; ancho: number; alto: number; fondo?: string };

const CONCURRENCIA = 6;
const PASOS = [8, 4, 2, 1];

export class Secuencia {
  private ctx: CanvasRenderingContext2D | null;
  private manifest: Manifest | null = null;
  private imgs: (HTMLImageElement | null)[] = [];
  private pedido = 0;
  private pintado = -1;
  private destruida = false;
  private cargando = false;
  total = 0;
  /** Fracción del ancho del fotograma que debe quedar a la vista cuando el lienzo es más angosto. */
  focoX = 0.5;
  /** Se llama cada vez que llega un fotograma (el primero sirve para mostrar el lienzo). */
  onProgreso?: (listos: number, total: number) => void;
  onFallo?: () => void;

  constructor(
    private lienzo: HTMLCanvasElement,
    private base: string,
  ) {
    this.ctx = lienzo.getContext("2d", { alpha: false });
  }

  async preparar(): Promise<boolean> {
    try {
      const r = await fetch(`${this.base}/manifest.json`, { cache: "force-cache" });
      if (!r.ok) throw new Error(String(r.status));
      const m = (await r.json()) as Manifest;
      if (!m.total) throw new Error("manifest sin total");
      this.manifest = m;
      this.total = m.total;
      this.imgs = new Array(m.total).fill(null);
      this.medir();
      return true;
    } catch {
      this.onFallo?.();
      return false;
    }
  }

  private url(i: number) {
    return `${this.base}/${String(i + 1).padStart(4, "0")}.webp`;
  }

  /** Descarga por pasos; se puede llamar más de una vez sin duplicar. */
  async cargar() {
    if (this.cargando || !this.manifest || this.destruida) return;
    this.cargando = true;
    const orden: number[] = [];
    const vistos = new Set<number>();
    for (const paso of PASOS)
      for (let i = 0; i < this.total; i += paso)
        if (!vistos.has(i)) {
          vistos.add(i);
          orden.push(i);
        }
    if (!vistos.has(this.total - 1)) orden.push(this.total - 1);

    let siguiente = 0;
    let listos = 0;
    let fallos = 0;
    const trabajador = async () => {
      while (siguiente < orden.length && !this.destruida) {
        const i = orden[siguiente++];
        if (this.imgs[i]) continue;
        const img = new Image();
        img.decoding = "async";
        img.src = this.url(i);
        try {
          await img.decode();
          if (this.destruida) return;
          this.imgs[i] = img;
          listos++;
          this.onProgreso?.(listos, this.total);
          this.pintar(this.pedido, true);
        } catch {
          if (++fallos > 8 && listos === 0) {
            this.onFallo?.();
            return;
          }
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCIA }, trabajador));
    this.cargando = false;
  }

  private cercano(i: number) {
    if (this.imgs[i]) return i;
    for (let d = 1; d < this.total; d++) {
      if (i - d >= 0 && this.imgs[i - d]) return i - d;
      if (i + d < this.total && this.imgs[i + d]) return i + d;
    }
    return -1;
  }

  /** Cómo cae el fotograma en el lienzo (en píxeles del lienzo): escala y desplazamiento. */
  encaje() {
    const m = this.manifest;
    if (!m) return null;
    const { width: w, height: h } = this.lienzo;
    const escala = Math.max(w / m.ancho, h / m.alto);
    const dw = m.ancho * escala;
    const dh = m.alto * escala;
    // Con sobra de ancho, el foco queda donde estaría centrado, sin dejar bordes vacíos.
    const dx = Math.min(0, Math.max(w - dw, w / 2 - this.focoX * dw));
    return { escala, dx, dy: (h - dh) / 2, dw, dh };
  }

  /** Pinta el fotograma `i` (o el más cercano que ya llegó). */
  pintar(i: number, forzar = false) {
    if (!this.ctx || !this.total) return -1;
    this.pedido = Math.max(0, Math.min(this.total - 1, Math.round(i)));
    const real = this.cercano(this.pedido);
    if (real < 0 || (real === this.pintado && !forzar)) return this.pintado;
    const e = this.encaje()!;
    this.ctx.drawImage(this.imgs[real]!, e.dx, e.dy, e.dw, e.dh);
    this.pintado = real;
    return real;
  }

  /** Ajusta el lienzo a su caja CSS (con DPR hasta 2) y repinta. */
  medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(this.lienzo.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.lienzo.clientHeight * dpr));
    if (this.lienzo.width !== w || this.lienzo.height !== h) {
      this.lienzo.width = w;
      this.lienzo.height = h;
    }
    if (this.ctx && this.manifest?.fondo) {
      this.ctx.fillStyle = this.manifest.fondo;
      this.ctx.fillRect(0, 0, w, h);
    }
    this.pintado = -1;
    this.pintar(this.pedido);
  }

  get listos() {
    return this.imgs.filter(Boolean).length;
  }

  destruir() {
    this.destruida = true;
    for (const img of this.imgs) if (img) img.src = "";
    this.imgs = [];
  }
}
