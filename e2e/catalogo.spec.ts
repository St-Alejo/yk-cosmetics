import { expect, test, type Page } from "@playwright/test";
import { agregarDesdeRejilla, sinCajon } from "./rejilla";

test.beforeEach(({ page }) => sinCajon(page));

/*
 * Criterios de aceptación de la fase 2 (PLAN §8):
 * 1. Buscar «rímel» trae pestañinas.
 * 2. Buscar «P034» abre esa ficha.
 * 3. Filtrar y volver de la ficha conserva filtros y posición.
 */

const campo = (page: Page) => page.getByRole("combobox", { name: "Buscar en el catálogo" });

/** En el celular el buscador va plegado bajo la lupa de la cabecera (PLAN-R8 §C). */
async function abrirBuscador(page: Page) {
  const lupa = page.getByRole("button", { name: "Buscar en el catálogo" });
  if (await lupa.isVisible()) {
    await lupa.click();
    await expect(campo(page)).toBeFocused();
  }
}

test("buscar «rímel» trae las pestañinas", async ({ page }) => {
  await page.goto("/");
  await abrirBuscador(page);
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
  await abrirBuscador(page);
  await campo(page).fill("P034");
  await expect(page.getByRole("option", { name: /Pestañina Sky High/ })).toBeVisible();
  await campo(page).press("Enter");
  await expect(page).toHaveURL(/\/producto\/pestanina-sky-high-p034$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pestañina Sky High");
});

test("el buscador vacío ofrece las categorías y las marcas, y se eligen con el teclado", async ({ page }) => {
  await page.goto("/");
  await abrirBuscador(page);
  await campo(page).focus();
  // Atajos (R9.5): las 8 categorías del catálogo y las 6 marcas con más referencias.
  await expect(page.getByRole("group", { name: "Categorías" }).getByRole("option")).toHaveCount(8);
  await expect(page.getByRole("group", { name: "Marcas" }).getByRole("option")).toHaveCount(6);
  await campo(page).press("ArrowDown");
  await campo(page).press("Enter");
  await expect(page).toHaveURL(/\/sombras$/);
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
    await page.getByRole("group", { name: "Filtros" }).getByRole("button", { name: "Marca" }).click();
    await page.getByRole("checkbox", { name: /Bioaqua/ }).check();
    await page.keyboard.press("Escape");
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
  // La ficha es estática y en reposo llega en milisegundos, pero con tres navegadores en paralelo
  // esta máquina la llegó a servir en 4,3 s (R9.5): aquí se prueba que vuelvan los filtros y la
  // posición, no la velocidad, así que la espera es la de una navegación y no la de un cambio en pantalla.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(nombre, { timeout: 10_000 });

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
  await expect(
    page.getByRole("list", { name: "Filtros puestos" }).getByRole("button", { name: /Hasta \$5\.000/ }),
  ).toBeVisible();
});

test("en escritorio los filtros van en una barra que se queda arriba, con desplegables", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio", "en celular y tableta los filtros van en un diálogo");
  await page.goto("/cuidado-facial");
  const barra = page.getByRole("group", { name: "Filtros" });
  // Sin panel lateral de filtros en el contenido (la barra de anuncios de arriba es otro «aside»).
  await expect(page.locator("main").getByRole("complementary")).toHaveCount(0);

  // El precio es una sola opción: al elegirla el desplegable se cierra y el botón la dice.
  await barra.getByRole("button", { name: "Precio" }).click();
  const hasta = page.getByRole("radio", { name: /Hasta \$5\.000/ });
  await expect(hasta).toBeVisible();
  await hasta.check();
  await expect(hasta).toBeHidden();
  await expect(page).toHaveURL(/precio=hasta-5000/);
  await expect(barra.getByRole("button", { name: /^Hasta \$5\.000/ })).toBeVisible();

  // Las marcas se eligen varias seguidas; Esc lo cierra.
  await barra.getByRole("button", { name: "Marca" }).click();
  await page.getByRole("checkbox", { name: /Bioaqua/ }).check();
  await expect(page.getByRole("checkbox", { name: /Bioaqua/ })).toBeVisible();
  await expect(page).toHaveURL(/marca=bioaqua/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("checkbox", { name: /Bioaqua/ })).toBeHidden();
  await expect(barra.getByRole("button", { name: "Marca (1)" })).toBeVisible();

  // Al bajar, la barra sigue arriba.
  await page.mouse.wheel(0, 1600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await expect.poll(async () => (await barra.boundingBox())!.y).toBeLessThan(40);
});

test("«Ya en mi bolsa» deja lo que hay en la bolsa y «Más ganancia» solo sale al por mayor", async ({ page }, info) => {
  await page.goto("/ojos/cejas");
  await agregarDesdeRejilla(page, "Fijador Cejas Ushas Aqua");
  await agregarDesdeRejilla(page, "Sombra Cejas Osito");
  await expect(page.getByRole("link", { name: "Bolsa 2 unidades" })).toBeVisible();

  const ordenar = page.getByRole("combobox", { name: "Ordenar" });
  await expect(ordenar.getByRole("option", { name: "Más ganancia" })).toHaveCount(0);

  if (info.project.name === "escritorio") {
    await page.getByRole("group", { name: "Filtros" }).getByRole("button", { name: "Más filtros" }).click();
    await page.getByRole("checkbox", { name: /Ya en mi bolsa/ }).check();
    await page.keyboard.press("Escape");
  } else {
    await page.getByRole("button", { name: /Filtrar/ }).click();
    const panel = page.getByRole("dialog", { name: "Filtrar productos" });
    await panel.getByRole("checkbox", { name: /Ya en mi bolsa/ }).check();
    await panel.getByRole("button", { name: /^Ver 2 productos/ }).click();
  }
  await expect(page).toHaveURL(/bolsa=1/);
  await expect(page.locator("[data-cuenta]")).toHaveText(/^2 productos de \d+$/);
  await expect(page.getByRole("list", { name: "Filtros puestos" })).toContainText("Ya en mi bolsa");

  // Al por mayor aparece «Más ganancia» y ordena por lo que se gana por unidad.
  await page.evaluate(() => localStorage.setItem("yk-modo", "mayor"));
  await page.goto("/ojos/cejas?orden=mas-ganancia");
  await expect(ordenar).toHaveValue("mas-ganancia");
  const ganancias = await page
    .locator("main ul[data-entra=baldosas] > li .solo-mayor strong")
    .evaluateAll((els) => els.slice(0, 8).map((e) => Number(e.textContent!.replace(/\D/g, ""))));
  expect(ganancias.length).toBeGreaterThan(4);
  expect([...ganancias].sort((a, b) => b - a)).toEqual(ganancias);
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

test("la vista «Lista» trae filas con miniatura, referencia, precio y cantidad", async ({ page }) => {
  await page.goto("/ojos/cejas");
  const total = Number(await page.locator("[data-cuenta] strong").textContent());
  await page.getByRole("group", { name: "Ver como" }).getByRole("button", { name: "Lista", exact: true }).click();
  await expect(page).toHaveURL(/vista=lista/);
  const filas = page.locator("main [data-lista] > li");
  await expect(filas).toHaveCount(total);

  const fila = filas.filter({ hasText: "Fijador Cejas Ushas Aqua" });
  expect(Math.round((await fila.locator("[data-foto]").boundingBox())!.width)).toBe(64);
  await expect(fila.getByRole("button", { name: "Copiar la referencia P001" })).toBeVisible();
  await expect(fila).toContainText("Por mayor $");
  await agregarDesdeRejilla(fila, "Fijador Cejas Ushas Aqua");
  await expect(fila.getByRole("spinbutton", { name: "Cantidad de Fijador Cejas Ushas Aqua" })).toHaveValue("1");

  // Al por mayor dice lo que se gana, y la vista se queda al recargar.
  await page.evaluate(() => localStorage.setItem("yk-modo", "mayor"));
  await page.reload();
  await expect(page.getByRole("button", { name: "Lista", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(filas.filter({ hasText: "Fijador Cejas Ushas Aqua" })).toContainText("Ganas $3.600 c/u");
});

test("la rejilla se ve de a 24, trae 24 más y al volver de una ficha sigue igual", async ({ page, request }) => {
  // Los enlaces a las 166 fichas van en el HTML aunque se vean de a 24.
  const html = await (await request.get("/cuidado-facial")).text();
  expect(new Set(html.match(/href="\/producto\/[^"]+"/g)).size).toBeGreaterThanOrEqual(166);

  await page.goto("/cuidado-facial");
  const baldosas = page.locator("main ul[data-entra=baldosas] > li[data-i]");
  await expect(baldosas.filter({ visible: true })).toHaveCount(24);
  await expect(page.getByText("Viendo 24 de 166 productos")).toBeVisible();
  await page.getByRole("button", { name: "Ver 24 más (142 restantes)" }).click();
  await expect(baldosas.filter({ visible: true })).toHaveCount(48);
  await expect(page.locator('main li[data-i="24"] a').first()).toBeFocused();
  await expect(page.getByText("Viendo 48 de 166 productos")).toBeVisible();

  const elegida = page.locator('main li[data-i="40"] a').first();
  await elegida.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const antes = await page.evaluate(() => window.scrollY);
  const nombre = (await elegida.locator("h2").textContent())!.trim();
  await elegida.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(nombre);

  await page.goBack();
  await expect(baldosas.filter({ visible: true })).toHaveCount(48);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(antes - 150);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(antes + 150);
  await expect(elegida).toBeInViewport();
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
  // Con el filtro de kits, para que quede en la primera tanda.
  await page.goto("/ojos?kit=1");
  const tarjeta = page.locator("[data-tarjeta]", { has: page.getByRole("heading", { name: "Kit Warda 3 en 1" }) });
  await expect(tarjeta.getByText("Kit", { exact: true })).toBeVisible();
  await expect(tarjeta.getByText("Por mayor $7.800")).toBeVisible();

  await page.goto("/ojos");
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
  await page.goto("/labios?oferta=1");
  await expect(page.getByText("Oferta −31 %").first()).toBeVisible();
});

test("al pasar el ratón la baldosa pide la segunda foto y la muestra con «Ver foto real»", async ({ page, isMobile }) => {
  test.skip(isMobile || test.info().project.name !== "escritorio", "solo con ratón");
  await page.goto("/ojos");
  const tarjeta = page.locator("[data-tarjeta]", { has: page.locator("img[data-foto2]") }).first();
  const segunda = tarjeta.locator("img[data-foto2]");
  await expect(segunda).not.toHaveAttribute("src", /./);
  await tarjeta.scrollIntoViewIfNeeded();
  // Pasar por la foto la pide (R9.3) pero no la cambia: la escena de estudio se queda.
  await tarjeta.locator("[data-foto]").hover();
  await expect(segunda).toHaveAttribute("data-lista", "");
  await expect(segunda).toHaveCSS("opacity", "0");
  // La pastilla de arriba la muestra mientras el puntero está encima.
  await tarjeta.locator("button[data-ver-real]").hover();
  await expect(segunda).toHaveCSS("opacity", "1");
  await expect(tarjeta.locator(".foto-uno")).toHaveCSS("opacity", "0");
});
