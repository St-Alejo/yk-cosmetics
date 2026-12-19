import { expect, test, type Page } from "@playwright/test";

/*
 * Escena «El beso» de la portada (components/portada/EscenaBeso.tsx): en pantallas anchas el
 * scroll mueve una secuencia renderizada en Cycles; en todo lo demás quedan tres fotos quietas
 * con su frase. En ambos casos el contenido (título, tres frases, botón) es el mismo.
 */

const seccion = (page: Page) => page.locator("section.beso");

async function contenidoCompleto(page: Page) {
  const s = seccion(page);
  await expect(s.getByRole("heading", { level: 2, name: "Todo empieza con un beso" })).toBeVisible();
  await expect(s.getByRole("heading", { level: 3 })).toHaveText([
    /\d+ referencias/,
    "Al detal y por mayor",
    "Tu pedido por WhatsApp",
  ]);
  await expect(s.getByRole("link", { name: "Ver labios" })).toHaveAttribute("href", "/labios");
}

test("en la tableta: tres fotos del labial, cada una con su frase", async ({ page }, info) => {
  test.skip(info.project.name !== "tableta", "en escritorio corre la escena y en el celular el bloque corto");
  await page.goto("/");
  const s = seccion(page);
  await s.scrollIntoViewIfNeeded();
  await contenidoCompleto(page);
  await expect(s).not.toHaveAttribute("data-viva");
  await expect(s.locator("canvas")).toHaveCount(0);
  const fotos = s.locator("img.beso-poster");
  await expect(fotos).toHaveCount(3);
  for (const foto of await fotos.all()) {
    await foto.scrollIntoViewIfNeeded();
    await expect(foto).toBeVisible();
    await expect(foto).toHaveAttribute("alt", /Labial YK/);
    expect(await foto.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
  // En el celular no se descarga ni un fotograma de la secuencia.
  const pedidos: string[] = [];
  page.on("request", (r) => r.url().includes("/seq/beso/") && pedidos.push(r.url()));
  await page.waitForTimeout(3000);
  expect(pedidos).toEqual([]);
});

/*
 * R10.1 · En el celular, un bloque de menos de una pantalla: el labial a todo el ancho corre solo
 * (un video de 100 KB, no la secuencia), una frase por vuelta, con rayas y pausa.
 */
test.describe("celular", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "celular", "solo en el celular"));

  test("el labial corre solo, cambia la frase con cada vuelta y se puede detener", async ({ page }) => {
    const secuencia: string[] = [];
    page.on("request", (r) => r.url().includes("/seq/beso/") && secuencia.push(r.url()));
    await page.goto("/");
    const s = seccion(page);
    await expect(s).toHaveAttribute("data-corto", "");
    await s.locator("video").scrollIntoViewIfNeeded();
    await contenidoCompleto(page);

    // Un solo bloque: cabe en la pantalla, y el labial va de borde a borde.
    const alto = await s.evaluate((e) => e.getBoundingClientRect().height);
    expect(alto).toBeLessThanOrEqual(page.viewportSize()!.height);
    const caja = await s.locator(".beso-corto").boundingBox();
    expect(caja!.x).toBe(0);
    expect(Math.round(caja!.width)).toBe(page.viewportSize()!.width);

    // El video corre y la frase activa es una sola.
    await expect(s).toHaveAttribute("data-corriendo", "", { timeout: 15_000 });
    const activa = s.locator(".beso-pasos > li[data-activo]");
    await expect(activa).toHaveCount(1);
    await expect(activa).toContainText("referencias");
    // Al terminar la vuelta estampa el beso y pasa a la frase siguiente.
    await expect(s).toHaveAttribute("data-sello", "", { timeout: 8_000 });
    await expect(activa).toContainText("Al detal y por mayor", { timeout: 8_000 });

    // Las rayas eligen la frase; el botón detiene el video y lo deja seguir.
    await s.getByRole("button", { name: "Tu pedido por WhatsApp" }).click();
    await expect(activa).toContainText("Tu pedido por WhatsApp");
    await s.getByRole("button", { name: "Detener la animación del labial" }).click();
    expect(await s.locator("video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await s.getByRole("button", { name: "Seguir la animación del labial" }).click();
    await expect.poll(() => s.locator("video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);

    // Fuera de la vista se detiene. En el celular no se pide ni un fotograma de la secuencia.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => s.locator("video").evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    expect(secuencia).toEqual([]);
  });

  test.describe("con «reducir movimiento»", () => {
    test.use({ reducedMotion: "reduce" });
    test("queda la foto con las tres frases y no se pide el video", async ({ page }) => {
      const videos: string[] = [];
      page.on("request", (r) => /\.mp4|\/seq\/beso\//.test(r.url()) && videos.push(r.url()));
      await page.goto("/");
      const s = seccion(page);
      await s.locator(".beso-corto-foto").scrollIntoViewIfNeeded();
      await contenidoCompleto(page);
      await expect(s).not.toHaveAttribute("data-corto");
      await expect(s.locator("video")).toHaveCount(0);
      await expect(s.locator(".beso-corto-foto")).toBeVisible();
      for (const frase of await s.locator(".beso-frase").all()) await expect(frase).toBeVisible();
      await page.waitForTimeout(2000);
      expect(videos).toEqual([]);
    });
  });
});

test.describe("escritorio", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "escritorio", "solo en pantalla ancha"));

  test("el scroll recorre el labial, cambia la frase y al final estampa el beso", async ({ page }) => {
    const pedidos: { url: string; t: number }[] = [];
    let cargada = Infinity;
    page.on("request", (r) => r.url().includes("/seq/beso/") && pedidos.push({ url: r.url(), t: Date.now() }));
    page.on("load", () => (cargada = Date.now()));
    await page.goto("/");
    const s = seccion(page);
    await expect(s).toHaveAttribute("data-viva", "");
    await contenidoCompleto(page);

    // Los fotogramas llegan después de la carga, no compiten con la foto principal.
    await expect(s).toHaveAttribute("data-lienzo", "", { timeout: 15_000 });
    expect(pedidos[0].t).toBeGreaterThanOrEqual(cargada);

    const caja = await s.locator(".beso-pista").boundingBox();
    const inicio = (await page.evaluate(() => window.scrollY)) + caja!.y;
    const recorrido = caja!.height - page.viewportSize()!.height;
    const ir = async (p: number) => {
      await page.evaluate((y) => window.scrollTo(0, y), inicio + recorrido * p);
      await page.waitForTimeout(450);
    };

    await ir(0.05);
    await expect(s.locator("li[aria-current=step]")).toContainText("referencias");
    // El escenario queda fijo y el lienzo pintado (no un rectángulo vacío).
    const top = await s.locator(".beso-escenario").evaluate((e) => e.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(2);
    const tonos = await s.locator("canvas").evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      const vistos = new Set<number>();
      for (let i = 0; i < d.length; i += 4 * 97) vistos.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
      return vistos.size;
    });
    expect(tonos).toBeGreaterThan(12);

    await ir(0.58);
    await expect(s.locator("li[aria-current=step]")).toHaveText(/Al detal y por mayor/);
    await ir(0.8);
    await expect(s.locator("li[aria-current=step]")).toHaveText(/Tu pedido por WhatsApp/);
    await ir(1);
    await expect.poll(() => s.locator(".beso-sello").evaluate((e) => Number(getComputedStyle(e).opacity))).toBeGreaterThan(0.95);

    // Pasada la escena, la página sigue: lo siguiente es la sección de zonas.
    await page.evaluate((y) => window.scrollTo(0, y), inicio + caja!.height + 40);
    await expect(s.locator(".beso-escenario")).not.toBeInViewport({ ratio: 0.5 });
  });

  test.describe("con «reducir movimiento»", () => {
    test.use({ reducedMotion: "reduce" });
    test("quedan las fotos quietas y no se descarga la secuencia", async ({ page }) => {
      const pedidos: string[] = [];
      page.on("request", (r) => r.url().includes("/seq/beso/") && pedidos.push(r.url()));
      await page.goto("/");
      await seccion(page).scrollIntoViewIfNeeded();
      await contenidoCompleto(page);
      await expect(seccion(page)).not.toHaveAttribute("data-viva");
      await expect(seccion(page).locator("img.beso-poster").first()).toBeVisible();
      await page.waitForTimeout(3000);
      expect(pedidos).toEqual([]);
    });
  });

  test.describe("sin JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("las fotos y las frases se ven completas", async ({ page }) => {
      await page.goto("/");
      await seccion(page).scrollIntoViewIfNeeded();
      await contenidoCompleto(page);
      await expect(seccion(page).locator("img.beso-poster")).toHaveCount(3);
      await expect(seccion(page).locator("img.beso-poster").first()).toBeVisible();
    });
  });

  test("al ir a otra página se sueltan los fotogramas y al volver la escena sigue", async ({ page }) => {
    await page.goto("/");
    await expect(seccion(page)).toHaveAttribute("data-lienzo", "", { timeout: 15_000 });
    await seccion(page).getByRole("link", { name: "Ver labios" }).click();
    await expect(page).toHaveURL(/\/labios$/);
    // La portada queda guardada y oculta (Activity): su efecto se limpió y soltó los fotogramas.
    await expect(page.locator("section.beso[data-lienzo]")).toHaveCount(0);
    await page.goBack();
    await expect(seccion(page)).toHaveAttribute("data-viva", "");
    await expect(seccion(page)).toHaveAttribute("data-lienzo", "", { timeout: 15_000 });
  });
});
