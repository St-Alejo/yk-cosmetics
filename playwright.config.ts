import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas en navegador real sobre el build de producción (`npm run build` antes).
 * Usa el Chrome instalado: no descarga navegadores. Anchos del PLAN: 390, 768 y 1440.
 * Con YK_BASE_URL (por ejemplo la URL de Vercel) corre contra ese sitio y no levanta servidor.
 */
const PUERTO = 3100;
const EXTERNA = process.env.YK_BASE_URL?.trim().replace(/\/+$/, "");
const RENDIMIENTO = /rendimiento\.spec\.ts$/;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: EXTERNA || `http://localhost:${PUERTO}`,
    channel: "chrome",
    locale: "es-CO",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "escritorio", testIgnore: RENDIMIENTO, use: { viewport: { width: 1440, height: 900 } } },
    { name: "tableta", testIgnore: RENDIMIENTO, use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    {
      name: "celular",
      testIgnore: RENDIMIENTO,
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 }, channel: "chrome" },
    },
    // Las medidas de tiempo (INP) van al final y solas: con las demás en paralelo la CPU está
    // repartida y la medida sale inflada (e2e/rendimiento.spec.ts).
    {
      name: "rendimiento",
      testMatch: RENDIMIENTO,
      dependencies: ["escritorio", "tableta", "celular"],
      // Sin traza: grabarla toma instantáneas del DOM en cada acción y suma a lo que se mide.
      use: { viewport: { width: 1440, height: 900 }, trace: "off" },
    },
  ],
  webServer: EXTERNA
    ? undefined
    : {
        command: `npx next start -p ${PUERTO}`,
        url: `http://localhost:${PUERTO}`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
