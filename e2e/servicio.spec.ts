import { expect, test, type Page } from "@playwright/test";

/*
 * Criterios de aceptación de la fase 5 (PLAN §8):
 * 1. Los datos estructurados se leen sin errores: JSON válido y los campos que exige Google
 *    para cada tipo (Store, Product + Offer, BreadcrumbList, FAQPage).
 * 2. Ninguna página muestra datos bancarios.
 * Además: las páginas de servicio responden con su título, y hay sitemap y robots.
 */

type Nodo = Record<string, unknown> & { "@type"?: string };

async function esquemas(page: Page): Promise<Nodo[]> {
  const bloques = await page.locator('script[type="application/ld+json"]').allTextContents();
  return bloques.map((b) => JSON.parse(b) as Nodo);
}

const deTipo = (lista: Nodo[], tipo: string) => lista.filter((n) => n["@type"] === tipo);
const absoluta = (u: unknown) => typeof u === "string" && /^https?:\/\//.test(u);

const PAGINAS = [
  { ruta: "/mayoristas", titulo: "Maquillaje al por mayor en Pasto" },
  { ruta: "/envios-y-pagos", titulo: "Envíos y pagos" },
  { ruta: "/tienda-pasto", titulo: "Tienda de maquillaje en Pasto" },
  { ruta: "/contacto", titulo: "Contacto" },
];

for (const p of PAGINAS) {
  test(`${p.ruta} responde con su título y sus migas`, async ({ page }) => {
    const r = await page.goto(p.ruta);
    expect(r?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.titulo);
    const migas = deTipo(await esquemas(page), "BreadcrumbList");
    expect(migas).toHaveLength(1);
    const items = migas[0].itemListElement as Nodo[];
    expect(items.map((i) => i.position)).toEqual(items.map((_, i) => i + 1));
    for (const i of items) {
      expect(i.name).toBeTruthy();
      expect(absoluta(i.item)).toBe(true);
    }
  });
}

test("la portada y la tienda declaran el Store con dirección y teléfono", async ({ page }) => {
  for (const ruta of ["/", "/tienda-pasto"]) {
    await page.goto(ruta);
    const [tienda] = deTipo(await esquemas(page), "Store");
    expect(tienda, ruta).toBeDefined();
    expect(tienda.name).toBe("YK Cosmetics");
    expect(tienda.telephone).toBe("+57 315 293 6008");
    const dir = tienda.address as Nodo;
    expect(dir["@type"]).toBe("PostalAddress");
    expect(dir.streetAddress).toContain("Carrera 23 # 8-04");
    expect(dir.addressLocality).toBe("Pasto");
    expect(dir.addressCountry).toBe("CO");
    expect(absoluta(tienda.image)).toBe(true);
    expect(tienda.priceRange).toMatch(/^\$[\d.]+ - \$[\d.]+$/);
  }
});

test("cada ficha declara Product con sus dos ofertas en pesos", async ({ page }) => {
  await page.goto("/producto/pestanina-sky-high-p034");
  const [producto] = deTipo(await esquemas(page), "Product");
  expect(producto.name).toBe("Pestañina Sky High");
  expect(producto.sku).toBe("P034");
  expect((producto.image as string[]).every(absoluta)).toBe(true);
  const ofertas = producto.offers as Nodo[];
  expect(ofertas).toHaveLength(2);
  for (const o of ofertas) {
    expect(o["@type"]).toBe("Offer");
    expect(o.priceCurrency).toBe("COP");
    expect(typeof o.price).toBe("number");
    expect(o.availability).toBe("https://schema.org/InStock");
  }
  // El detal que muestra la ficha es el de la primera oferta; el por mayor exige el mínimo.
  expect(ofertas[0].price).toBe(8_000);
  expect(ofertas[1].price).toBe(5_400);
  expect((ofertas[1].eligibleTransactionVolume as Nodo).minPrice).toBe(150_000);
  const migas = deTipo(await esquemas(page), "BreadcrumbList")[0].itemListElement as Nodo[];
  expect(migas.map((m) => m.name)).toEqual(["Inicio", "Ojos", "Pestañinas", "Pestañina Sky High"]);
});

test("/mayoristas declara sus preguntas como FAQPage y las muestra", async ({ page }) => {
  await page.goto("/mayoristas");
  const [faq] = deTipo(await esquemas(page), "FAQPage");
  const preguntas = faq.mainEntity as Nodo[];
  expect(preguntas.length).toBeGreaterThanOrEqual(8);
  for (const q of preguntas) {
    expect(q["@type"]).toBe("Question");
    const respuesta = (q.acceptedAnswer as Nodo).text as string;
    expect(respuesta.length).toBeGreaterThan(20);
    // Lo que dice el esquema está a la vista en la página.
    await expect(page.getByText(q.name as string, { exact: true })).toBeVisible();
  }
});

test("ninguna página muestra cuentas ni documentos", async ({ page }) => {
  const rutas = ["/", "/mayoristas", "/envios-y-pagos", "/tienda-pasto", "/contacto", "/pedido", "/kits", "/ofertas"];
  for (const ruta of rutas) {
    await page.goto(ruta);
    const texto = await page.locator("body").innerText();
    // Solo el teléfono público puede tener 10 dígitos seguidos (con o sin espacios).
    const largos = (texto.match(/\d[\d .-]{8,}\d/g) ?? [])
      .map((s) => s.replace(/\D/g, ""))
      .filter((d) => d.length >= 9 && d !== "3152936008");
    expect(largos, ruta).toEqual([]);
    expect(texto, ruta).not.toMatch(/c[ée]dula|\bC\.?C\.?\s*\d|cuenta de ahorros|cuenta corriente|titular/i);
  }
});

test("sitemap y robots apuntan a las URLs del sitio", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = sitemap.match(/<loc>[^<]+<\/loc>/g) ?? [];
  expect(urls.length).toBeGreaterThan(700);
  for (const ruta of ["/mayoristas</loc>", "/tienda-pasto</loc>", "/producto/pestanina-sky-high-p034</loc>"]) {
    expect(urls.some((u) => u.endsWith(ruta)), ruta).toBe(true);
  }
  expect(urls.some((u) => u.includes("/pedido<"))).toBe(false);
});
