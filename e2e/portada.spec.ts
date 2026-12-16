import { expect, test, type Locator, type Page } from "@playwright/test";

/*
 * Criterios de aceptación de la fase 3 (PLAN §8):
 * 1. El primer pantallazo dice qué es, dónde y qué hacer en 5 segundos.
 * 2. Cada kit muestra su contenido y un ahorro que suma bien.
 * Además: el arco responde y /ofertas trae las 4 rebajas y la promo por cantidad.
 */

const pesos = (texto: string) => Number(texto.replace(/[^\d]/g, ""));
const cop = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

async function dentroDelPrimerPantallazo(page: Page, l: Locator) {
  await expect(l).toBeVisible();
  const caja = await l.boundingBox();
  const alto = page.viewportSize()!.height;
  expect(caja, "sin caja").not.toBeNull();
  expect(caja!.y + caja!.height).toBeLessThanOrEqual(alto);
}

test("el primer pantallazo dice qué es, dónde y qué hacer", async ({ page }) => {
  await page.goto("/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText("Maquillaje en Pasto, al detal y por mayor");
  await dentroDelPrimerPantallazo(page, h1);
  await dentroDelPrimerPantallazo(page, page.getByText(/653 referencias de maquillaje/));
  const accion = page.getByRole("link", { name: "Ver el catálogo" });
  await dentroDelPrimerPantallazo(page, accion);
  // Un solo botón a la vez: el del modo.
  await expect(page.getByRole("link", { name: "Armar mi pedido mayorista" })).toHaveCount(0);

  // En el celular el interruptor va bajo el botón; desde 768 px, en la cabecera.
  await page.locator("label.segmento-mayor").filter({ visible: true }).click();
  const mayor = page.getByRole("link", { name: "Armar mi pedido mayorista" });
  await dentroDelPrimerPantallazo(page, mayor);
  await expect(page.getByRole("link", { name: "Ver el catálogo" })).toHaveCount(0);
  await mayor.click();
  await expect(page).toHaveURL(/\/mayoristas\/pedido-rapido$/);
});

test("el arco trae al centro el producto que se toca", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio", "en táctil los de los lados quedan cortados por el borde");
  await page.goto("/");
  const arco = page.getByRole("list", { name: /Productos destacados/ });
  const pie = page.locator("section[aria-labelledby='titulo-portada'] [aria-hidden] p").first();
  await expect(pie).toHaveText("Suero Nicotinamida Bioaqua");
  // El de la derecha viene al centro en vez de abrir su ficha.
  await arco.getByRole("link", { name: "Tinta Pink Ushas" }).click();
  await expect(pie).toHaveText("Tinta Pink Ushas");
  await expect(page).toHaveURL(/\/$/);
  // Espera a que el arco se detenga con ella justo al centro.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const ul = document.querySelector(".arco")!;
        const li = ul.children[4] as HTMLElement;
        return Math.abs(li.offsetLeft + li.offsetWidth / 2 - ul.scrollLeft - ul.clientWidth / 2);
      }),
    )
    .toBeLessThan(3);
  // Tocar el del centro abre la ficha.
  await arco.getByRole("link", { name: "Tinta Pink Ushas" }).click();
  await expect(page).toHaveURL(/\/producto\/tinta-pink-ushas-l046$/);
});

test("el arco se mueve con las flechas y Enter abre la ficha del centro", async ({ page }) => {
  await page.goto("/");
  const arco = page.getByRole("list", { name: /Productos destacados/ });
  const pie = page.locator("section[aria-labelledby='titulo-portada'] [aria-hidden] p").first();
  await arco.getByRole("link", { name: "Suero Nicotinamida Bioaqua" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(pie).toHaveText("Tinta Pink Ushas");
  await expect(arco.getByRole("link", { name: "Tinta Pink Ushas" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/producto\/tinta-pink-ushas-l046$/);
});

test("cada kit por presupuesto suma bien y cabe en su tope", async ({ page }) => {
  await page.goto("/kits");
  for (const [id, tope] of [
    ["hasta-10000", 10_000],
    ["hasta-20000", 20_000],
    ["hasta-40000", 40_000],
  ] as const) {
    const kit = page.locator(`article#${id}`);
    const filas = kit.locator("tbody tr");
    const n = await filas.count();
    expect(n).toBeGreaterThanOrEqual(3);
    let detal = 0;
    let mayor = 0;
    for (let i = 0; i < n; i++) {
      detal += pesos(await filas.nth(i).locator("td").nth(1).innerText());
      mayor += pesos(await filas.nth(i).locator("td").nth(2).innerText());
    }
    const suma = kit.locator("tfoot td");
    expect(pesos(await suma.nth(0).innerText())).toBe(detal);
    expect(pesos(await suma.nth(1).innerText())).toBe(mayor);
    expect(detal).toBeLessThanOrEqual(tope);
    await expect(kit.getByText(`Por mayor ahorras ${cop(detal - mayor)}`)).toBeVisible();
  }
});

test("cada surtido para vender pasa el mínimo y su total cuadra", async ({ page }) => {
  await page.goto("/kits#para-vender");
  const surtidos = page.locator("#para-vender article");
  await expect(surtidos).toHaveCount(2);
  for (let s = 0; s < 2; s++) {
    const filas = surtidos.nth(s).locator("tbody tr");
    let pagas = 0;
    let vale = 0;
    for (let i = 0; i < (await filas.count()); i++) {
      pagas += pesos(await filas.nth(i).locator("td").nth(2).innerText());
      vale += pesos(await filas.nth(i).locator("td").nth(3).innerText());
    }
    const total = surtidos.nth(s).locator("tfoot td");
    expect(pesos(await total.nth(1).innerText())).toBe(pagas);
    expect(pesos(await total.nth(2).innerText())).toBe(vale);
    expect(pagas).toBeGreaterThanOrEqual(150_000);
    await expect(surtidos.nth(s).getByText(`ganas ${cop(vale - pagas)}`)).toBeVisible();
  }
});

test("/ofertas trae las 4 rebajas y la promo de mascarillas", async ({ page }) => {
  await page.goto("/ofertas");
  for (const ref of ["T001", "T002", "T003", "T004"])
    await expect(page.getByRole("button", { name: `Copiar la referencia ${ref}` })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /Mascarillas Surtidas: 10 por \$25\.000/ })).toBeVisible();
  await expect(page.getByText("Antes $6.500: ahorras $2.000")).toBeVisible();
});
