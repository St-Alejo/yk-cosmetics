import { expect, test, type Locator, type Page } from "@playwright/test";
import { agregarDesdeRejilla, sinCajon, tocarEnBaldosa } from "./rejilla";

test.beforeEach(({ page }) => sinCajon(page));

/*
 * Criterios de aceptación de la fase 4 (PLAN §8):
 * 1. La bolsa cobra bien por debajo, en y por encima de $150.000 y de $120.000 (recompra).
 * 2. Pegar 10 referencias en el pedido rápido arma la bolsa.
 * 3. El mensaje de WhatsApp coincide con la bolsa.
 * Además: la ficha y los kits agregan a la bolsa, y la cabecera cuenta las unidades.
 */

const cop = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

/** R027, Polvo Suelto MyK: $7.500 por mayor, $11.000 al detal, sin tonos ni promoción. */
const POLVO = { ref: "R027", nombre: "Polvo Suelto MyK", mayor: 7_500, detal: 11_000 };

async function bolsaCon(page: Page, estado: object) {
  await page.goto("/pedido");
  await page.evaluate((e) => localStorage.setItem("yk-bolsa", JSON.stringify(e)), estado);
  await page.reload();
}

const resumen = (page: Page) => page.locator("section", { has: page.getByRole("heading", { name: "Resumen" }) });
/** La barra hacia el precio por mayor, arriba de la bolsa desde R9.4. */
const minimo = (page: Page) => page.getByRole("region", { name: "Precio por mayor", exact: true });

async function cobra(page: Page, unidades: number, porMayor: boolean) {
  const r = resumen(page);
  const unitario = porMayor ? POLVO.mayor : POLVO.detal;
  await expect(r.getByText(porMayor ? "Subtotal, precio por mayor" : "Subtotal, precio al detal")).toBeVisible();
  await expect(r.locator("dd").first()).toHaveText(cop(unidades * unitario));
}

test("la barra del mínimo cobra al detal por debajo de $150.000 y por mayor desde ahí", async ({ page }) => {
  await bolsaCon(page, { lineas: [{ ref: POLVO.ref, cantidad: 19 }] });
  const m = minimo(page);

  // 19 × $7.500 = $142.500: faltan $7.500 y se cobra al detal.
  await expect(m.getByText(`Te faltan ${cop(7_500)} para el precio por mayor`)).toBeVisible();
  await cobra(page, 19, false);
  await expect(m.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "142500");

  // Justo en $150.000 ya es precio por mayor.
  await page.getByRole("button", { name: `Una más de ${POLVO.nombre}` }).click();
  await expect(m.getByText("Ya tienes precio por mayor")).toBeVisible();
  await cobra(page, 20, true);
  await expect(m.getByText(`ahorras ${cop(20 * (POLVO.detal - POLVO.mayor))} frente al detal`)).toBeVisible();

  // Por encima sigue por mayor.
  await page.getByRole("button", { name: `Una más de ${POLVO.nombre}` }).click();
  await cobra(page, 21, true);

  // Y al volver por debajo, otra vez al detal.
  await page.getByRole("button", { name: `Una menos de ${POLVO.nombre}` }).click();
  await page.getByRole("button", { name: `Una menos de ${POLVO.nombre}` }).click();
  await cobra(page, 19, false);
});

test("con «ya les he comprado antes» el mínimo baja a $120.000", async ({ page }) => {
  await bolsaCon(page, { lineas: [{ ref: POLVO.ref, cantidad: 15 }] });
  const r = resumen(page);
  const m = minimo(page);
  const recompra = r.getByRole("checkbox", { name: /Ya les he comprado antes/ });

  // 15 × $7.500 = $112.500: contra $150.000 faltan $37.500; contra $120.000, $7.500.
  await expect(m.getByText(`Te faltan ${cop(37_500)}`)).toBeVisible();
  await recompra.check();
  await expect(m.getByText(`Te faltan ${cop(7_500)}`)).toBeVisible();
  await cobra(page, 15, false);

  await page.getByRole("button", { name: `Una más de ${POLVO.nombre}` }).click();
  await expect(m.getByText("Ya tienes precio por mayor")).toBeVisible();
  await cobra(page, 16, true);

  await page.getByRole("button", { name: `Una más de ${POLVO.nombre}` }).click();
  await cobra(page, 17, true);

  // Sin la recompra, $127.500 vuelve a quedar por debajo de $150.000.
  await recompra.uncheck();
  await expect(m.getByText(`Te faltan ${cop(22_500)}`)).toBeVisible();
  await cobra(page, 17, false);

  // La elección queda guardada al volver a la página.
  await recompra.check();
  await page.reload();
  await expect(resumen(page).getByRole("checkbox", { name: /Ya les he comprado antes/ })).toBeChecked();
});

/** Diez referencias del catálogo, como llegarían por WhatsApp, una que no existe y una que no es referencia. */
const LISTA = [
  "P034 x 6",
  "L046 x 6",
  "12 C001",
  "S001 x 3",
  "R009 x 4",
  "A006 1 docena",
  "B002 x 2",
  "P004 x 5",
  "L002 x 10",
  "C029 x 3",
  "P999 x 4",
  "Z999 x 2",
].join("\n");
const REFS = ["P034", "L046", "C001", "S001", "R009", "A006", "B002", "P004", "L002", "C029"];
/** Suma por mayor de la lista (C001 lleva la promo de 10 por $17.000): ver tests/pedido.test.ts. */
const TOTAL_LISTA = 261_200;

async function pegarLista(page: Page) {
  await page.goto("/mayoristas/pedido-rapido");
  await page.getByLabel("Tu lista").fill(LISTA);
  const filas = page.locator("tbody tr");
  await expect(filas).toHaveCount(10);
  const aviso = page.getByRole("status");
  await expect(aviso).toContainText("No está en el catálogo: P999");
  await expect(aviso).toContainText("«Z999 x 2»");
  await page.getByRole("button", { name: "Agregar 10 referencias a la bolsa" }).click();
  await expect(page).toHaveURL(/\/pedido$/);
}

const lineasBolsa = (page: Page): Locator =>
  page.locator("main ul li").filter({ has: page.getByRole("button", { name: /^Quitar/ }) }).filter({ visible: true });

test("pegar 10 referencias arma la bolsa y marca la que no existe", async ({ page }) => {
  await pegarLista(page);
  const lineas = lineasBolsa(page);
  await expect(lineas).toHaveCount(10);
  for (const ref of REFS) await expect(lineas.filter({ hasText: `Ref. ${ref}` })).toHaveCount(1);

  const r = resumen(page);
  await expect(minimo(page).getByText("Ya tienes precio por mayor")).toBeVisible();
  await expect(r.locator("dd").first()).toHaveText(cop(TOTAL_LISTA));
  await expect(page.getByRole("link", { name: "Bolsa 63 unidades" })).toBeVisible();
});

test("el mensaje de WhatsApp dice lo mismo que la bolsa", async ({ page }) => {
  await pegarLista(page);
  const r = resumen(page);
  await r.getByRole("radio", { name: /Envío a otra ciudad/ }).check();
  await r.getByLabel("Ciudad de destino").fill("Ipiales");

  const enlace = r.getByRole("link", { name: "Enviar el pedido por WhatsApp" });
  await expect(enlace).toHaveAttribute("href", /Ipiales/);
  const href = (await enlace.getAttribute("href"))!;
  const url = new URL(href);
  expect(url.hostname).toBe("wa.me");
  const mensaje = url.searchParams.get("text")!;

  // Cada línea de la bolsa aparece con su cantidad, referencia y subtotal.
  const lineas = lineasBolsa(page);
  const n = await lineas.count();
  expect(n).toBe(10);
  let unidades = 0;
  for (let i = 0; i < n; i++) {
    const linea = lineas.nth(i);
    const ref = (await linea.getByText(/^Ref\. /).textContent())!.match(/Ref\. (\w+)/)![1];
    const cantidad = Number(await linea.getByRole("spinbutton").inputValue());
    const subtotal = (await linea.locator("p.cifras.text-lg").textContent())!.trim();
    unidades += cantidad;
    const enMensaje = mensaje.split("\n").find((l) => l.startsWith(`• ${cantidad} × Ref. ${ref} · `));
    expect(enMensaje, `línea de ${ref}`).toBeDefined();
    expect(enMensaje!.endsWith(`: ${subtotal}`), `${enMensaje} termina en ${subtotal}`).toBe(true);
  }
  expect(mensaje.match(/^• /gm)).toHaveLength(10);
  expect(mensaje).toContain(`${unidades} unidades, precio por mayor.`);
  expect(mensaje).toContain(`Subtotal: ${cop(TOTAL_LISTA)}`);
  expect(mensaje).toContain("Ciudad: Ipiales");
  expect(mensaje).toContain(`Total: ${cop(TOTAL_LISTA)} más el envío`);
  expect(mensaje).toContain("Es mi primera compra.");

  // Con domicilio en Pasto, el total suma el domicilio.
  await r.getByRole("radio", { name: /zona periférica/ }).check();
  await expect(enlace).toHaveAttribute("href", /Pasto/);
  const otro = new URL((await enlace.getAttribute("href"))!).searchParams.get("text")!;
  expect(otro).toContain(`Total: ${cop(TOTAL_LISTA + 7_000)}`);
  await expect(r.locator("dd").last()).toHaveText(cop(TOTAL_LISTA + 7_000));
});

test("la ficha agrega con tono y cantidad, y la cabecera cuenta", async ({ page }) => {
  await page.goto("/producto/mascarillas-surtidas-c001");
  await page.getByText("#4 Arándanos", { exact: true }).click();
  await page.getByRole("button", { name: /^Una más de / }).click();
  await page.getByRole("button", { name: /^Una más de / }).click();
  await page.getByRole("button", { name: "Agregar a la bolsa" }).click();
  await expect(page.getByText("Listo: 3 en tu bolsa")).toBeVisible();
  await expect(page.getByRole("link", { name: "Bolsa 3 unidades" })).toBeVisible();

  await page.getByRole("link", { name: /Ver la bolsa/ }).click();
  await expect(page).toHaveURL(/\/pedido$/);
  const lineas = lineasBolsa(page);
  await expect(lineas).toHaveCount(1);
  await expect(lineas.first()).toContainText("Ref. C001 · #4 Arándanos");
});

test("un surtido de /kits pasa entero a la bolsa", async ({ page }) => {
  await page.goto("/kits#para-vender");
  const surtido = page.locator("#para-vender article").first();
  const filas = await surtido.locator("tbody tr").count();
  await surtido.getByRole("button", { name: "Llevar a la bolsa" }).click();
  await expect(surtido.getByText("Listo, está en tu bolsa.")).toBeVisible();
  await surtido.getByRole("link", { name: "Ver la bolsa" }).click();
  await expect(page).toHaveURL(/\/pedido$/);
  await expect(lineasBolsa(page)).toHaveCount(filas);
  await expect(minimo(page).getByText("Ya tienes precio por mayor")).toBeVisible();
});

test("la bolsa vacía ofrece por dónde empezar", async ({ page }) => {
  await page.goto("/pedido");
  await expect(page.getByText("Tu bolsa está vacía")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: /Pedido rápido/ })).toHaveAttribute(
    "href",
    "/mayoristas/pedido-rapido",
  );
});

test("la rejilla agrega sin abrir la ficha, con tono, y la barra cuenta hacia el mínimo", async ({ page }) => {
  await page.goto("/ojos/cejas");
  await page.evaluate(() => localStorage.setItem("yk-modo", "mayor"));
  await page.reload();
  const barra = page.getByRole("region", { name: "Tu pedido" });

  // Sin tonos: el «+» suma una unidad y se vuelve «− 1 +».
  await agregarDesdeRejilla(page, "Fijador Cejas Ushas Aqua");
  await expect(page.getByRole("spinbutton", { name: "Cantidad de Fijador Cejas Ushas Aqua" })).toHaveValue("1");
  await page.getByRole("button", { name: "Una más de Fijador Cejas Ushas Aqua" }).click();
  for (const nombre of ["Voluminizador de Cejas", "Sombra Cejas Osito", "Fijador Tratamiento Cejas"]) {
    await agregarDesdeRejilla(page, nombre);
  }

  // Con tonos: abre el selector y cada tono es su línea.
  await tocarEnBaldosa(page.getByRole("button", { name: /^Elegir tono de Lápiz 2 en 1/ }));
  const tonos = page.getByRole("dialog", { name: "Elige el tono" });
  await tonos.getByRole("button", { name: /Lápiz negro$/ }).click();
  await expect(tonos.getByRole("spinbutton", { name: /Lápiz negro$/ })).toHaveValue("1");
  await tonos.getByRole("button", { name: "Listo" }).click();
  await expect(tonos).toBeHidden();
  await expect(page.getByRole("button", { name: /^1 en la bolsa\. Cambiar tonos de Lápiz 2 en 1/ })).toBeVisible();

  // 2 × 6.900 + 3.700 + 4.200 + 5.100 + 3.900 = 30.700 por mayor: faltan 119.300.
  await expect(barra).toContainText("6 unidades · $30.700");
  await expect(barra).toContainText("Faltan $119.300 para el mínimo");
  await expect(barra.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "30700");
  await expect(page.getByRole("link", { name: "Bolsa 6 unidades" })).toBeVisible();

  // Bajar a cero quita la línea y vuelve el «+».
  await page.getByRole("button", { name: "Agregar Fijador Tratamiento Cejas a la bolsa" }).waitFor({ state: "detached" });
  await page.getByRole("button", { name: "Una menos de Fijador Tratamiento Cejas" }).click();
  await expect(page.getByRole("button", { name: "Agregar Fijador Tratamiento Cejas a la bolsa" })).toBeFocused();
  await agregarDesdeRejilla(page, "Marcador 4 Pelos Café");

  await barra.getByRole("link", { name: "Ver pedido" }).click();
  await expect(page).toHaveURL(/\/pedido$/);
  const lineas = lineasBolsa(page);
  await expect(lineas).toHaveCount(5);
  await expect(page.getByText("Ref. P036 · Lápiz negro")).toBeVisible();
});
