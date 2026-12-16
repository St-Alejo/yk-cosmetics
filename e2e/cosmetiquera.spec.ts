import { expect, test, type Page } from "@playwright/test";

/*
 * Cabecera de /kits: «La cosmetiquera» (components/kits/EscenaCosmetiquera.tsx). En pantallas anchas
 * una secuencia de Cycles se abre con el scroll y suben los productos del primer kit; en todo lo
 * demás, la foto de la cosmetiquera abierta con los productos arriba.
 */

const escena = (page: Page) => page.locator(".cosme");
const REFS = ["P010", "L002", "P089"];

async function cabecera(page: Page) {
  const e = escena(page);
  await expect(e.getByRole("heading", { level: 1 })).toHaveText(/Kits\s*y surtidos/);
  for (const ref of REFS) await expect(e.locator(".cosme-pie")).toContainText(`(${ref})`);
  await expect(e.getByRole("link", { name: "Ver el kit" })).toHaveAttribute("href", "#hasta-10000");
}

async function irA(page: Page, fraccion: number) {
  await page.evaluate((f) => {
    const pista = document.querySelector<HTMLElement>(".cosme-pista")!;
    const arriba = pista.getBoundingClientRect().top + scrollY;
    scrollTo(0, arriba + f * (pista.offsetHeight - innerHeight));
  }, fraccion);
  await page.waitForTimeout(400);
}

const subidas = (page: Page) =>
  page.locator(".cosme-capa-viva .cosme-producto").evaluateAll((imgs) => imgs.map((i) => Number(getComputedStyle(i).getPropertyValue("--sube"))));

/** Un resumen de lo que hay pintado en el lienzo (para saber si cambió de fotograma). */
const huella = (page: Page) =>
  page.locator(".cosme-lienzo").evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let suma = 0;
    for (let i = 0; i < d.length; i += 4 * 97) suma += d[i] + 3 * d[i + 1] + 7 * d[i + 2];
    return suma;
  });

test("sin escena: la cosmetiquera abierta con los productos del kit", async ({ page }, info) => {
  test.skip(info.project.name === "escritorio", "en escritorio corre la escena");
  const pedidos: string[] = [];
  page.on("request", (r) => r.url().includes("/seq/cosmetiquera/") && pedidos.push(r.url()));
  await page.goto("/kits");
  await cabecera(page);
  const foto = escena(page).locator(".cosme-quieta > img");
  await expect(foto).toBeVisible();
  expect(await foto.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  const productos = escena(page).locator(".cosme-quieta .cosme-producto");
  await expect(productos).toHaveCount(3);
  for (const p of await productos.all()) await expect(p).toBeVisible();
  // Nada de la secuencia en el celular ni en la tableta.
  await page.waitForTimeout(2500);
  expect(pedidos).toEqual([]);
});

test.describe("escritorio", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "escritorio", "solo en pantalla ancha"));

  test("a 0, 50 y 100 % se abre y suben los productos", async ({ page }) => {
    const pedidos: { t: number }[] = [];
    let cargada = Infinity;
    page.on("request", (r) => /\/seq\/cosmetiquera\/\d{4}\.webp$/.test(r.url()) && pedidos.push({ t: Date.now() }));
    page.on("load", () => (cargada = Date.now()));
    await page.goto("/kits");
    const e = escena(page);
    await expect(e).toHaveAttribute("data-viva", "");
    await cabecera(page);
    await expect(e).toHaveAttribute("data-lienzo", "", { timeout: 15_000 });
    // El primer fotograma va en un <img> (poster.webp); la secuencia se pide después de la carga.
    expect(pedidos.length).toBeGreaterThan(0);
    expect(Math.min(...pedidos.map((p) => p.t))).toBeGreaterThanOrEqual(cargada - 50);

    await irA(page, 0);
    expect(await subidas(page)).toEqual([0, 0, 0]);
    const cerrada = await huella(page);

    // El escenario queda fijo mientras se recorre.
    const fijo = (await page.locator(".cosme-escenario").boundingBox())!.y;
    await irA(page, 0.5);
    expect(Math.abs((await page.locator(".cosme-escenario").boundingBox())!.y - fijo)).toBeLessThan(2);
    expect(await huella(page)).not.toBe(cerrada);

    await irA(page, 1);
    expect(await subidas(page)).toEqual([1, 1, 1]);
    await expect(e.locator(".cosme-pie")).toHaveCSS("opacity", "1");
  });

  test("con «reducir movimiento» queda la foto quieta y no se descarga la secuencia", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const pedidos: string[] = [];
    page.on("request", (r) => r.url().includes("/seq/cosmetiquera/") && pedidos.push(r.url()));
    await page.goto("/kits");
    await cabecera(page);
    await expect(escena(page)).not.toHaveAttribute("data-viva");
    await expect(escena(page).locator(".cosme-quieta > img")).toBeVisible();
    await page.waitForTimeout(2500);
    expect(pedidos).toEqual([]);
    await ctx.close();
  });

  test("sin JavaScript se ve la foto con los productos", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/kits");
    await cabecera(page);
    await expect(escena(page).locator(".cosme-quieta > img")).toBeVisible();
    await expect(escena(page).locator(".cosme-quieta .cosme-producto")).toHaveCount(3);
    await expect(page.locator(".cosme-escenario")).toHaveCSS("position", "static");
    await ctx.close();
  });

  test("al ir a otra página se suelta la secuencia y al volver la escena sigue", async ({ page }) => {
    await page.goto("/kits");
    await expect(escena(page)).toHaveAttribute("data-lienzo", "", { timeout: 15_000 });
    // Navegación del cliente (Next guarda la página oculta): la limpieza suelta los fotogramas.
    await page.locator('a[href="/labios"]').first().click();
    await expect(page).toHaveURL(/\/labios$/);
    await expect(page.locator(".cosme[data-lienzo]")).toHaveCount(0);
    await page.goBack();
    await expect(escena(page)).toHaveAttribute("data-viva", "");
    await expect(escena(page)).toHaveAttribute("data-lienzo", "", { timeout: 15_000 });
  });
});
