import { expect, test } from "@playwright/test";

/*
 * R10.2 · el celular: las páginas largas se ven por tandas, las preguntas de mayoristas son un
 * acordeón y nada se sale de la pantalla a 360 px.
 */

test("/buscar muestra de a 24 y «Ver más» trae la tanda siguiente", async ({ page }) => {
  await page.goto("/buscar?q=labial");
  const baldosas = page.locator("main ul[data-entra=baldosas] > li[data-i]");
  await expect(baldosas.filter({ visible: true })).toHaveCount(24);
  const total = Number((await page.getByText(/^Viendo 24 de \d+ productos$/).textContent())!.match(/de (\d+)/)![1]);
  expect(total).toBeGreaterThan(24);
  await page.getByRole("button", { name: /^Ver 24 más/ }).click();
  await expect(baldosas.filter({ visible: true })).toHaveCount(Math.min(48, total));
  await expect(page.locator('main li[data-i="24"] a').first()).toBeFocused();
});

test("los kits del catálogo se ven de a 24, con «Incluye» en tres líneas a lo sumo", async ({ page, request }) => {
  // Los enlaces de todos los kits siguen en el HTML.
  const html = await (await request.get("/kits")).text();
  expect(html).toContain("Ver 24 más");
  await page.goto("/kits");
  const seccion = page.locator("#del-catalogo");
  const baldosas = seccion.locator("ul[data-entra=baldosas] > li[data-i]");
  const total = await baldosas.count();
  expect(total).toBeGreaterThan(48);
  await expect(baldosas.filter({ visible: true })).toHaveCount(24);
  await expect(seccion.getByText(`Viendo 24 de ${total} kits y sets`)).toBeVisible();
  await seccion.getByRole("button", { name: /^Ver 24 más/ }).click();
  await expect(baldosas.filter({ visible: true })).toHaveCount(48);
  await expect(baldosas.nth(24).locator("a").first()).toBeFocused();

  const alto = await seccion.locator("p.line-clamp-3").first().evaluate((p) => {
    const linea = parseFloat(getComputedStyle(p).lineHeight);
    return p.getBoundingClientRect().height / linea;
  });
  expect(alto).toBeLessThanOrEqual(3.05);
});

test("las preguntas de mayoristas: acordeón en el celular, abiertas en pantallas anchas", async ({ page }, info) => {
  await page.goto("/mayoristas");
  const pregunta = page.locator("details.pregunta").first();
  const respuesta = pregunta.locator("p");
  if (info.project.name === "celular") {
    await expect(respuesta).toBeHidden();
    await pregunta.locator("summary").click();
    await expect(respuesta).toBeVisible();
    await expect(pregunta).toHaveAttribute("open", "");
  } else {
    await expect(respuesta).toBeVisible();
    await expect(page.locator("details.pregunta p").last()).toBeVisible();
  }
});

test.describe("a 360 px", () => {
  test.skip(({ isMobile }) => !isMobile, "solo en el celular");
  test.use({ viewport: { width: 360, height: 780 } });

  const RUTAS = ["/", "/labios", "/producto/pestanina-sky-high-p034", "/pedido", "/kits", "/mayoristas", "/buscar?q=labial"];
  for (const ruta of RUTAS) {
    test(`${ruta} no se sale de la pantalla`, async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.setItem(
          "yk-bolsa",
          JSON.stringify({ lineas: [{ ref: "C001", cantidad: 6 }, { ref: "P034", cantidad: 2 }], recompra: false, ciudad: "" }),
        );
      });
      await page.goto(ruta);
      await page.waitForLoadState("networkidle");
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(ancho).toBeLessThanOrEqual(360);
    });
  }
});
