import { expect, test, type Page } from "@playwright/test";

/*
 * Criterios de aceptación de la fase 2 (PLAN §8):
 * 1. Buscar «rímel» trae pestañinas.
 * 2. Buscar «P034» abre esa ficha.
 * 3. Filtrar y volver de la ficha conserva filtros y posición.
 */

const campo = (page: Page) => page.getByRole("combobox", { name: "Buscar en el catálogo" });

test("buscar «rímel» trae las pestañinas", async ({ page }) => {
  await page.goto("/");
  await campo(page).fill("rímel");
  // Las sugerencias ya muestran la sección.
  await expect(page.getByRole("option", { name: /Pestañinas/ }).first()).toBeVisible();
  await campo(page).press("Enter");
  await expect(page).toHaveURL(/\/buscar\?q=r%C3%ADmel/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("«rímel»");
  await expect(page.getByText(/^22 productos/)).toBeVisible();
  // Next 16 deja la página anterior montada y oculta (<Activity>): solo cuentan las visibles.
  const nombres = await page.locator("main ul li h2").filter({ visible: true }).allTextContents();
  expect(nombres.length).toBe(22);
  await expect(page.getByRole("link", { name: /Pestañinas · Ojos/ })).toHaveAttribute("href", "/ojos/pestaninas");
});

test("buscar «P034» abre su ficha", async ({ page }) => {
  await page.goto("/");
  await campo(page).fill("P034");
  await expect(page.getByRole("option", { name: /Pestañina Sky High/ })).toBeVisible();
  await campo(page).press("Enter");
  await expect(page).toHaveURL(/\/producto\/pestanina-sky-high-p034$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pestañina Sky High");
});

test("un enlace a /buscar?q=p34 también abre la ficha", async ({ page }) => {
  await page.goto("/buscar?q=p34");
  await expect(page).toHaveURL(/\/producto\/pestanina-sky-high-p034$/);
});

test("filtrar, abrir una ficha y volver conserva filtros y posición", async ({ page }, info) => {
  await page.goto("/cuidado-facial");
  const total = page.locator("[data-cuenta]");
  await expect(total).toHaveText(/166 productos/);

  if (info.project.name === "escritorio") {
    await page.getByRole("complementary", { name: "Filtros" }).getByRole("checkbox", { name: /Bioaqua/ }).check();
  } else {
    await page.getByRole("button", { name: /Filtrar/ }).click();
    const panel = page.getByRole("dialog", { name: "Filtrar productos" });
    await panel.getByRole("checkbox", { name: /Bioaqua/ }).check();
    await panel.getByRole("button", { name: /^Ver \d+ productos/ }).click();
    await expect(panel).toBeHidden();
  }
  await page.getByRole("combobox", { name: "Ordenar" }).selectOption("menor-precio");
  await expect(page).toHaveURL(/marca=bioaqua&orden=menor-precio/);
  const filtrado = await total.textContent();
  expect(filtrado).toMatch(/^\d+ productos de 166/);

  // Bajar hasta una tarjeta de la mitad y abrirla.
  const tarjetas = page.locator("main ul.grid > li a");
  const elegida = tarjetas.nth(14);
  await elegida.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(300);
  const antes = await page.evaluate(() => window.scrollY);
  expect(antes).toBeGreaterThan(800);
  const nombre = (await elegida.locator("h2").textContent())!.trim();
  await elegida.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(nombre);

  await page.goBack();
  await expect(page).toHaveURL(/\/cuidado-facial\?marca=bioaqua&orden=menor-precio$/);
  await expect(total).toHaveText(filtrado!);
  await expect(page.getByRole("combobox", { name: "Ordenar" })).toHaveValue("menor-precio");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(antes - 150);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(antes + 150);
});

test("el filtro sobrevive a recargar y a compartir el enlace", async ({ page }) => {
  await page.goto("/labios?precio=hasta-5000&orden=mayor-precio");
  await expect(page.locator("[data-cuenta]")).toHaveText(/^\d+ productos de 84$/);
  await expect(page.getByRole("button", { name: /Hasta \$5\.000/ })).toBeVisible();
});

test("«Compro para vender» muestra el precio por mayor y se recuerda", async ({ page }) => {
  await page.goto("/producto/pestanina-sky-high-p034");
  const precio = page.locator("main .text-4xl:visible").first();
  const detal = (await precio.textContent())!;
  await page.getByText(/^(Compro p|P)ara vender$/).filter({ visible: true }).click();
  await expect(precio).not.toHaveText(detal);
  await expect(page.getByText(/ganas \$[\d.]+ por unidad/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/ganas \$[\d.]+ por unidad/)).toBeVisible();
});

test("una sección que no existe da 404", async ({ page }) => {
  const r = await page.goto("/no-existe");
  expect(r?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Esta página no existe");
});

test("la rejilla es pareja y cada 12 productos trae una franja que llena la fila", async ({ page }) => {
  await page.goto("/ojos");
  const rejilla = page.locator('main ul[data-entra="baldosas"]').first();
  const ancho = page.viewportSize()!.width;
  const columnas = ancho >= 1536 ? 5 : ancho >= 1280 ? 4 : ancho >= 768 ? 3 : 2;
  // Con reintento: al hidratar, la rejilla del HTML se cambia por la de React y un nodo suelto
  // no tiene estilo.
  await expect
    .poll(() => rejilla.evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(" ").length))
    .toBe(columnas);

  // Todas las baldosas miden lo mismo.
  const anchos = await rejilla.locator(":scope > li:not(.col-span-full)").evaluateAll((lis) =>
    [...new Set(lis.slice(0, 24).map((li) => Math.round(li.getBoundingClientRect().width)))],
  );
  expect(anchos).toHaveLength(1);

  // La primera franja visible va después de una fila completa y ocupa todo el ancho.
  const posicion = await rejilla.evaluate((ul) => {
    const hijos = [...ul.children] as HTMLElement[];
    const i = hijos.findIndex((li) => li.classList.contains("col-span-full") && li.offsetParent !== null);
    return { antes: i, ancho: hijos[i].offsetWidth, total: ul.clientWidth };
  });
  expect(posicion.antes % columnas).toBe(0);
  expect(posicion.ancho).toBe(posicion.total);
  await expect(page.getByText("Surte tu tienda desde $150.000").filter({ visible: true })).toBeVisible();

  // Con un filtro puesto no hay franjas.
  await page.goto("/ojos?precio=hasta-5000");
  await expect(page.locator("main ul.grid > li.col-span-full")).toHaveCount(0);
});

test("la tarjeta dice marca, etiquetas y, al por mayor, cuánto se gana", async ({ page, context }) => {
  await page.goto("/ojos");
  const tarjeta = page.locator("[data-tarjeta]", { has: page.getByRole("heading", { name: "Kit Warda 3 en 1" }) });
  await expect(tarjeta.getByText("Kit", { exact: true })).toBeVisible();
  await expect(tarjeta.getByText("Por mayor $7.800")).toBeVisible();

  const ushas = page.locator("[data-tarjeta]").first();
  await expect(ushas.getByText("Ushas", { exact: true })).toBeVisible();
  await expect(ushas.getByRole("link")).toHaveAccessibleName(/^Ushas Fijador Cejas Ushas Aqua/);

  // La referencia es una pastilla que copia.
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await ushas.getByRole("button", { name: "Copiar la referencia P001" }).click();
  await expect(ushas.getByRole("status")).toHaveText("Referencia P001 copiada");

  // Al por mayor: lo que se gana por unidad (10.500 − 6.900).
  await page.evaluate(() => localStorage.setItem("yk-modo", "mayor"));
  await page.reload();
  await expect(page.locator("[data-tarjeta]").first().getByText("Ganas $3.600 c/u")).toBeVisible();

  // Una oferta lleva su porcentaje.
  await page.goto("/labios");
  await expect(page.getByText("Oferta −31 %").first()).toBeVisible();
});

test("al pasar el ratón la baldosa muestra la segunda foto", async ({ page, isMobile }) => {
  test.skip(isMobile || test.info().project.name !== "escritorio", "solo con ratón");
  await page.goto("/ojos");
  const tarjeta = page.locator("[data-tarjeta]", { has: page.locator("img[data-foto2]") }).first();
  const segunda = tarjeta.locator("img[data-foto2]");
  await expect(segunda).not.toHaveAttribute("src", /./);
  await tarjeta.scrollIntoViewIfNeeded();
  await tarjeta.locator("[data-foto]").hover();
  await expect(segunda).toHaveAttribute("data-lista", "");
  await expect(segunda).toHaveCSS("opacity", "1");
  await expect(tarjeta.locator(".foto-uno")).toHaveCSS("opacity", "0");
});
