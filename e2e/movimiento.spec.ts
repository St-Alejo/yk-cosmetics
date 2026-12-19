import { expect, test } from "@playwright/test";
import { sinCajon } from "./rejilla";

test.beforeEach(({ page }) => sinCajon(page));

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
  test("nada espera para aparecer, el scroll es el del navegador y los títulos no se parten", async ({ page }) => {
    await page.goto("/mayoristas");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-yk]")).toHaveCount(0);
    await page.waitForTimeout(3000); // lo diferido ya habría llegado
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(200);
    await expect(page.locator(".yk-partido")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
  });
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("los titulares y los títulos se ven completos", async ({ page }) => {
    await page.goto("/mayoristas");
    await page.waitForTimeout(1500); // el titular sube con CSS y termina antes de 1,3 s
    await expect(page.locator("[data-yk], .yk-partido")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "Maquillaje al por mayor en Pasto" })).toBeVisible();
    for (const titulo of await page.getByRole("heading", { level: 2 }).all()) {
      await expect(titulo).toBeVisible();
      await expect(titulo).toHaveCSS("opacity", "1");
    }
  });
});

test("el titular sube por frases, termina completo y no repite al volver", async ({ page }) => {
  await page.goto("/");
  const titular = page.getByRole("heading", { level: 1, name: "Maquillaje en Pasto, al detal y por mayor" });
  await expect(titular).toBeVisible();
  await expect(titular).toHaveAttribute("data-visto", "", { timeout: 4000 });
  for (const frase of await titular.locator(".linea > span").all()) {
    await expect(frase).toHaveCSS("translate", "none");
  }
});

test("los títulos entran por líneas y después vuelven a su texto", async ({ page }) => {
  await page.goto("/mayoristas");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(2500); // el partidor llega en reposo
  const titulo = page.locator("#ganancia");
  const texto = (await titulo.textContent())!.trim();
  // Justo debajo de la pantalla: espera partido en líneas.
  await page.evaluate(() => {
    const h = document.getElementById("ganancia")!;
    window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - window.innerHeight * 1.4);
  });
  await expect(titulo).toHaveClass(/yk-partido/);
  expect(await titulo.locator(".yk-linea").count()).toBeGreaterThan(0);
  // Al llegar entra y, terminada la entrada, vuelve a ser el título de siempre.
  await page.evaluate(() => {
    const h = document.getElementById("ganancia")!;
    window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4);
  });
  await expect(titulo).not.toHaveClass(/yk-partido/, { timeout: 4000 });
  await expect(titulo.locator(".yk-linea")).toHaveCount(0);
  await expect(titulo).toHaveText(texto);
  await expect(titulo).toBeVisible();
});

test("el scroll con peso solo está en escritorio con rueda", async ({ page }, info) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const conLenis = () => page.evaluate(() => document.documentElement.classList.contains("lenis"));
  if (info.project.name === "escritorio") {
    await expect.poll(conLenis, { timeout: 6000 }).toBe(true);
    // La rueda mueve la página con peso y llega a su destino.
    await page.mouse.move(700, 500);
    await page.mouse.wheel(0, 900);
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 4000 }).toBeGreaterThan(800);
  } else {
    await page.waitForTimeout(3000);
    expect(await conLenis()).toBe(false);
  }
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

test("con scroll suave, salir mientras un título sube conserva la posición al volver", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio", "el scroll con peso solo existe en escritorio");
  await page.goto("/mayoristas");
  await page.waitForLoadState("networkidle");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.classList.contains("lenis")), { timeout: 6000 })
    .toBe(true);
  const cierre = page.locator("#cierre");
  // El cierre queda justo debajo de la pantalla: espera partido en líneas.
  await page.evaluate(() => {
    const h = document.getElementById("cierre")!;
    window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - window.innerHeight * 1.3);
  });
  await expect(cierre).toHaveClass(/yk-partido/);
  // La rueda lo trae a la vista y, a mitad de la subida, se sale por un enlace.
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 700);
  await expect(cierre.locator("xpath=..")).toHaveAttribute("data-yk", "activa");
  await page.waitForTimeout(450);
  const antes = await page.evaluate(() => window.scrollY);
  await page.evaluate(() => {
    const enlaces = document.querySelectorAll<HTMLAnchorElement>("main a[href='/mayoristas/pedido-rapido']");
    enlaces[enlaces.length - 1].click();
  });
  await expect(page).toHaveURL(/pedido-rapido$/);
  await page.goBack();
  await expect(page.locator("#cierre")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(antes - 40);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(antes + 40);
  await expect(page.locator(".yk-partido")).toHaveCount(0);
});
