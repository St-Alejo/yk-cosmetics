import { expect, test, type Page } from "@playwright/test";

/*
 * Escena «El pedido se llena» de la franja mayorista (components/portada/EscenaPedido.tsx): en
 * pantallas anchas el scroll lleva los cuatro pasos y llena la bolsa con un surtido real; en todo
 * lo demás (celular, tableta, «reducir movimiento», sin JS) se ve la composición terminada.
 */

const LINEAS = [
  { texto: /Mascarillas Surtidas × 20/, total: "$34.000" },
  { texto: /Mascarilla Velo Bioaqua × 20/, total: "$36.000" },
  { texto: /Suero Nicotinamida Bioaqua × 6/, total: "$36.600" },
  { texto: /Jabón Facial Ácido Hialurónico Bioaqua × 6/, total: "$45.000" },
];

const escena = (page: Page) => page.locator(".pedido");

/** Lleva el recorrido de la escena a una fracción (0 a 1) y espera a que se pinte. */
async function irA(page: Page, fraccion: number) {
  await page.evaluate((f) => {
    const pista = document.querySelector<HTMLElement>(".pedido-pista")!;
    const arriba = pista.getBoundingClientRect().top + scrollY;
    scrollTo(0, arriba + f * (pista.offsetHeight - innerHeight));
  }, fraccion);
  await page.waitForTimeout(400);
}

async function terminada(page: Page) {
  const e = escena(page);
  await expect(e.getByRole("heading", { level: 2, name: "Compra por mayor" })).toBeVisible();
  await expect(e.locator(".pedido-pasos > li")).toHaveCount(4);
  for (const l of LINEAS) {
    const fila = e.locator(".pedido-linea").filter({ hasText: l.texto });
    await expect(fila).toBeVisible();
    await expect(fila).toContainText(l.total);
  }
  await expect(e.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "150000");
  await expect(e.getByText("Total por mayor $151.600")).toBeVisible();
  await expect(e.getByText("Ya tienes precio por mayor")).toBeVisible();
  const boton = e.getByRole("link", { name: "Armar mi pedido" });
  await expect(boton).toBeVisible();
  await expect(boton).toHaveAttribute("href", "/mayoristas/pedido-rapido");
  await expect(boton).toHaveCSS("opacity", "1");
}

test("sin escena: la bolsa ya llena, los cuatro pasos y el botón", async ({ page }, info) => {
  test.skip(info.project.name === "escritorio", "en escritorio corre la escena");
  await page.goto("/");
  await escena(page).scrollIntoViewIfNeeded();
  await expect(escena(page)).not.toHaveAttribute("data-viva");
  await terminada(page);
  // Nada queda fijo: la franja ocupa su alto natural.
  expect(await page.locator(".pedido-escenario").evaluate((el) => getComputedStyle(el).position)).toBe("static");
});

test.describe("escritorio", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "escritorio", "solo en pantalla ancha"));

  test("a 0, 50 y 100 % los pasos avanzan y los productos llenan la bolsa", async ({ page }) => {
    await page.goto("/");
    const e = escena(page);
    await expect(e).toHaveAttribute("data-viva", "");
    const barra = e.getByRole("progressbar");
    const actual = e.locator('.pedido-pasos > li[aria-current="step"]');
    const boton = e.getByRole("link", { name: "Armar mi pedido" });

    // 0 %: primer paso, bolsa vacía, sin botón.
    await irA(page, 0);
    await expect(actual).toHaveText(/Compro para vender/);
    await expect(barra).toHaveAttribute("aria-valuenow", "0");
    await expect(e.locator(".pedido-linea[data-llego]")).toHaveCount(0);
    await expect(boton).toHaveCSS("opacity", "0");

    // El escenario queda fijo mientras se recorre.
    const fijo = await page.locator(".pedido-escenario").boundingBox();
    await irA(page, 0.3);
    expect(Math.abs((await page.locator(".pedido-escenario").boundingBox())!.y - fijo!.y)).toBeLessThan(2);

    // 50 %: «Surte tu pedido» con la bolsa a medio llenar y la cuenta al día.
    await irA(page, 0.5);
    await expect(actual).toHaveText(/Surte tu pedido/);
    const llegaron = await e.locator(".pedido-linea[data-llego]").count();
    expect(llegaron).toBeGreaterThan(0);
    expect(llegaron).toBeLessThan(4);
    const valor = Number(await barra.getAttribute("aria-valuenow"));
    expect(valor).toBeGreaterThan(0);
    expect(valor).toBeLessThan(150_000);
    await expect(e.getByText("Te faltan")).toBeVisible();

    // 100 %: último paso, todo terminado.
    await irA(page, 1);
    await expect(actual).toHaveText(/Paga y recíbelo/);
    await terminada(page);
  });

  test("con «reducir movimiento» queda la composición terminada", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    await escena(page).scrollIntoViewIfNeeded();
    await expect(escena(page)).not.toHaveAttribute("data-viva");
    await terminada(page);
    await ctx.close();
  });

  test("sin JavaScript el contenido está completo", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    await escena(page).scrollIntoViewIfNeeded();
    await terminada(page);
    await ctx.close();
  });

  test("el botón sigue a mano con el teclado aunque la escena no haya llegado al final", async ({ page }) => {
    await page.goto("/");
    await expect(escena(page)).toHaveAttribute("data-viva", "");
    await irA(page, 0);
    const boton = escena(page).getByRole("link", { name: "Armar mi pedido" });
    await boton.focus();
    await expect(boton).toBeFocused();
    await expect(boton).toHaveCSS("opacity", "1");
  });
});
