import { expect, test, type Page } from "@playwright/test";
import { sinCajon } from "./rejilla";

// Una medida de INP tras otra, en un solo worker: con `fullyParallel`, las dos pruebas de este
// archivo corrían a la vez y cada una medía con la CPU repartida (abrir el cajón daba 200 ms y
// agregar 144; solas, 56–72 y 64–96). «default» no salta la segunda si falla la primera.
test.describe.configure({ mode: "default" });

/*
 * Límites de rendimiento de R9 (PLAN-R9 §5), medidos en el navegador con la CPU 4× más lenta.
 * Este archivo es su propio proyecto (playwright.config.ts, «rendimiento»): corre al final, sin
 * otras pruebas en paralelo que le quiten CPU y cambien la medida.
 *
 * - INP de «Agregar» desde la rejilla: ≤ 100 ms (con el cajón ya visto en la visita).
 * - INP de abrir el cajón con la primera «Agregar»: ≤ 120 ms; y de agregar desde el cajón: ≤ 100 ms.
 */

/** Empieza a medir las interacciones de la página (PerformanceEventTiming). */
async function observar(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __inp: number[]; __obs?: PerformanceObserver };
    w.__inp = [];
    if (w.__obs) return;
    w.__obs = new PerformanceObserver((l) => {
      for (const e of l.getEntries() as (PerformanceEventTiming & { interactionId?: number })[])
        if (e.interactionId) w.__inp.push(e.duration);
    });
    w.__obs.observe({ type: "event", durationThreshold: 16, buffered: false } as PerformanceObserverInit);
  });
}

const maxima = (page: Page) =>
  page.evaluate(() => Math.max(0, ...(window as unknown as { __inp: number[] }).__inp));

/** Una medición del cajón: abrirlo con la primera «Agregar» y agregar una sugerencia desde él. */
async function medirCajon(page: Page): Promise<[number, number]> {
  await page.goto("/ojos/cejas");
  await hidratada(page);
  await page.evaluate(() => {
    localStorage.removeItem("yk-bolsa");
    sessionStorage.removeItem("yk-cajon");
  });
  await page.reload();
  await hidratada(page);
  // El cajón se pide en reposo después de hidratar: a esta altura ya llegó.
  await page.waitForTimeout(2500);
  await hidratada(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await observar(page);
  const boton = page.getByRole("button", { name: "Agregar Fijador Cejas Ushas Aqua a la bolsa" });
  await boton.locator("xpath=ancestor::*[@data-tarjeta][1]").locator("[data-foto]").first().hover();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1000);
  await boton.click();
  const cajon = page.getByRole("dialog", { name: "Agregado a tu bolsa" });
  await expect(cajon).toBeVisible();
  await page.waitForTimeout(800);
  const abrir = await maxima(page);

  // Con el cajón abierto y sus sugerencias a la vista, agregar una.
  const sugerencia = cajon.getByRole("button", { name: /^Agregar .+ a la bolsa$/ }).first();
  await expect(sugerencia).toBeAttached();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1000);
  await observar(page);
  await sugerencia.locator("xpath=ancestor::*[@data-tarjeta][1]").locator("[data-foto]").first().hover();
  await page.waitForTimeout(600);
  await sugerencia.click();
  await expect(cajon).toContainText("Tu bolsa: 2 unidades");
  await page.waitForTimeout(500);
  const agregar = await maxima(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await cdp.detach();
  return [abrir, agregar];
}

async function hidratada(page: Page) {
  // El script del <head> marca data-js antes de hidratar; la red quieta asegura que React ya montó.
  await page.waitForLoadState("networkidle");
}

/** Una medición: «Agregar» en una página recién abierta, con la CPU 4× más lenta. */
async function medirAgregar(page: Page): Promise<number> {
  await page.goto("/ojos/cejas");
  await hidratada(page);
  await page.evaluate(() => localStorage.removeItem("yk-bolsa"));
  await page.reload();
  await hidratada(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.evaluate(() => {
    const w = window as unknown as { __inp: number[] };
    w.__inp = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as (PerformanceEventTiming & { interactionId?: number })[])
        if (e.interactionId) w.__inp.push(e.duration);
    }).observe({ type: "event", durationThreshold: 16, buffered: false } as PerformanceObserverInit);
  });
  // Como una persona: pasa el ratón, la baldosa termina de reaccionar (cámara, brillo, la
  // segunda foto y la ficha que se adelanta) y entonces toca.
  const boton = page.getByRole("button", { name: "Agregar Fijador Cejas Ushas Aqua a la bolsa" });
  await boton.locator("xpath=ancestor::*[@data-tarjeta][1]").locator("[data-foto]").first().hover();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1000);
  await boton.click();
  await expect(page.getByRole("spinbutton", { name: "Cantidad de Fijador Cejas Ushas Aqua" })).toHaveValue("1");
  await page.waitForTimeout(500);
  const duraciones = await page.evaluate(() => (window as unknown as { __inp: number[] }).__inp);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await cdp.detach();
  return Math.max(0, ...duraciones);
}

test("INP: agregar desde la rejilla responde en ≤ 100 ms con la CPU 4× más lenta", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "la CPU lenta se simula en Chromium");
  test.setTimeout(90_000);
  await sinCajon(page);
  // Tres mediciones y la del medio, como Lighthouse.
  const medidas: number[] = [];
  for (let i = 0; i < 3; i++) medidas.push(await medirAgregar(page));
  const mediana = [...medidas].sort((a, b) => a - b)[1];
  const nota = `${medidas.join(", ")} → mediana ${mediana}`;
  test.info().annotations.push({ type: "INP agregar (ms)", description: nota });
  console.log(`INP agregar (ms): ${nota}`);
  expect(mediana).toBeLessThanOrEqual(100);
});

test("INP: abrir el cajón ≤ 120 ms y agregar desde él ≤ 100 ms, con la CPU 4× más lenta", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "la CPU lenta se simula en Chromium");
  test.setTimeout(150_000);
  const abrir: number[] = [];
  const agregar: number[] = [];
  for (let i = 0; i < 3; i++) {
    const [a, b] = await medirCajon(page);
    abrir.push(a);
    agregar.push(b);
  }
  const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[1];
  const nota = `abrir ${abrir.join(", ")} → ${med(abrir)}; agregar en el cajón ${agregar.join(", ")} → ${med(agregar)}`;
  test.info().annotations.push({ type: "INP cajón (ms)", description: nota });
  console.log(`INP cajón (ms): ${nota}`);
  expect(med(abrir)).toBeLessThanOrEqual(120);
  expect(med(agregar)).toBeLessThanOrEqual(100);
});
