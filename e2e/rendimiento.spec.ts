import { expect, test, type Page } from "@playwright/test";

/*
 * Límites de rendimiento de R9 (PLAN-R9 §5), medidos en el navegador con la CPU 4× más lenta.
 * Este archivo es su propio proyecto (playwright.config.ts, «rendimiento»): corre al final, sin
 * otras pruebas en paralelo que le quiten CPU y cambien la medida.
 *
 * - INP de «Agregar» desde la rejilla: ≤ 100 ms.
 */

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
  // Tres mediciones y la del medio, como Lighthouse.
  const medidas: number[] = [];
  for (let i = 0; i < 3; i++) medidas.push(await medirAgregar(page));
  const mediana = [...medidas].sort((a, b) => a - b)[1];
  const nota = `${medidas.join(", ")} → mediana ${mediana}`;
  test.info().annotations.push({ type: "INP agregar (ms)", description: nota });
  console.log(`INP agregar (ms): ${nota}`);
  expect(mediana).toBeLessThanOrEqual(100);
});
