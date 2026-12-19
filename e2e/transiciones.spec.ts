import { expect, test, type Page } from "@playwright/test";
import { sinCajon } from "./rejilla";

test.beforeEach(({ page }) => sinCajon(page));

/*
 * Transiciones y microinteracciones (PLAN-REDISENO.md, R2): cruce entre páginas, la foto de la
 * baldosa que se vuelve la de la ficha, la rejilla que se reacomoda al filtrar, el vuelo a la
 * bolsa y los precios que ruedan al cambiar de modo. Con «reducir movimiento», nada de eso.
 */

/** Registra cada view transition: sus tipos y los grupos que anima. */
async function espiarTransiciones(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __vt: { tipos: string[]; grupos: string[] }[] };
    w.__vt = [];
    const original = document.startViewTransition?.bind(document);
    if (!original) return;
    document.startViewTransition = ((arg: StartViewTransitionOptions) => {
      const t = original(arg);
      const registro = { tipos: [...(arg?.types ?? [])], grupos: [] as string[] };
      w.__vt.push(registro);
      t.ready
        .then(() => {
          registro.grupos = document
            .getAnimations()
            .map((a) => (a.effect as KeyframeEffect | null)?.pseudoElement ?? "")
            .filter(Boolean);
        })
        .catch(() => {});
      return t;
    }) as typeof document.startViewTransition;
  });
}

const transiciones = (page: Page) =>
  page.evaluate(() => (window as unknown as { __vt: { tipos: string[]; grupos: string[] }[] }).__vt);

test("al abrir una ficha desde la rejilla, la foto tocada se vuelve la de la ficha y la página cruza", async ({
  page,
}) => {
  await espiarTransiciones(page);
  await page.goto("/labios");
  await page.waitForLoadState("networkidle");
  const baldosa = page.locator("main ul[data-entra=baldosas] li a").nth(3);
  const href = (await baldosa.getAttribute("href"))!;
  await baldosa.click();
  await page.waitForURL(`**${href}`);
  // El slug termina en la referencia: …-l005 → L005.
  const ref = href.split("-").pop()!.toUpperCase();
  await expect.poll(async () => (await transiciones(page)).flatMap((t) => t.grupos).join(" ")).toContain(`foto-${ref}`);
  const grupos = (await transiciones(page)).flatMap((t) => t.grupos);
  // Solo la baldosa tocada se transforma: ninguna otra foto vuela.
  expect(new Set(grupos.filter((g) => g.includes("foto-")).map((g) => g.replace(/.*\((.*)\)/, "$1")))).toEqual(
    new Set([`foto-${ref}`]),
  );
  // La ficha que llega entra con el cruce de página.
  expect(grupos.some((g) => g.startsWith("::view-transition-new(") && !g.includes("foto-") && !g.includes("root"))).toBe(
    true,
  );
});

test("filtrar en escritorio reacomoda la rejilla con una transición «filtro»", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio", "en celular y tableta los filtros van en un diálogo: cambio directo");
  await espiarTransiciones(page);
  await page.goto("/labios");
  await page.waitForLoadState("networkidle");
  const antes = await page.locator("main ul[data-entra=baldosas] > li").count();
  await page.getByRole("group", { name: "Filtros" }).getByRole("button", { name: "Marca" }).click();
  await page.locator("[popover] input[type=checkbox]").first().check();
  await expect.poll(async () => (await transiciones(page)).some((t) => t.tipos.includes("filtro"))).toBe(true);
  await expect.poll(() => page.locator("main ul[data-entra=baldosas] > li").count()).toBeLessThan(antes);
});

test("al agregar a la bolsa, una copia de la foto vuela a la bolsa y desaparece", async ({ page }) => {
  await page.goto("/producto/balsamo-vitamina-c-l005");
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
  await page.getByRole("button", { name: "Agregar a la bolsa" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __vuelos: number }).__vuelos)).toBe(1);
  await expect(page.locator(".vuelo")).toHaveCount(0);
  await expect(page.locator("[aria-hidden=true].vuelo")).toHaveCount(0);
  await expect(page.getByText("Listo: 1 en tu bolsa")).toBeVisible();
});

test("al cambiar a «para vender», los precios ruedan y quedan los de por mayor", async ({ page }) => {
  await page.goto("/labios");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const w = window as unknown as { __rueda: boolean[] };
    w.__rueda = [];
    new MutationObserver(() => w.__rueda.push(document.documentElement.hasAttribute("data-rueda"))).observe(
      document.documentElement,
      { attributes: true, attributeFilter: ["data-rueda"] },
    );
  });
  // Con la rejilla a la vista, sus precios quedan marcados en reposo (components/PreciosEnVista.tsx).
  await page.locator("main ul[data-entra=baldosas] > li").nth(2).scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator("[data-vista]").count()).toBeGreaterThan(0);
  // Sin llevar la página hasta el interruptor: en el celular la cabecera no es fija, y tanto el
  // clic de Playwright como el foco que da la etiqueta subirían hasta ella, con la rejilla fuera
  // de la pantalla. Un click() sobre el radio cambia el modo sin mover el foco.
  await page.locator("input[name=modo-compra][value=mayor]").evaluate((r: HTMLInputElement) => r.click());
  await expect(page.locator("html")).toHaveAttribute("data-modo", "mayor");
  // Ruedan solo los que se ven: unos cuantos, no los cientos de la categoría.
  const rodando = await page.evaluate(
    () => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "cifra-rueda").length,
  );
  expect(rodando).toBeGreaterThan(0);
  expect(rodando).toBeLessThan(await page.locator("main .solo-mayor").count());
  await expect.poll(() => page.evaluate(() => (window as unknown as { __rueda: boolean[] }).__rueda)).toEqual([true, false]);
  await expect(page.locator("main .solo-mayor").first()).toBeVisible();
  await expect(page.locator("main .solo-detal").first()).toBeHidden();
});

test.describe("con «reducir movimiento»", () => {
  test.use({ reducedMotion: "reduce" });

  test("no hay vuelo, los precios no ruedan y el morph no anima", async ({ page }) => {
    await page.goto("/producto/balsamo-vitamina-c-l005");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Agregar a la bolsa" }).click();
    await expect(page.getByText("Listo: 1 en tu bolsa")).toBeVisible();
    await expect(page.locator(".vuelo")).toHaveCount(0);

    await page.locator(".segmento-mayor").filter({ visible: true }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-modo", "mayor");
    await expect(page.locator("html")).not.toHaveAttribute("data-rueda", /.*/);

    const animacion = await page.evaluate(() => {
      const regla = [...document.styleSheets]
        .flatMap((h) => {
          try {
            return [...h.cssRules];
          } catch {
            return [];
          }
        })
        .find((r) => r instanceof CSSMediaRule && r.conditionText.includes("reduce") && r.cssText.includes("view-transition"));
      return regla?.cssText ?? "";
    });
    // El navegador escribe «animation: none» en su forma larga («… none running none !important»).
    expect(animacion).toMatch(/view-transition-group\(\*\) \{ animation:[^;]*none !important/);
  });
});
