import { expect, test } from "@playwright/test";

/*
 * El movimiento nunca esconde lo que ya se ve ni deja nada escondido (components/Entradas.tsx),
 * y con «reducir movimiento» no espera nada. El beso sella el botón al agregar a la bolsa.
 */

test("lo que se ve al llegar no espera, y al bajar todo aparece", async ({ page }) => {
  await page.goto("/mayoristas");
  await page.waitForLoadState("networkidle");
  const alto = page.viewportSize()!.height;
  const escondidoArriba = await page.evaluate(
    (alto) =>
      [...document.querySelectorAll('[data-yk="espera"]')].filter((e) => e.getBoundingClientRect().top < alto * 0.9)
        .length,
    alto,
  );
  expect(escondidoArriba).toBe(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");

  // Hay piezas esperando por debajo, y al recorrer la página todas entran.
  expect(await page.locator('[data-yk="espera"]').count()).toBeGreaterThan(0);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(alto * 0.6)) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(40);
  }
  await expect(page.locator('[data-yk="espera"]')).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Preguntas de mayoristas" })).toHaveCSS("opacity", "1");
});

test.describe("con «reducir movimiento»", () => {
  test.use({ reducedMotion: "reduce" });
  test("nada espera para aparecer", async ({ page }) => {
    await page.goto("/mayoristas");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-yk]")).toHaveCount(0);
  });
});

test("el beso sella el botón al agregar a la bolsa", async ({ page }) => {
  await page.goto("/producto/pestanina-sky-high-p034");
  const boton = page.getByRole("button", { name: "Agregar a la bolsa" });
  await expect(boton.locator(".sello")).toHaveCount(0);
  await boton.click();
  const sellado = page.getByRole("button", { name: "Agregar otra vez" });
  await expect(sellado.locator(".sello")).toBeVisible();
  // Al cambiar la cantidad vuelve a ser el botón de siempre.
  await page.getByRole("button", { name: /^Una más de/ }).click();
  await expect(page.getByRole("button", { name: "Agregar a la bolsa" })).toBeVisible();
});

test("salir mientras una sección se destapa no cambia la posición al volver", async ({ page }) => {
  await page.goto("/mayoristas");
  await page.waitForLoadState("networkidle");
  const enlace = page.locator("main a[href='/mayoristas/pedido-rapido']").last();
  await enlace.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 60);
  await page.waitForTimeout(250);
  const antes = await page.evaluate(() => window.scrollY);
  await enlace.click();
  await expect(page).toHaveURL(/pedido-rapido$/);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(antes - 40);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(antes + 40);
});
