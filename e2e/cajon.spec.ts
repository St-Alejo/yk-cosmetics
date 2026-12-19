import { expect, test, type Locator, type Page } from "@playwright/test";
import { agregarDesdeRejilla, tocarEnBaldosa } from "./rejilla";

/*
 * Criterios de R9.4 (PLAN-R9 §7): agregar → cajón → WhatsApp con el mensaje correcto, en los tres
 * anchos; foco atrapado y anuncio para lectores de pantalla; sin JavaScript la bolsa funciona
 * como antes. Y el riesgo de §8: el cajón no interrumpe a quien agrega varios seguidos (abre con
 * la primera «Agregar» de la visita, se cierra con Esc, el velo, «Cerrar» o «Seguir comprando» y
 * no se vuelve a abrir; con el cajón abierto, lo que se agrega lo actualiza).
 */

const PRODUCTO = "Brillo Mariposa MyK";
const cajon = (page: Page) => page.getByRole("dialog", { name: "Agregado a tu bolsa" });

async function abrirConPrimerAgregar(page: Page): Promise<Locator> {
  await page.goto("/labios");
  await page.waitForLoadState("networkidle");
  await agregarDesdeRejilla(page, PRODUCTO);
  const c = cajon(page);
  await expect(c).toBeVisible();
  return c;
}

/** Un punto del velo: fuera del cajón, a su izquierda (panel) o encima (hoja). */
async function puntoDelVelo(c: Locator): Promise<{ x: number; y: number }> {
  return c.evaluate((d) => {
    const r = d.getBoundingClientRect();
    return r.left > 40
      ? { x: r.left / 2, y: window.innerHeight / 2 }
      : { x: window.innerWidth / 2, y: Math.max(8, r.top / 2) };
  });
}

test("la primera «Agregar» abre el cajón con lo agregado y el pedido de la bolsa", async ({ page }) => {
  const c = await abrirConPrimerAgregar(page);
  await expect(c).toContainText("Ref. L001 · 1 unidad");
  await expect(c).toContainText("Tu bolsa: 1 unidad");
  await expect(c.getByRole("progressbar")).toBeVisible();
  // La frase cuadra: lo que se lleva por mayor más lo que falta da el mínimo, y el total dice que es al detal.
  const frase = c.getByText(/Por mayor llevas \$[\d.]+ de \$150\.000: te faltan \$[\d.]+ para pagar todo a ese precio/);
  await expect(frase).toBeVisible();
  const [llevas, , falta] = ((await frase.textContent()) ?? "").match(/\$[\d.]+/g)!.map((x) => Number(x.replace(/\D/g, "")));
  expect(llevas + falta).toBe(150_000);
  await expect(c.getByText("al detal", { exact: true })).toBeVisible();
  await expect(c.getByRole("heading", { name: "Complétalo con" })).toBeVisible();

  // El mismo mensaje de WhatsApp que arma la bolsa.
  const pedir = c.getByRole("link", { name: "Pedir por WhatsApp" });
  await expect(pedir).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  const desdeCajon = await pedir.getAttribute("href");
  await page.goto("/pedido");
  const desdeBolsa = await page.getByRole("link", { name: "Enviar el pedido por WhatsApp" }).getAttribute("href");
  expect(desdeCajon).toBe(desdeBolsa);
  expect(new URL(desdeCajon!).searchParams.get("text")).toContain(PRODUCTO);
});

test("el foco queda dentro del cajón mientras está abierto", async ({ page }) => {
  const c = await abrirConPrimerAgregar(page);
  await expect(c.getByRole("button", { name: "Cerrar" })).toBeFocused();
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press("Tab");
    const dentro = await c.evaluate((d) => {
      const a = document.activeElement;
      return !a || a === document.body || d.contains(a);
    });
    expect(dentro, `Tab ${i + 1}: el foco salió del cajón`).toBe(true);
  }
});

for (const [como, cerrar] of [
  ["Esc", (_c: Locator, page: Page) => page.keyboard.press("Escape")],
  ["el velo", async (c: Locator, page: Page) => {
    const p = await puntoDelVelo(c);
    await page.mouse.click(p.x, p.y);
  }],
  ["«Cerrar»", (c: Locator) => c.getByRole("button", { name: "Cerrar" }).click()],
  ["«Seguir comprando»", (c: Locator) => c.getByRole("button", { name: "Seguir comprando" }).click()],
] as const) {
  test(`${como} cierra el cajón y el foco vuelve a la baldosa`, async ({ page }) => {
    const c = await abrirConPrimerAgregar(page);
    await cerrar(c, page);
    await expect(c).toBeHidden();
    await expect(page.getByRole("button", { name: `Una más de ${PRODUCTO}` })).toBeFocused();
  });
}

test("lo siguiente que se agrega en la visita no vuelve a abrir el cajón", async ({ page }) => {
  const c = await abrirConPrimerAgregar(page);
  await page.keyboard.press("Escape");
  await expect(c).toBeHidden();

  await agregarDesdeRejilla(page, "Brillo Kitty Pop");
  await expect(page.getByRole("link", { name: "Bolsa 2 unidades" })).toBeVisible();
  await expect(c).toBeHidden();

  // Ni al cambiar de página en la misma visita.
  await page.goto("/ojos/cejas");
  await agregarDesdeRejilla(page, "Fijador Cejas Ushas Aqua");
  await expect(page.getByRole("link", { name: "Bolsa 3 unidades" })).toBeVisible();
  await expect(cajon(page)).toBeHidden();
});

test("con el cajón abierto, «Complétalo con» agrega y el cajón se actualiza", async ({ page }) => {
  const c = await abrirConPrimerAgregar(page);
  const sugerencia = c.getByRole("button", { name: /^Agregar .+ a la bolsa$/ }).first();
  const nombre = (await sugerencia.getAttribute("aria-label"))!.replace(/^Agregar (.+) a la bolsa$/, "$1");
  await tocarEnBaldosa(sugerencia);

  await expect(c).toBeVisible();
  await expect(c).toContainText("Tu bolsa: 2 unidades");
  // La línea de arriba (la que lee el lector de pantalla al abrir) pasa a ser la sugerencia.
  const linea = c.locator(`[id="${await c.getAttribute("aria-describedby")}"]`);
  await expect(linea).toContainText(nombre);
  await expect(linea).toContainText("1 unidad");
  // Lo agregado con el cajón abierto se anuncia.
  await expect(c.locator("[aria-live=polite]")).toHaveText(`Agregado a tu bolsa: ${nombre}. Tu bolsa: 2 unidades.`);
  await expect(page.getByRole("link", { name: "Bolsa 2 unidades" })).toBeAttached();
});

test("al abrir, la foto vuela hasta la miniatura del cajón y no queda nada", async ({ page }) => {
  await page.goto("/labios");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const w = window as unknown as { __vuelos: number };
    w.__vuelos = 0;
    new MutationObserver((cambios) =>
      cambios.forEach((c) =>
        c.addedNodes.forEach((n) => (n as HTMLElement).classList?.contains("vuelo") && w.__vuelos++),
      ),
    ).observe(document.body, { childList: true });
  });
  await agregarDesdeRejilla(page, PRODUCTO);
  await expect(cajon(page)).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __vuelos: number }).__vuelos)).toBe(1);
  await expect(page.locator(".vuelo")).toHaveCount(0);
});

test.describe("con movimiento reducido", () => {
  test.use({ reducedMotion: "reduce" });

  test("el cajón aparece abierto, sin vuelo", async ({ page }) => {
    const c = await abrirConPrimerAgregar(page);
    expect(await c.evaluate((d) => getComputedStyle(d).translate)).toMatch(/^(none|0px)$/);
    await expect(page.locator(".vuelo")).toHaveCount(0);
  });
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("la bolsa funciona como antes: dice qué hacer y ofrece WhatsApp", async ({ page }) => {
    await page.goto("/pedido");
    await expect(page.getByRole("heading", { level: 1, name: "Tu bolsa" })).toBeVisible();
    await expect(page.getByText("Revisa cantidades y tonos")).toBeVisible();
    // Chromium con el JavaScript apagado por la prueba no da por visible el <noscript>: se revisa
    // lo que trae.
    const aviso = page.locator("noscript");
    expect((await aviso.allTextContents()).join(" ")).toContain("La bolsa necesita JavaScript");
    await expect(aviso.locator("a")).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=/);
    await page.goto("/labios");
    await expect(page.locator("[data-cajon]")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Brillo Mariposa MyK/ }).first()).toHaveAttribute("href", /^\/producto\//);
  });
});
