import path from "node:path";
import { agregarDesdeRejilla, sinCajon, tocarEnBaldosa } from "./rejilla";
import { expect, test, type Page } from "@playwright/test";

// El cajón al agregar se prueba abierto en su propia prueba (abajo); en las demás ya se vio.
test.beforeEach(async ({ page }, info) => {
  if (!info.title.includes("cajón")) await sinCajon(page);
});

/*
 * Criterio de la fase 6 (PLAN §8): axe sin fallos graves. Corre en los tres tamaños del
 * proyecto (escritorio, tableta y celular) sobre una página de cada tipo, con WCAG 2.2 AA.
 * La bolsa se prueba vacía y llena, porque llena muestra controles que vacía no tiene.
 */
const AXE = path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js");

interface Violacion {
  id: string;
  impact: string | null;
  help: string;
  nodes: { target: string[] }[];
}

async function graves(page: Page): Promise<string[]> {
  // Las baldosas entran con opacidad al aparecer: axe mediría el contraste a mitad del fundido.
  // Se espera a que terminen las animaciones finitas de reloj; las infinitas (el beso del pie) y
  // las que van con el scroll (siempre «running») no cuentan.
  await page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every(
          (a) =>
            a.playState !== "running" ||
            a.timeline !== document.timeline ||
            a.effect?.getComputedTiming().endTime === Infinity,
        ),
    undefined,
    { timeout: 5000 },
  );
  await page.addScriptTag({ path: AXE });
  const violaciones = await page.evaluate(async () => {
    // @ts-expect-error axe llega por la etiqueta de script
    const r = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    });
    return r.violations as Violacion[];
  });
  return violaciones
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
}

const RUTAS = [
  "/",
  "/labios",
  "/ojos/pestaninas",
  "/ojos/cejas?vista=lista",
  "/producto/pestanina-sky-high-p034",
  "/kits",
  "/ofertas",
  "/buscar?q=brillo",
  "/mayoristas",
  "/mayoristas/pedido-rapido",
  "/envios-y-pagos",
  "/tienda-pasto",
  "/contacto",
  "/pedido",
];

for (const ruta of RUTAS) {
  test(`axe sin fallos graves en ${ruta}`, async ({ page }) => {
    await page.goto(ruta);
    await page.waitForLoadState("networkidle");
    expect(await graves(page)).toEqual([]);
  });
}

test("axe sin fallos graves en la bolsa llena y en modo por mayor", async ({ page }) => {
  await page.goto("/producto/pestanina-sky-high-p034");
  await page.getByRole("button", { name: "Agregar a la bolsa" }).click();
  await page.getByText(/^(Compro p|P)ara vender$/).filter({ visible: true }).click();
  await page.goto("/pedido");
  await expect(page.getByRole("progressbar")).toBeVisible();
  expect(await graves(page)).toEqual([]);
});

test("axe sin fallos graves con el buscador abierto, vacío y con resultados", async ({ page }) => {
  await page.goto("/");
  // En el celular el campo va plegado bajo la lupa de la cabecera.
  const lupa = page.getByRole("button", { name: "Buscar en el catálogo" });
  if (await lupa.isVisible()) await lupa.click();
  const campo = page.getByRole("combobox", { name: "Buscar en el catálogo" });
  await campo.focus();
  // Vacío: los atajos a categorías y marcas, en grupos dentro de la lista (R9.5).
  await expect(page.getByRole("group", { name: "Marcas" })).toBeVisible();
  expect(await graves(page)).toEqual([]);
  // Con resultados: filas con foto, referencia y precio.
  await campo.fill("labial");
  await expect(page.getByRole("option", { name: /^Ver los \d+ resultados$/ })).toBeVisible();
  expect(await graves(page)).toEqual([]);
});

test("axe sin fallos graves con la barra del pedido y el selector de tono abiertos", async ({ page }) => {
  await page.goto("/ojos/cejas");
  await page.evaluate(() => localStorage.setItem("yk-modo", "mayor"));
  await page.reload();
  await agregarDesdeRejilla(page, "Voluminizador de Cejas");
  await expect(page.getByRole("region", { name: "Tu pedido" })).toBeVisible();
  expect(await graves(page)).toEqual([]);

  await tocarEnBaldosa(page.getByRole("button", { name: /^Elegir tono de Lápiz 2 en 1/ }));
  await expect(page.getByRole("dialog", { name: "Elige el tono" })).toBeVisible();
  expect(await graves(page)).toEqual([]);
});

test("axe sin fallos graves con el cajón al agregar abierto", async ({ page }) => {
  await page.goto("/labios");
  await page.waitForLoadState("networkidle");
  await agregarDesdeRejilla(page, "Brillo Mariposa MyK");
  const cajon = page.getByRole("dialog", { name: "Agregado a tu bolsa" });
  await expect(cajon).toBeVisible();
  await expect(cajon.getByRole("heading", { name: "Complétalo con" })).toBeVisible();
  expect(await graves(page)).toEqual([]);
});
