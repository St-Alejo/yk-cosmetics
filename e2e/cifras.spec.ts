import { expect, test } from "@playwright/test";

/*
 * Los totales de los kits (`.cifra-una`) ruedan una sola vez, al entrar a la pantalla
 * (components/CifrasQueRuedan.tsx). Los que ya se ven al cargar no se mueven, y con
 * «reducir movimiento» ninguno rueda.
 */

test("los totales de /kits ruedan al llegar, una sola vez", async ({ page }) => {
  await page.goto("/kits");
  // El componente arranca cuando el navegador queda libre (cuandoLibre): bajar antes haría que
  // la cifra ya estuviera a la vista al empezar, y esas no ruedan.
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => new Promise((listo) => requestIdleCallback(() => listo(null))));
  const cifras = page.locator(".cifra-una");
  expect(await cifras.count()).toBeGreaterThan(4);
  const ultima = cifras.last();
  await expect(ultima).not.toHaveAttribute("data-rueda");

  await ultima.scrollIntoViewIfNeeded();
  await expect(ultima).toHaveAttribute("data-rueda", "");
  // El valor no cambia: solo entra rodando.
  await expect(ultima).toHaveText(/^\$\d{1,3}(\.\d{3})+$/);
});

test("con «reducir movimiento» las cifras quedan quietas", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/kits");
  const ultima = page.locator(".cifra-una").last();
  await ultima.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await expect(ultima).not.toHaveAttribute("data-rueda");
  await ctx.close();
});
