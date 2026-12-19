import { expect, test, type Locator, type Page } from "@playwright/test";
import { sinCajon } from "./rejilla";

test.beforeEach(({ page }) => sinCajon(page));

/*
 * Criterios de aceptación de R9.3 «Baldosa y ficha» (PLAN-R9 §7):
 * 1. Agregar desde la rejilla: con ratón, la barra que sube; en el celular, el «+».
 * 2. «Ver foto real» en la baldosa (catalogo.spec.ts) y en la ficha.
 * 3. La lupa sigue al puntero en escritorio.
 * 4. El visor: se abre con «Ampliar», con doble toque en el celular, acerca y devuelve el foco.
 * 5. «Complétalo con» y «Vistos hace poco».
 * El INP de «Agregar» se mide aparte, al final y sin otras pruebas en paralelo (rendimiento.spec.ts).
 */

/** L002: foto de estudio y una real del catálogo. */
const KITTY = { url: "/producto/brillo-kitty-pop-l002", nombre: "Brillo Kitty Pop" };
const HAPPY = { url: "/producto/sombra-happy-s001", nombre: "Sombra Happy" };

const conRaton = (nombre: string) => nombre === "escritorio";

async function hidratada(page: Page) {
  // El script del <head> marca data-js antes de hidratar; la red quieta asegura que React ya montó.
  await page.waitForLoadState("networkidle");
}

/**
 * Doble toque como el de una persona: dos toques seguidos en el mismo punto. Dos `tap()` revisan
 * el elemento antes de cada toque y, con la máquina cargada, pueden quedar a más de 320 ms, que
 * el visor ya no cuenta como doble toque.
 */
async function dobleToque(page: Page, el: Locator) {
  await el.scrollIntoViewIfNeeded();
  const caja = (await el.boundingBox())!;
  const pantalla = page.viewportSize()!;
  // El centro de lo que se ve del elemento (acercado, la capa es más grande que la pantalla).
  const x = (Math.max(caja.x, 0) + Math.min(caja.x + caja.width, pantalla.width)) / 2;
  const y = (Math.max(caja.y, 0) + Math.min(caja.y + caja.height, pantalla.height)) / 2;
  await page.touchscreen.tap(x, y);
  await page.touchscreen.tap(x, y);
}

test("con ratón la baldosa acerca la cámara, cruza el brillo y sube la barra de agregar", async ({ page }) => {
  test.skip(!conRaton(test.info().project.name), "solo con ratón");
  await page.goto("/labios");
  await hidratada(page);
  const tarjeta = page.locator("main [data-tarjeta]").nth(2);
  await tarjeta.scrollIntoViewIfNeeded();
  const barra = tarjeta.getByRole("button", { name: /^Agregar .+ a la bolsa$/ });
  await expect(barra).not.toBeInViewport();

  await tarjeta.locator("[data-foto]").hover();
  // La barra sube desde el borde de la foto y dice lo que hace.
  await expect(barra).toBeInViewport();
  await expect(barra).toContainText("Agregar a la bolsa");
  // La cámara se acerca un 5,5 % desde el piso.
  await expect
    .poll(() => tarjeta.locator("[data-camara]").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a))
    .toBeCloseTo(1.055, 2);
  // El brillo cruza una vez, con la silueta de la foto que se ve.
  const brillo = tarjeta.locator("[data-brillo]");
  expect(await brillo.evaluate((el) => el.getAnimations().length)).toBe(1);
  await expect(brillo).toHaveCSS("mask-image", /^url\(/);

  await barra.click();
  await expect(page.getByRole("link", { name: "Bolsa 1 unidad" })).toBeVisible();
});

test("en el celular el «+» de la baldosa agrega sin pasar el dedo antes", async ({ page }) => {
  test.skip(conRaton(test.info().project.name), "sin ratón");
  await page.goto("/ojos/cejas");
  await hidratada(page);
  const mas = page.getByRole("button", { name: "Agregar Fijador Cejas Ushas Aqua a la bolsa" });
  await expect(mas).toBeVisible();
  // Sin ratón no hay barra: el texto queda oculto y el botón es el «+».
  await expect(mas.locator(".agregar-texto")).toBeHidden();
  await mas.click();
  await expect(page.getByRole("spinbutton", { name: "Cantidad de Fijador Cejas Ushas Aqua" })).toHaveValue("1");
});

test("la ficha pasa de la foto de estudio a la real y vuelve", async ({ page }) => {
  await page.goto(KITTY.url);
  await hidratada(page);
  const galeria = page.getByRole("region", { name: `Fotos de ${KITTY.nombre}, 2 en total` });
  const real = page.getByRole("button", { name: "Ver foto real", exact: true });
  await real.click();
  await expect.poll(() => galeria.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth))).toBe(1);
  const estudio = page.getByRole("button", { name: "Ver foto de estudio" });
  await expect(estudio).toBeVisible();
  await estudio.click();
  await expect.poll(() => galeria.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth))).toBe(0);
  await expect(real).toBeVisible();
});

test("la lupa aumenta 2× el punto bajo el ratón", async ({ page }) => {
  test.skip(!conRaton(test.info().project.name), "solo con ratón");
  await page.goto(KITTY.url);
  await hidratada(page);
  const foto = page.locator("[data-galeria] [data-diapositiva]").first();
  const caja = (await foto.boundingBox())!;
  await page.mouse.move(caja.x + caja.width * 0.25, caja.y + caja.height * 0.3);
  await page.mouse.move(caja.x + caja.width * 0.26, caja.y + caja.height * 0.3);
  await expect(foto).toHaveAttribute("data-lupa", "");
  const img = foto.locator("img");
  await expect.poll(() => img.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a)).toBe(2);
  expect(await img.evaluate((el) => el.style.transformOrigin)).toMatch(/^2[56](\.\d)?% 30(\.\d)?%$/);
  await page.mouse.move(5, 5);
  await expect(foto).not.toHaveAttribute("data-lupa");
});

test("el visor se abre con «Ampliar», cambia con las flechas, acerca y devuelve el foco", async ({ page }) => {
  await page.goto(KITTY.url);
  await hidratada(page);
  const ampliar = page.getByRole("button", { name: "Ampliar la foto" });
  await ampliar.click();
  const visor = page.getByRole("dialog", { name: `Fotos de ${KITTY.nombre}` });
  await expect(visor).toBeVisible();
  await expect(visor.getByText("Foto de estudio")).toBeVisible();
  await expect(visor).toContainText("1 de 2");

  await page.keyboard.press("ArrowRight");
  await expect(visor.getByText("Foto real")).toBeVisible();
  await expect(visor).toContainText("2 de 2");

  // Doble clic (o doble toque) acerca 2,5× en ese punto; otra vez, vuelve a la foto entera.
  const capa = visor.locator("[data-zoom]").nth(1);
  const escala = () => capa.evaluate((el) => (el.style.transform ? new DOMMatrix(el.style.transform).a : 1));
  if (conRaton(test.info().project.name)) await capa.dblclick();
  else await dobleToque(page, capa);
  await expect.poll(escala).toBe(2.5);
  if (conRaton(test.info().project.name)) await capa.dblclick();
  else await dobleToque(page, capa);
  await expect.poll(escala).toBe(1);

  await page.keyboard.press("Escape");
  await expect(visor).toBeHidden();
  await expect(ampliar).toBeFocused();
  // La galería queda en la foto que se miraba en el visor.
  const galeria = page.locator("[data-galeria]");
  await expect.poll(() => galeria.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth))).toBe(1);
});

test("en el celular dos toques en la foto abren el visor", async ({ page }) => {
  test.skip(test.info().project.name !== "celular", "solo en el celular");
  await page.goto(KITTY.url);
  await hidratada(page);
  // El visor se pide en reposo: se espera a que llegue para que el doble toque lo abra al instante.
  await page.waitForLoadState("networkidle");
  const foto = page.locator("[data-galeria] [data-diapositiva]").first();
  await dobleToque(page, foto);
  await expect(page.getByRole("dialog", { name: `Fotos de ${KITTY.nombre}` })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("«Complétalo con» ofrece tres que no están en la bolsa y agrega sin que desaparezcan", async ({ page }) => {
  await page.goto(KITTY.url);
  await hidratada(page);
  const seccion = page.locator("section", { has: page.getByRole("heading", { name: "Complétalo con" }) });
  const items = seccion.getByRole("listitem");
  await expect(items).toHaveCount(3);
  const primero = (await items.first().getByRole("link").innerText()).trim();

  await seccion.getByRole("button", { name: `Agregar ${primero} a la bolsa` }).click();
  await expect(seccion.getByRole("spinbutton", { name: `Cantidad de ${primero}` })).toHaveValue("1");
  await expect(items).toHaveCount(3);

  // Al volver, lo que ya está en la bolsa deja su lugar a otro.
  await page.reload();
  await hidratada(page);
  await expect(items).toHaveCount(3);
  await expect(seccion.getByRole("link", { name: primero, exact: true })).toHaveCount(0);
});

test("«Vistos hace poco» muestra las otras fichas abiertas, la última primero", async ({ page }) => {
  await page.goto(HAPPY.url);
  await hidratada(page);
  await expect(page.getByRole("heading", { name: "Vistos hace poco" })).toHaveCount(0);
  await page.goto(KITTY.url);
  await hidratada(page);
  const fila = page.locator("section", { has: page.getByRole("heading", { name: "Vistos hace poco" }) });
  await expect(fila.getByRole("link", { name: HAPPY.nombre })).toBeVisible();
  // La ficha abierta no se repite en su propia fila.
  await expect(fila.getByRole("link", { name: KITTY.nombre })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("yk-vistos") ?? "[]"))).toEqual(["L002", "S001"]);
});

test("en escritorio la caja de compra queda a la vista al bajar por la ficha", async ({ page }) => {
  test.skip(test.info().project.name !== "escritorio", "desde 1024 px");
  await page.goto(KITTY.url);
  await hidratada(page);
  const agregar = page.getByRole("button", { name: "Agregar a la bolsa", exact: true });
  await expect(agregar).toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(600);
  await expect(agregar).toBeInViewport();
  await expect(page.getByRole("heading", { name: "Complétalo con" })).toBeInViewport();
});
