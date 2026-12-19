import { expect, test, type Page } from "@playwright/test";

/*
 * Cabecera de la vitrina (R9.2, PLAN-R9 §3–§4):
 * 1. La barra de anuncios rota cada 6 s con datos reales, se pausa con el puntero y las flechas la
 *    dejan quieta; con «reducir movimiento» no rota.
 * 2. Desde 768 px la fila se queda arriba y se encoge de 76 a 60 px al bajar.
 * 3. Desde 1280 px, el menú de categorías: el puntero abre el panel y el teclado lo recorre
 *    (flechas, Inicio y Fin, Escape con el foco de vuelta, Tab que sale y lo cierra).
 */

const barra = (page: Page) => page.getByRole("complementary", { name: "Avisos de la tienda" });
const activo = (page: Page) => barra(page).locator(".anuncio-dato[data-activo]");

test("la barra de anuncios rota, se pausa con el puntero y las flechas la paran", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await expect(activo(page)).toContainText("Por mayor desde $150.000");
  // Solo el dato a la vista entra en el orden del teclado.
  await expect(barra(page).getByRole("link")).toHaveCount(1);

  await page.clock.fastForward(6100);
  await expect(activo(page)).toContainText("Domicilio en Pasto desde $6.000");

  await barra(page).hover();
  await page.clock.fastForward(13_000);
  await expect(activo(page)).toContainText("Domicilio en Pasto");

  await barra(page).getByRole("button", { name: "Aviso siguiente" }).click();
  await expect(activo(page)).toContainText("Pide por WhatsApp al 315 293 6008");
  await expect(activo(page)).toHaveAttribute("href", /wa\.me\/573152936008/);
  await expect(barra(page).locator(".anuncio-pista")).toHaveAttribute("aria-live", "polite");
  await page.mouse.move(5, 500);
  await page.clock.fastForward(13_000);
  await expect(activo(page)).toContainText("Pide por WhatsApp");

  await barra(page).getByRole("button", { name: "Aviso anterior" }).click();
  await expect(activo(page)).toContainText("Domicilio en Pasto");
});

test.describe("con «reducir movimiento»", () => {
  test.use({ reducedMotion: "reduce" });

  test("la barra de anuncios no rota sola", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await page.clock.fastForward(20_000);
    await expect(activo(page)).toContainText("Por mayor desde $150.000");
  });
});

test("la cabecera se queda arriba y se encoge de 76 a 60 px al bajar", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "en el celular es la fila fija de 56 px");
  await page.goto("/labios");
  const cabecera = page.locator("header.cabecera");
  expect(Math.round((await cabecera.boundingBox())!.height)).toBe(76);
  await page.evaluate(() => scrollTo(0, 1500));
  // Se pega 16 px más arriba: se ven 60.
  await expect.poll(async () => Math.round((await cabecera.boundingBox())!.y)).toBe(-16);
  // El logo se achica y todo lo de la fila queda dentro de lo que se ve.
  const logo = cabecera.locator(".cabecera-logo img");
  await expect.poll(async () => Math.round((await logo.boundingBox())!.height)).toBeLessThan(46);
  for (const parte of [logo, cabecera.locator("[data-bolsa]")]) {
    const caja = (await parte.boundingBox())!;
    expect(caja.y).toBeGreaterThanOrEqual(0);
    expect(caja.y + caja.height).toBeLessThanOrEqual(60);
  }
});

test.describe("menú de categorías", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "escritorio", "el menú desplegable va desde 1280 px"));

  const menu = (page: Page) => page.getByRole("navigation", { name: "Categorías" });

  test("con el puntero abre el panel con secciones, conteos y elegidos", async ({ page }) => {
    await page.goto("/");
    const panel = page.locator("#menu-labios");
    await expect(panel).toBeHidden();
    await menu(page).getByRole("link", { name: "Labios", exact: true }).hover();
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("link", { name: /^Tintas\s*14$/ })).toHaveAttribute("href", "/labios/tintas");
    await expect(panel.getByRole("link", { name: "Ver los 84 de labios" })).toHaveAttribute("href", "/labios");
    await expect(panel.getByText("Elegidos en labios")).toBeVisible();
    await expect(panel.locator("a[href^='/producto/']")).toHaveCount(2);
    await expect(panel.getByText(/más vendid|más pedid/i)).toHaveCount(0);
    // Fuera de la cabecera se cierra.
    await page.mouse.move(700, 880);
    await expect(panel).toBeHidden();
  });

  test("de 1280 a 1440 px todo cabe en una fila y el buscador se abre con la lupa", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const fila = page.locator(".cabecera-fila");
    const borde = (await fila.boundingBox())!;
    // «Kits», la última categoría, queda entera a la izquierda de la lupa.
    const kits = (await menu(page).getByRole("link", { name: "Kits", exact: true }).boundingBox())!;
    const lupa = page.getByRole("button", { name: "Buscar en el catálogo" });
    expect(kits.x + kits.width).toBeLessThan((await lupa.boundingBox())!.x);
    expect(Math.round(borde.height)).toBe(76);

    const campo = page.locator("#buscador-cabecera").getByRole("combobox");
    await expect(campo).toBeHidden();
    await lupa.click();
    await expect(campo).toBeVisible();
    await expect(campo).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(campo).toBeHidden();
  });

  test("con el teclado: flechas, Inicio y Fin, Escape con el foco de vuelta y Tab que sale", async ({ page }) => {
    await page.goto("/");
    const ojos = menu(page).getByRole("link", { name: "Ojos", exact: true });
    const panel = page.locator("#menu-ojos");
    const enlaces = panel.getByRole("link");

    await menu(page).getByRole("link", { name: "Sombras", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(ojos).toBeFocused();
    await expect(panel).toBeHidden();

    await page.keyboard.press("ArrowDown");
    await expect(panel).toBeVisible();
    await expect(ojos).toHaveAttribute("aria-expanded", "true");
    await expect(enlaces.first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(enlaces.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(enlaces.last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(enlaces.first()).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(ojos).toBeFocused();
    await expect(ojos).toHaveAttribute("aria-expanded", "false");

    // Tab desde el último enlace sale del panel y lo cierra.
    await page.keyboard.press("ArrowDown");
    await expect(panel).toBeVisible();
    await page.keyboard.press("End");
    await page.keyboard.press("Tab");
    await expect(menu(page).getByRole("link", { name: "Labios", exact: true })).toBeFocused();
    await expect(panel).toBeHidden();

    // Enter sigue el enlace de la categoría.
    await ojos.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ojos$/);
    await expect(ojos).toHaveAttribute("aria-current", "page");
  });
});
